import type { Challenge } from "../../types";
import { apiStore, fromShop, withStore } from "../shared";

const api = (endpoints: string) => `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { fetchProducts } from "shopverse";

${fromShop}

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(),
  endpoints: (build) => ({
${endpoints}
  }),
});

export const { useGetProductsQuery } = shopApi;
`;

const goodApi = api(`    // The argument ({ category }) is passed to fetchProducts, and is also the cache key
    getProducts: build.query({ queryFn: fromShop(fetchProducts) }),`);

const app = withStore(
  `import { AudioCount, AudioDeals, BookShelf } from "./Products";`,
  `function Page() {
  const [showDeals, setShowDeals] = useState(true);
  return (
    <div className="space-y-4 p-6">
      <button onClick={() => setShowDeals((s) => !s)} className="rounded-lg border border-slate-300 px-3 py-1 text-sm">
        {showDeals ? "Hide deals" : "Show deals"}
      </button>
      <AudioCount />
      {showDeals && <AudioDeals />}
      <BookShelf />
    </div>
  );
}`,
  `      <Page />`,
);

const views = `export function AudioDeals() {
  const items = useCategory("Audio");
  if (!items) return <p className="text-slate-500">Loading deals…</p>;
  return (
    <section>
      <h2 className="font-bold">Audio deals</h2>
      <ul className="list-disc pl-5">
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </section>
  );
}

export function AudioCount() {
  const items = useCategory("Audio");
  return <p className="font-semibold">{items ? items.length + " audio products" : "Counting…"}</p>;
}

export function BookShelf() {
  const items = useCategory("Books");
  return <p className="text-sm text-slate-600">{items ? "Books: " + items.map((p) => p.name).join(", ") : "Loading books…"}</p>;
}
`;

const goodProducts = `import { useGetProductsQuery } from "./api";

// Every component calling this with the same category shares ONE cache entry and ONE request
function useCategory(category) {
  const { data } = useGetProductsQuery({ category });
  return data?.items;
}

${views}`;

