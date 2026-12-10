import type { Challenge } from "../../types";
import { apiStore, fromShop, withStore } from "../shared";

const api = `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { searchProducts } from "shopverse";

${fromShop}

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(),
  endpoints: (build) => ({
    searchProducts: build.query({ queryFn: fromShop(searchProducts) }),
  }),
});

export const { useSearchProductsQuery } = shopApi;
`;

const app = withStore(`import Search from "./Search";`, "", `      <Search />`);

const search = (body: string) => `import { useState } from "react";
import { useSearchProductsQuery } from "./api";

export default function Search() {
  const [term, setTerm] = useState("");
${body}
}
`;

const input = `      <label className="block text-sm font-medium">
        Search
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>`;

const good = search(`  const query = term.trim();
  // skip: no request (and no cache entry) while the box is empty
  const { data, isFetching } = useSearchProductsQuery(query, { skip: query === "" });

  return (
    <div className="space-y-3 p-6">
${input}
      {query === "" ? (
        <p className="text-slate-500">Type to search</p>
      ) : (
        <>
          {isFetching && <p className="text-sm text-slate-500">Searching…</p>}
          {!isFetching && data?.length === 0 && <p>No products match "{query}"</p>}
          <ul className="divide-y divide-slate-200">
            {(data ?? []).map((p) => <li key={p.id} className="py-1.5">{p.name}</li>)}
          </ul>
        </>
      )}
    </div>
  );`);

export const challenge: Challenge = {
  id: "w15-04",
  title: "Search with skip",
  difficulty: 2,
  prompt: `<p>Finish the search box in <code>Search.jsx</code>. The endpoint <code>searchProducts(term)</code> is ready in <code>api.js</code>.</p>
<ul>
<li>Search for the <b>trimmed</b> text. While it is empty, show <b>Type to search</b> and do <b>not</b> ask the API: pass <code>{ skip: true }</code> as the hook's second argument.</li>
<li>While a request runs, show <b>Searching…</b> (also when older results are on screen).</li>
<li>When the search found nothing, show <b>No products match "zzz"</b> with the search text; otherwise list the product names.</li>
</ul>
<p>Going back to an earlier search must use the cache instead of asking again.</p>`,
  hint: [
    "<code>useSearchProductsQuery(query, { skip: query === \"\" })</code>",
    "Use <code>isFetching</code> for <b>Searching…</b>. <code>isLoading</code> is only true for the very first request of the component, when there is no data at all.",
    "Each search text is its own cache entry, so typing <i>nova</i> a second time finds all four entries (<i>n</i>, <i>no</i>, <i>nov</i>, <i>nova</i>) in the cache.",
  ],
  files: {
    "Search.jsx": search(`  // TODO: skip empty searches, show "Type to search", "Searching…" and the "No products match" message
  const { data } = useSearchProductsQuery(term);

  return (
    <div className="space-y-3 p-6">
${input}
      <ul className="divide-y divide-slate-200">
        {(data ?? []).map((p) => <li key={p.id} className="py-1.5">{p.name}</li>)}
      </ul>
    </div>
  );`),
    "App.jsx": app,
    "api.js": api,
    "store.js": apiStore,
  },
  entry: "App.jsx",
  tests: `
const box = () => screen.getByRole("textbox", { name: "Search" });
const searched = () => api.calls("searchProducts").map((c) => c.args[0]);
test("an empty box asks nothing", async () => {
  render(<App />);
  expect(screen.getByText("Type to search")).toBeInTheDocument();
  await user.type(box(), "   ");
  await sleep(100);
  expect(screen.getByText("Type to search")).toBeInTheDocument();
  expect(searched()).toEqual([]);
});
test("shows the matching products", async () => {
  render(<App />);
  await user.type(box(), "nova");
  expect(await screen.findByText("Nova X1 Pro")).toBeInTheDocument();
  await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(2));
});
test("Searching… while a request runs, then the no-match message", async () => {
  render(<App />);
  await user.type(box(), "nova");
  await screen.findByText("Nova X1 Pro");
  await waitFor(() => expect(screen.queryByText("Searching…")).toBeNull());
  api.setDelay(300);
  await user.type(box(), "zz");
  expect(screen.getByText("Searching…")).toBeInTheDocument();
  expect(await screen.findByText('No products match "novazz"')).toBeInTheDocument();
});
test("clearing the box shows the hint again, without a request", async () => {
  render(<App />);
  await user.type(box(), "nova");
  await screen.findByText("Nova X1 Pro");
  await user.clear(box());
  expect(screen.getByText("Type to search")).toBeInTheDocument();
  expect(screen.queryByRole("listitem")).toBeNull();
  expect(searched().every((t) => t.trim() !== "")).toBe(true);
});
test("an earlier search comes from the cache", async () => {
  render(<App />);
  await user.type(box(), "nova");
  await screen.findByText("Nova X1 Pro");
  const before = searched().length;
  await user.clear(box());
  await user.type(box(), "nova");
  expect(screen.getByText("Nova X1 Pro")).toBeInTheDocument();
  await sleep(100);
  expect(searched()).toHaveLength(before);
});`,
  solutions: [
    {
      label: "skip and isFetching",
      files: { "Search.jsx": good },
      note: "<code>skip</code> is the way to make a query conditional; hooks cannot go inside an <code>if</code>. RTK Query also exports a <code>skipToken</code> you can pass instead of the argument: <code>useSearchProductsQuery(query || skipToken)</code>.",
    },
    {
      label: "skipToken",
      files: {
        "Search.jsx": `import { useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { useSearchProductsQuery } from "./api";

export default function Search() {
  const [term, setTerm] = useState("");
  const query = term.trim();
  const { data = [], isFetching, isUninitialized } = useSearchProductsQuery(query || skipToken);

  let status = null;
  if (isUninitialized) status = <p className="text-slate-500">Type to search</p>;
  else if (isFetching) status = <p className="text-sm text-slate-500">Searching…</p>;
  else if (data.length === 0) status = <p>No products match "{query}"</p>;

  return (
    <div className="space-y-3 p-6">
${input}
      {status}
      {!isUninitialized && (
        <ul className="divide-y divide-slate-200">
          {data.map((p) => <li key={p.id} className="py-1.5">{p.name}</li>)}
        </ul>
      )}
    </div>
  );
}
`,
      },
      note: "<code>skipToken</code> in place of the argument skips the query; <code>isUninitialized</code> then tells you that no request was made for the current argument.",
    },
  ],
  traps: [
    {
      label: "no skip: an empty search is a request too",
      files: { "Search.jsx": good.replace(`useSearchProductsQuery(query, { skip: query === "" })`, "useSearchProductsQuery(query)") },
    },
    {
      label: "isLoading instead of isFetching",
      files: { "Search.jsx": good.replace("const { data, isFetching }", "const { data, isLoading: isFetching }") },
    },
  ],
  explain:
    "Each argument has its own cache entry, so a search box built on RTK Query caches every search for free. Combine it with a debounced value (World 9) to send fewer requests while someone types.",
};
