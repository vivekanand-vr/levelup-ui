import type { Challenge } from "../../types";
import { appWith } from "../shared";

const feed = (imports: string, query: string, items: string) => `import { ${imports} } from "@tanstack/react-query";
import { fetchProducts } from "shopverse";

export default function Feed() {
${query}

  if (isPending) return <p className="text-slate-500">Loading products…</p>;
  if (isError) return <p role="alert" className="text-red-600">{error.message}</p>;

  return (
    <section className="space-y-3 p-6">
      <ul aria-label="Products" className="list-disc pl-5">
        {${items}.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
${"BUTTON"}
    </section>
  );
}
`;

const stubButton = `      <button onClick={() => {}} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Load more</button>`;
const goodButton = `      {isFetchingNextPage ? (
        <button disabled className="rounded-lg bg-blue-600 px-4 py-2 text-white opacity-50">Loading more…</button>
      ) : hasNextPage ? (
        <button onClick={() => fetchNextPage()} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Load more</button>
      ) : (
        <p className="text-slate-500">You have seen all {data.pages[0].total} products</p>
      )}`;

const build = (imports: string, query: string, items: string, button: string) => feed(imports, query, items).replace("BUTTON", button);

const goodQuery = (next: string) => `  const { data, isPending, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["feed"],
    queryFn: ({ pageParam }) => fetchProducts({ page: pageParam, pageSize: 8 }),
    initialPageParam: 1, // required in v5: the pageParam of the first request
    // What is the next pageParam? Return undefined when there is no next page.
    getNextPageParam: ${next},
  });`;

const goodNext = `(lastPage) => (lastPage.page * lastPage.pageSize < lastPage.total ? lastPage.page + 1 : undefined)`;
const good = build("useInfiniteQuery", goodQuery(goodNext), "data.pages.flatMap((page) => page.items)", goodButton);

const app = appWith(`import Feed from "./Feed";`, `      <Feed />`);

