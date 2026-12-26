import type { Challenge } from "../../types";
import { apiFile, apiStore, withStore } from "../shared";

const productsApi = (endpoint: string, hook: string) => `import { shopApi } from "./api";

export const productsApi = shopApi.injectEndpoints({
  endpoints: (build) => ({
${endpoint}
  }),
});

export const { ${hook} } = productsApi;
`;
const list = (hook: string, items: string, more: string) => `import { useGetProductsInfiniteQuery } from "./productsApi";

export default function ProductList({ category }) {
${hook}
  return (
    <div className="space-y-2">
      <ul>${items}
      </ul>
${more}
    </div>
  );
}
`;
const endpoint = (next: string) => `    getProducts: build.infiniteQuery({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: ${next},
      },
      query: ({ queryArg: category, pageParam }) => ({
        call: "fetchProducts",
        arg: { category, page: pageParam, pageSize: 5 },
      }),
    }),`;
const goodList = list(
  `  const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useGetProductsInfiniteQuery(category);
  const products = data?.pages.flatMap((page) => page.items) ?? [];

  if (isLoading) return <p>Loading…</p>;`,
  `
        {products.map((p) => <li key={p.id}>{p.name}</li>)}`,
  `      {hasNextPage && (
        <button disabled={isFetchingNextPage} onClick={() => fetchNextPage()} className="rounded bg-slate-200 px-3 py-1">
          {isFetchingNextPage ? "Loading more…" : "Show more"}
        </button>
      )}`,
);

export const challenge: Challenge = {
  id: "w27-08",
  title: "Load more",
  difficulty: 3,
  prompt: `<p>Show the catalogue <b>5 products</b> at a time with an RTK Query <b>infinite query</b>.</p>
<ul>
<li>In <code>productsApi.js</code>, inject <code>getProducts</code> with <code>build.infiniteQuery</code>. The argument is the category (<code>undefined</code>: all). The server call is <code>{ call: "fetchProducts", arg: { category, page, pageSize: 5 } }</code>, and it answers <code>{ items, total, page, pageSize }</code>. Pages start at 1.</li>
<li>In <code>ProductList.jsx</code>, list the products of all loaded pages. <b>Show more</b> loads the next page; meanwhile it is disabled and says <b>Loading more…</b>. It disappears when everything is loaded.</li>
<li>A category that was opened before comes back with all its loaded pages, without a request.</li>
</ul>`,
  hint: [
    "<code>infiniteQueryOptions: { initialPageParam: 1, getNextPageParam: (last) =&gt; last.page * last.pageSize &lt; last.total ? last.page + 1 : undefined }</code>",
    "<code>query: ({ queryArg, pageParam }) =&gt; ({ call: \"fetchProducts\", arg: { category: queryArg, page: pageParam, pageSize: 5 } })</code>",
    "The hook is called <code>useGetProductsInfiniteQuery</code>. Its <code>data.pages</code> is an array of answers: <code>data.pages.flatMap((page) =&gt; page.items)</code>.",
  ],
  files: {
    "productsApi.js": productsApi("    // TODO: getProducts, an infinite query", "useGetProductsInfiniteQuery"),
    "ProductList.jsx": list("  // TODO: the hook, all loaded products, and Show more", "", "").replace(
      `import { useGetProductsInfiniteQuery } from "./productsApi";\n`,
      `import { useGetProductsInfiniteQuery } from "./productsApi";\n`,
    ),
    "api.js": apiFile,
    "store.js": apiStore,
    "App.jsx": withStore(
      `import ProductList from "./ProductList";`,
      "      <Catalogue />",
      `
function Catalogue() {
  const [category, setCategory] = useState("");
  return (
    <div className="space-y-3 p-4">
      <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded border border-slate-300 px-2 py-1">
        <option value="">All</option>
        <option>Audio</option>
      </select>
      <ProductList category={category || undefined} />
    </div>
  );
}
`,
    ),
  },
  entry: "App.jsx",
  tests: `
const count = () => screen.queryAllByRole("listitem").length;
const more = () => user.click(screen.getByRole("button", { name: "Show more" }));
test("adds the next page under the ones already there", async () => {
  render(<App />);
  await waitFor(() => expect(count()).toBe(5));
  expect(screen.getByText("Nova X1 Smartphone")).toBeInTheDocument();
  api.setDelay(200);
  await more();
  expect(await screen.findByRole("button", { name: "Loading more…" })).toBeDisabled();
  expect(count()).toBe(5);
  await waitFor(() => expect(count()).toBe(10));
  expect(screen.getByText("Nova X1 Smartphone")).toBeInTheDocument();
  expect(screen.getByText("Pocket Speaker")).toBeInTheDocument();
  expect(api.calls("fetchProducts").map((c) => c.args.page)).toEqual([1, 2]);
});
test("Show more disappears at the end", async () => {
  render(<App />);
  for (const n of [5, 10, 15, 20]) {
    await waitFor(() => expect(count()).toBe(n));
    await waitFor(() => expect(screen.getByRole("button", { name: "Show more" })).toBeEnabled());
    await more();
  }
  await waitFor(() => expect(count()).toBe(24));
  expect(screen.queryByRole("button")).toBeNull();
});
test("each category has its own pages, kept while you look elsewhere", async () => {
  render(<App />);
  await waitFor(() => expect(count()).toBe(5));
  await more();
  await waitFor(() => expect(count()).toBe(10));
  await user.selectOptions(screen.getByRole("combobox"), "Audio");
  await waitFor(() => expect(count()).toBe(4));
  expect(screen.queryByRole("button")).toBeNull();
  await user.selectOptions(screen.getByRole("combobox"), "All");
  expect(count()).toBe(10);
  expect(api.calls("fetchProducts")).toHaveLength(3);
});`,
  solutions: [
    {
      label: "infiniteQuery",
      files: {
        "productsApi.js": productsApi(
          endpoint("(last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined)"),
          "useGetProductsInfiniteQuery",
        ),
        "ProductList.jsx": goodList,
      },
      note: "All pages are one cache entry per category. For loading while scrolling, call the same <code>fetchNextPage</code> from an <code>IntersectionObserver</code> (World 24), but keep the button: it works with a keyboard, and lets people reach the footer.",
    },
  ],
  traps: [
    {
      label: "always a next page",
      files: {
        "productsApi.js": productsApi(endpoint("(last) => last.page + 1"), "useGetProductsInfiniteQuery"),
        "ProductList.jsx": goodList,
      },
    },
  ],
};
