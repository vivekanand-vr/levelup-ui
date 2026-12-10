import type { Challenge } from "../../types";
import { apiStore, withStore } from "../shared";

const api = (endpoints: string) => `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { fetchCategories } from "shopverse";

export const shopApi = createApi({
  reducerPath: "shopApi",
  // Our "server" is the shopverse module, so there is no URL to fetch: each endpoint brings its own queryFn
  baseQuery: fakeBaseQuery(),
  endpoints: (build) => ({
${endpoints}
  }),
});

// createApi generates a hook per endpoint: getCategories → useGetCategoriesQuery
export const { useGetCategoriesQuery } = shopApi;
`;

const good = `    getCategories: build.query({
      queryFn: async () => {
        try {
          return { data: await fetchCategories() };
        } catch (e) {
          return { error: e.message };
        }
      },
    }),`;

const app = withStore(
  `import { useGetCategoriesQuery } from "./api";`,
  `function Categories() {
  const { data, isLoading, isError, error } = useGetCategoriesQuery();

  if (isLoading) return <p className="text-slate-500">Loading categories…</p>;
  if (isError) return <p role="alert" className="text-red-600">{error}</p>;
  return (
    <ul className="flex flex-wrap gap-2">
      {data.map((c) => (
        <li key={c} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{c}</li>
      ))}
    </ul>
  );
}`,
  `      <div className="p-6">
        <Categories />
      </div>`,
);

export const challenge: Challenge = {
  id: "w15-01",
  title: "Your first API slice",
  difficulty: 1,
  prompt: `<p>The store and the <code>Categories</code> component are ready; the API slice in <code>api.js</code> has no endpoints yet.</p>
<p>Add a <b>query</b> endpoint called <code>getCategories</code>. Its <code>queryFn</code> calls <code>fetchCategories()</code> from <code>"shopverse"</code> and returns <code>{ data: categories }</code>, or <code>{ error: message }</code> if the request fails.</p>
<p>The page then shows <b>Loading categories…</b>, then the 8 categories, or the error message in an alert.</p>`,
  hint: [
    "Inside <code>endpoints: (build) =&gt; ({ … })</code>, add <code>getCategories: build.query({ queryFn: async () =&gt; { … } })</code>.",
    "A <code>queryFn</code> must not throw or return the bare data: it returns <code>{ data }</code> or <code>{ error }</code>.",
    "<code>try { return { data: await fetchCategories() }; } catch (e) { return { error: e.message }; }</code>",
  ],
  files: {
    "api.js": api(`    // TODO: getCategories, a query whose queryFn returns { data } or { error }`),
    "App.jsx": app,
    "store.js": apiStore,
  },
  entry: "App.jsx",
  tests: `
test("shows the categories after loading", async () => {
  api.setDelay(200);
  render(<App />);
  expect(screen.getByText("Loading categories…")).toBeInTheDocument();
  expect(await screen.findByText("Phones")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(8);
});
test("asks the API once", async () => {
  render(<App />);
  await screen.findByText("Books");
  expect(api.calls("fetchCategories")).toHaveLength(1);
});
test("a failed request shows the error", async () => {
  api.failNext("Categories are offline");
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Categories are offline");
});`,
  solutions: [
    {
      label: "queryFn with try / catch",
      files: { "api.js": api(good) },
      ts: {
        "api.ts": `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { fetchCategories } from "shopverse";

export const shopApi = createApi({
  reducerPath: "shopApi",
  // The type parameter is the type of { error }
  baseQuery: fakeBaseQuery<string>(),
  endpoints: (build) => ({
    // build.query<Result, Argument>
    getCategories: build.query<string[], void>({
      queryFn: async () => {
        try {
          return { data: await fetchCategories() };
        } catch (e) {
          return { error: e instanceof Error ? e.message : "Request failed" };
        }
      },
    }),
  }),
});

export const { useGetCategoriesQuery } = shopApi;
`,
      },
      note: "With a real HTTP API you would use <code>fetchBaseQuery({ baseUrl })</code> and write <code>query: () =&gt; \"categories\"</code> instead of a <code>queryFn</code>; the hooks work the same.",
    },
    {
      label: "a reusable helper",
      files: {
        "api.js": `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { fetchCategories } from "shopverse";

// Wraps any shopverse function in the { data } / { error } shape
const fromShop = (request) => async (arg) => {
  try {
    return { data: await request(arg) };
  } catch (e) {
    return { error: e.message };
  }
};

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(),
  endpoints: (build) => ({
    getCategories: build.query({ queryFn: fromShop(fetchCategories) }),
  }),
});

export const { useGetCategoriesQuery } = shopApi;
`,
      },
      note: "Every endpoint in this world needs the same <code>try</code> / <code>catch</code>, so the next challenges use a small <code>fromShop</code> helper like this one.",
    },
  ],
  traps: [
    {
      label: "returning the bare data",
      files: {
        "api.js": api(`    getCategories: build.query({
      queryFn: () => fetchCategories(),
    }),`),
      },
    },
    {
      label: "hiding errors behind empty data",
      files: {
        "api.js": api(`    getCategories: build.query({
      queryFn: async () => {
        try {
          return { data: await fetchCategories() };
        } catch {
          return { data: [] };
        }
      },
    }),`),
      },
    },
  ],
  explain:
    "<code>createApi</code> creates a reducer for the cache, a middleware that runs requests, and a React hook per endpoint. The hook starts the request, shares it with every other component asking for the same data, and re-renders with the result.",
};