export const challenge: Challenge = {
  id: "w22-05",
  title: "Load more",
  difficulty: 3,
  prompt: `<p><code>Feed.jsx</code> should list the shop's 24 products, eight at a time, with a <b>Load more</b> button that <b>adds</b> the next eight to the list. Right now it loads only the first page with <code>useQuery</code>, and the button does nothing.</p>
<ol>
<li>Switch to <code>useInfiniteQuery</code>. The query function receives <code>{ pageParam }</code> and calls <code>fetchProducts({ page: pageParam, pageSize: 8 })</code>; the first <code>pageParam</code> is <code>initialPageParam: 1</code>.</li>
<li><code>getNextPageParam(lastPage)</code> returns the next page number, or <code>undefined</code> when the last page was loaded. A result is <code>{ items, total, page, pageSize }</code>.</li>
<li>The data is <code>data.pages</code>, an array with one result per loaded page: list the items of <b>all</b> of them. <b>Load more</b> calls <code>fetchNextPage()</code>.</li>
<li>While the next page loads, show a disabled button <b>Loading more…</b> instead of <b>Load more</b>. When there is no next page, replace the button with <b>You have seen all 24 products</b>.</li>
</ol>`,
  hint: [
    "<code>useInfiniteQuery({ queryKey: [\"feed\"], queryFn: ({ pageParam }) =&gt; …, initialPageParam: 1, getNextPageParam: … })</code> returns <code>data.pages</code>, <code>fetchNextPage</code>, <code>hasNextPage</code> and <code>isFetchingNextPage</code>.",
    "The last page is loaded when <code>page * pageSize &gt;= total</code>: return <code>undefined</code> then, and <code>hasNextPage</code> becomes false.",
    "<code>data.pages.flatMap((page) =&gt; page.items)</code> joins the pages into one list.",
  ],
  files: {
    "Feed.jsx": build(
      "useQuery",
      `  // TODO: useInfiniteQuery, one page per request
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["feed"],
    queryFn: () => fetchProducts({ page: 1, pageSize: 8 }),
  });`,
      "data.items",
      stubButton,
    ),
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
const count = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem").length;
const more = () => screen.findByRole("button", { name: "Load more" });
test("starts with the first eight", async () => {
  render(<App />);
  expect(await screen.findByText("AirBuds Wireless")).toBeInTheDocument();
  expect(count()).toBe(8);
  expect(screen.getByRole("button", { name: "Load more" })).toBeInTheDocument();
  expect(api.calls("fetchProducts")[0].args).toEqual({ page: 1, pageSize: 8 });
});
test("Load more adds the next page to the list", async () => {
  render(<App />);
  await user.click(await more());
  await waitFor(() => expect(count()).toBe(16));
  expect(screen.getByText("Nova X1 Smartphone")).toBeInTheDocument();
  expect(screen.getByText("Espresso Machine")).toBeInTheDocument();
  expect(screen.queryByText("Loading products…")).toBeNull();
});
test("a disabled Loading more… shows while the next page loads", async () => {
  render(<App />);
  await more();
  api.setDelay(300);
  await user.click(screen.getByRole("button", { name: "Load more" }));
  expect(screen.getByRole("button", { name: "Loading more…" })).toBeDisabled();
  expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  expect(count()).toBe(8);
  await waitFor(() => expect(count()).toBe(16));
  await screen.findByRole("button", { name: "Load more" });
});
test("the last page ends the list", async () => {
  render(<App />);
  await user.click(await more());
  await waitFor(() => expect(count()).toBe(16));
  await user.click(await more());
  await waitFor(() => expect(count()).toBe(24));
  expect(await screen.findByText("You have seen all 24 products")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  expect(screen.getByText("Yoga Mat")).toBeInTheDocument();
  await sleep(100);
  expect(api.calls("fetchProducts").map((c) => c.args.page)).toEqual([1, 2, 3]);
});`,
  solutions: [
    {
      label: "useInfiniteQuery",
      files: { "Feed.jsx": good },
      ts: {
        "Feed.tsx": `import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchProducts } from "shopverse";

type Product = { id: number; name: string };
type ProductPage = { items: Product[]; total: number; page: number; pageSize: number };

export default function Feed() {
  const { data, isPending, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery<
    ProductPage,
    Error,
    { pages: ProductPage[] }, // what "data" looks like
    string[],
    number // the type of pageParam
  >({
    queryKey: ["feed"],
    queryFn: ({ pageParam }) => fetchProducts({ page: pageParam, pageSize: 8 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.page * lastPage.pageSize < lastPage.total ? lastPage.page + 1 : undefined),
  });

  if (isPending) return <p className="text-slate-500">Loading products…</p>;
  if (isError) return <p role="alert" className="text-red-600">{error.message}</p>;

  return (
    <section className="space-y-3 p-6">
      <ul aria-label="Products" className="list-disc pl-5">
        {data.pages.flatMap((page) => page.items).map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
${goodButton}
    </section>
  );
}
`,
        "App.tsx": app,
      },
      note: "Each loaded page is kept separately in <code>data.pages</code>, which is what makes refetching and cache updates page-aware. <code>data.pageParams</code> holds the parameter of each page.",
    },
    {
      label: "the page number from the page count",
      files: {
        "Feed.jsx": build(
          "useInfiniteQuery",
          goodQuery(`(lastPage, allPages) => (allPages.length * 8 < lastPage.total ? allPages.length + 1 : undefined)`),
          "data.pages.flatMap((page) => page.items)",
          goodButton,
        ),
      },
      note: "<code>getNextPageParam</code> also receives all the pages loaded so far. A cursor from the server (<code>lastPage.nextCursor</code>) works the same way.",
    },
  ],
  traps: [
    {
      label: "there is always a next page",
      files: { "Feed.jsx": build("useInfiniteQuery", goodQuery("(lastPage) => lastPage.page + 1"), "data.pages.flatMap((page) => page.items)", goodButton) },
    },
    {
      label: "only the last page is shown",
      files: { "Feed.jsx": build("useInfiniteQuery", goodQuery(goodNext), "data.pages.at(-1).items", goodButton) },
    },
  ],
  explain:
    "<p>An infinite query is one cache entry made of <b>several pages</b>. <code>getNextPageParam</code> is how it knows what to ask next and when to stop; returning <code>undefined</code> is the stop signal. Remember that <code>pageParam</code> is not part of the key: all the pages belong to <code>[\"feed\"]</code>. Compare with the pager of the last challenge, where each page was its own query.</p>",
};
