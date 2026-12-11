import type { Challenge } from "../../types";
import { appWith } from "../shared";

const categories = (hook: string) => `import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "shopverse";

${hook}

export function CategoryList() {
  const { data, isPending, error } = useCategories();
  if (isPending) return <p className="text-slate-500">Loading categories…</p>;
  if (error) return <p role="alert" className="text-red-600">{error.message}</p>;
  return (
    <ul aria-label="Categories" className="list-disc pl-5">
      {data.map((c) => <li key={c}>{c}</li>)}
    </ul>
  );
}

export function CategoryCount() {
  const { data } = useCategories();
  return <p className="font-semibold">{data ? data.length + " categories" : "Counting…"}</p>;
}
`;

const good = categories(`// Every component that calls this with the same key shares one request and one cache entry
export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
}`);

const goodApp = appWith(
  `import { CategoryCount, CategoryList } from "./Categories";`,
  `      <div className="space-y-3 p-6">
        <CategoryCount />
        <CategoryList />
      </div>`,
);

export const challenge: Challenge = {
  id: "w22-01",
  title: "Your first query",
  difficulty: 1,
  prompt: `<p>Two components show the shop's categories: <code>CategoryList</code> and <code>CategoryCount</code>. Both read from a hook, <code>useCategories()</code>, which is still a stub that never loads anything.</p>
<ol>
<li>In <code>Categories.jsx</code>, make <code>useCategories</code> return <code>useQuery({ queryKey, queryFn })</code>, with <code>fetchCategories</code> as the query function.</li>
<li>In <code>App.jsx</code>, create a <code>QueryClient</code> and wrap the app in <code>QueryClientProvider</code>. Create the client <b>inside</b> the component with <code>useState(() =&gt; new QueryClient({ defaultOptions: { queries: { retry: false } } }))</code>, so each mounted app has its own cache and a failed request shows its error at once instead of retrying.</li>
</ol>
<p>The components already show <b>Loading categories…</b>, the list (labelled <b>Categories</b>), the count (<b>8 categories</b>) and, on failure, an <code>alert</code> with the error message. Both components need the same data: the API must be asked <b>once</b>.</p>`,
  hint: [
    "<code>useQuery({ queryKey: [\"categories\"], queryFn: fetchCategories })</code> returns <code>{ data, isPending, error, … }</code>. Return it straight from <code>useCategories</code>.",
    "Without a <code>QueryClientProvider</code> above it, <code>useQuery</code> throws: \"No QueryClient set\".",
    "Two components with the <b>same query key</b> share one cache entry. That is why the key is an array that describes the data, not a label for the component.",
  ],
  files: {
    "Categories.jsx": categories(`// TODO: load the categories with useQuery (a key and a query function)
export function useCategories() {
  return { data: undefined, isPending: true, error: null };
}`),
    "App.jsx": `import { CategoryCount, CategoryList } from "./Categories";

// TODO: create a QueryClient (inside the component) and wrap everything in a QueryClientProvider
export default function App() {
  return (
    <div className="space-y-3 p-6">
      <CategoryCount />
      <CategoryList />
    </div>
  );
}
`,
  },
  entry: "App.jsx",
  tests: `
test("shows Loading, then the categories", async () => {
  render(<App />);
  expect(screen.getByText("Loading categories…")).toBeInTheDocument();
  const list = await screen.findByRole("list", { name: "Categories" });
  expect(within(list).getAllByRole("listitem")).toHaveLength(8);
  expect(within(list).getByText("Phones")).toBeInTheDocument();
  expect(within(list).getByText("Sports")).toBeInTheDocument();
});
test("the two components share one request", async () => {
  render(<App />);
  expect(await screen.findByText("8 categories")).toBeInTheDocument();
  await screen.findByRole("list", { name: "Categories" });
  await sleep(100);
  expect(api.calls("fetchCategories")).toHaveLength(1);
});
test("a failed request shows its message", async () => {
  api.failNext("Catalogue offline");
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Catalogue offline");
  expect(screen.queryByRole("list", { name: "Categories" })).toBeNull();
  await sleep(100);
  expect(api.calls("fetchCategories")).toHaveLength(1);
});
test("each mounted app has its own cache", async () => {
  const first = render(<App />);
  await screen.findByText("8 categories");
  first.unmount();
  render(<App />);
  expect(screen.getByText("Loading categories…")).toBeInTheDocument();
  await screen.findByText("8 categories");
  expect(api.calls("fetchCategories")).toHaveLength(2);
});`,
  solutions: [
    {
      label: "useQuery in the hook, client in App",
      files: { "Categories.jsx": good, "App.jsx": goodApp },
      ts: {
        "App.tsx": goodApp,
        "Categories.tsx": categories(`export function useCategories() {
  // useQuery<Data, Error>: data is string[] | undefined, error is Error | null
  return useQuery<string[], Error>({ queryKey: ["categories"], queryFn: fetchCategories });
}`),
      },
      note: "<code>useQuery</code> needs two things: a <b>key</b> that identifies the data in the cache, and a <b>function</b> that returns a promise of it. The provider makes the client (the cache) available to every hook below it.",
    },
  ],
  traps: [
    {
      label: "the old way: a hook with useEffect",
      files: {
        "App.jsx": goodApp,
        "Categories.jsx": categories(`import { useEffect, useState } from "react";

export function useCategories() {
  const [data, setData] = useState(undefined);
  const [error, setError] = useState(null);
  useEffect(() => {
    fetchCategories().then(setData, setError);
  }, []);
  return { data, isPending: data === undefined && !error, error };
}`).replace(`import { useQuery } from "@tanstack/react-query";\n`, ""),
      },
    },
    {
      label: "default QueryClient: three silent retries",
      files: { "Categories.jsx": good, "App.jsx": goodApp.replace("new QueryClient({ defaultOptions: { queries: { retry: false } } })", "new QueryClient()") },
    },
  ],
  explain:
    "<p>Compare with World 6: no <code>useEffect</code>, no loading and error state, no cleanup flag, and two components that ask for the same data send one request. The status flags (<code>isPending</code>, <code>error</code>) come with the hook.</p><p>By default a failed query is retried three times, with growing delays, before it reports the error. That suits a flaky network, but it is why this world's clients set <code>retry: false</code>.</p>",
};