export const challenge: Challenge = {
  id: "w15-03",
  title: "Cache, don't refetch",
  difficulty: 2,
  prompt: `<p>Three components load products with <code>useEffect</code>, the World 6 way. <code>AudioDeals</code> and <code>AudioCount</code> both need the Audio products, so the API is asked <b>twice</b> for the same data, and again every time the deals are shown.</p>
<ol>
<li>In <code>api.js</code>, add a query endpoint <code>getProducts</code> that calls <code>fetchProducts(arg)</code> (use the <code>fromShop</code> helper). The hook <code>useGetProductsQuery</code> is already exported.</li>
<li>In <code>Products.jsx</code>, load the products with <code>useGetProductsQuery({ category })</code> instead of the effect. The products are in <code>data.items</code>.</li>
</ol>
<p>Then the Audio products are requested <b>once</b>, hiding and showing the deals uses the cache, and the books are cached separately.</p>`,
  hint: [
    "<code>getProducts: build.query({ queryFn: fromShop(fetchProducts) })</code>",
    "The easiest change: rewrite the <code>useCategory</code> helper so it returns <code>useGetProductsQuery({ category }).data?.items</code>. The components can stay as they are.",
    "RTK Query uses the argument as the cache key (it compares <code>{ category: \"Audio\" }</code> by value, not by reference), so components asking for the same category share one entry.",
  ],
  files: {
    "Products.jsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";

// TODO: replace this effect with useGetProductsQuery from "./api"
function useCategory(category) {
  const [items, setItems] = useState(null);
  useEffect(() => {
    let ignore = false;
    fetchProducts({ category }).then((result) => {
      if (!ignore) setItems(result.items);
    });
    return () => {
      ignore = true;
    };
  }, [category]);
  return items;
}

${views}`,
    "api.js": api(`    // TODO: getProducts, a query that calls fetchProducts(arg)`),
    "App.jsx": app,
    "store.js": apiStore,
  },
  entry: "App.jsx",
  tests: `
const categories = () => api.calls("fetchProducts").map((c) => c.args.category);
test("two components, one request", async () => {
  render(<App />);
  expect(await screen.findByText("4 audio products")).toBeInTheDocument();
  expect(await screen.findByText("Pocket Speaker")).toBeInTheDocument();
  expect(categories().filter((c) => c === "Audio")).toHaveLength(1);
});
test("showing the deals again uses the cache", async () => {
  render(<App />);
  await screen.findByText("Pocket Speaker");
  await user.click(screen.getByRole("button", { name: "Hide deals" }));
  expect(screen.queryByText("Pocket Speaker")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Show deals" }));
  expect(screen.getByText("Pocket Speaker")).toBeInTheDocument();
  await sleep(100);
  expect(categories().filter((c) => c === "Audio")).toHaveLength(1);
});
test("each category is cached separately", async () => {
  render(<App />);
  expect(await screen.findByText("Books: SQL for Beginners, The Art of Cooking")).toBeInTheDocument();
  await screen.findByText("4 audio products");
  expect(categories().sort()).toEqual(["Audio", "Books"]);
});`,
  solutions: [
    {
      label: "the hook inside the helper",
      files: { "api.js": goodApi, "Products.jsx": goodProducts },
      note: "The component code did not change at all: only where the data comes from. RTK Query deduplicates the two Audio requests and keeps the result while at least one component uses it (and 60 seconds after the last one unmounts).",
    },
    {
      label: "the hook in each component",
      files: {
        "api.js": goodApi,
        "Products.jsx": `import { useGetProductsQuery } from "./api";

export function AudioDeals() {
  const { data, isLoading } = useGetProductsQuery({ category: "Audio" });
  if (isLoading) return <p className="text-slate-500">Loading deals…</p>;
  return (
    <section>
      <h2 className="font-bold">Audio deals</h2>
      <ul className="list-disc pl-5">
        {data.items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </section>
  );
}

export function AudioCount() {
  // selectFromResult picks part of the result: this component only re-renders when the count changes
  const { count } = useGetProductsQuery({ category: "Audio" }, { selectFromResult: ({ data }) => ({ count: data?.total }) });
  return <p className="font-semibold">{count === undefined ? "Counting…" : count + " audio products"}</p>;
}

export function BookShelf() {
  const { data } = useGetProductsQuery({ category: "Books" });
  return <p className="text-sm text-slate-600">{data ? "Books: " + data.items.map((p) => p.name).join(", ") : "Loading books…"}</p>;
}
`,
      },
      note: "<code>selectFromResult</code> works like <code>useSelector</code> for one query: the component subscribes to the same cache entry but only re-renders when its selected part changes.",
    },
  ],
  traps: [
    {
      label: "forcing a refetch on every mount",
      files: {
        "api.js": goodApi,
        "Products.jsx": goodProducts.replace(
          "useGetProductsQuery({ category });",
          "useGetProductsQuery({ category }, { refetchOnMountOrArgChange: true });",
        ),
      },
    },
    {
      label: "one component still uses the effect",
      files: {
        "api.js": goodApi,
        "Products.jsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";
import { useGetProductsQuery } from "./api";

function useCategory(category) {
  return useGetProductsQuery({ category }).data?.items;
}

function useCategoryEffect(category) {
  const [items, setItems] = useState(null);
  useEffect(() => {
    fetchProducts({ category }).then((r) => setItems(r.items));
  }, [category]);
  return items;
}

${views.replace(`export function AudioCount() {
  const items = useCategory("Audio");`, `export function AudioCount() {
  const items = useCategoryEffect("Audio");`)}`,
      },
    },
  ],
  explain:
    "Server data is a <b>cache</b> of what lives on the server, not state you own. RTK Query treats it that way: one entry per endpoint and argument, shared by every component that asks, kept while someone uses it, refetched when you say it is stale (next challenges: tags).",
};
