import type { Challenge } from "../../types";
import { apiStore, fromShop, withStore } from "../shared";

const api = (tagTypes: string, endpoints: string) => `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { fetchOrders, fetchProduct, fetchProducts, placeOrder } from "shopverse";

${fromShop}

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(),${tagTypes}
  endpoints: (build) => ({
${endpoints}
  }),
});

export const { useGetProductsQuery, useGetProductQuery, useGetOrdersQuery, usePlaceOrderMutation } = shopApi;
`;

const endpoints = (ordersTags: string, orderTags: string, extra = "") => `    getProducts: build.query({ queryFn: fromShop(fetchProducts)${extra} }), // { search, pageSize } → { items, total }
    getProduct: build.query({ queryFn: fromShop(fetchProduct)${extra} }), // id → product
    getOrders: build.query({
      queryFn: fromShop(fetchOrders),${ordersTags}
    }),
    placeOrder: build.mutation({
      queryFn: fromShop(placeOrder), // [{ id, qty }] → { orderId, total }${orderTags}
    }),`;

const goodApi = api(
  `
  tagTypes: ["Order"],`,
  endpoints(
    `
      providesTags: ["Order"],`,
    `
      invalidatesTags: ["Order"], // a new order makes the order list stale`,
  ),
);

const app = withStore(
  `import { formatPrice } from "shopverse";
import { useGetOrdersQuery, useGetProductQuery, useGetProductsQuery, usePlaceOrderMutation } from "./api";`,
  `function ProductList({ search, onSearch, onOpen }) {
  const { data, isLoading, isFetching } = useGetProductsQuery({ search: search.trim(), pageSize: 8 });
  return (
    <section className="space-y-3">
      <label className="block text-sm font-medium">
        Search products
        <input value={search} onChange={(e) => onSearch(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>
      {isLoading ? (
        <p className="text-slate-500">Loading products…</p>
      ) : data.items.length === 0 ? (
        <p>No products found</p>
      ) : (
        <ul aria-label="Products" className={"grid gap-2 sm:grid-cols-2 " + (isFetching ? "opacity-60" : "")}>
          {data.items.map((p) => (
            <li key={p.id}>
              <button onClick={() => onOpen(p.id)} className="w-full rounded-lg border border-slate-200 p-3 text-left hover:bg-slate-50">
                {p.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ProductDetail({ id, onBack }) {
  const { data: product, isLoading } = useGetProductQuery(id);
  const [placeOrder, { isLoading: placing, data: order, error }] = usePlaceOrderMutation();
  if (isLoading) return <p className="text-slate-500">Loading product…</p>;
  return (
    <section className="space-y-3">
      <button onClick={onBack} className="text-sm text-blue-600 underline">Back to products</button>
      <h2 className="text-xl font-bold">{product.name}</h2>
      <p className="text-slate-600">{formatPrice(product.price)} · {product.description}</p>
      <button
        onClick={() => placeOrder([{ id, qty: 1 }])}
        disabled={placing}
        className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {placing ? "Placing order…" : "Buy now"}
      </button>
      {order && <p role="status" className="text-green-700">Order #{order.orderId} placed</p>}
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </section>
  );
}

function Orders() {
  const { data } = useGetOrdersQuery();
  return (
    <aside className="space-y-2 rounded-xl bg-slate-50 p-4">
      <h2 className="font-bold">Your orders ({data ? data.length : "…"})</h2>
      <ul className="text-sm">
        {(data ?? []).map((o) => <li key={o.id}>#{o.id} · {o.status}</li>)}
      </ul>
    </aside>
  );
}

function Shop() {
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);
  return (
    <div className="grid gap-6 p-6 md:grid-cols-[2fr_1fr]">
      {openId === null ? (
        <ProductList search={search} onSearch={setSearch} onOpen={setOpenId} />
      ) : (
        <ProductDetail id={openId} onBack={() => setOpenId(null)} />
      )}
      <Orders />
    </div>
  );
}`,
  `      <Shop />`,
);

export const challenge: Challenge = {
  id: "w15-08",
  title: "BOSS: The product browser",
  difficulty: 4,
  prompt: `<p>The whole browser is built in <code>App.jsx</code>: a searchable product list, a product page with <b>Buy now</b>, and your orders on the side. It needs its API. Write <code>api.js</code>:</p>
<ul>
<li><code>getProducts</code>: argument <code>{ search, pageSize }</code>, calls <code>fetchProducts</code>.</li>
<li><code>getProduct</code>: argument an id, calls <code>fetchProduct</code>.</li>
<li><code>getOrders</code>: no argument, calls <code>fetchOrders</code>.</li>
<li><code>placeOrder</code>: a <b>mutation</b>, argument <code>[{ id, qty }]</code>, calls <code>placeOrder</code>.</li>
</ul>
<p>Requirements: going back to the list and opening a product again come from the <b>cache</b>; after a successful order, <b>Your orders</b> refreshes by itself (use tags); a failed order shows the error and changes nothing.</p>`,
  hint: [
    "Each query is <code>build.query({ queryFn: fromShop(fetchSomething) })</code>; the mutation is <code>build.mutation({ … })</code>. The hook names must match: <code>getProducts</code> → <code>useGetProductsQuery</code>, <code>placeOrder</code> → <code>usePlaceOrderMutation</code>.",
    "Declare <code>tagTypes: [\"Order\"]</code>; <code>getOrders</code> provides it and <code>placeOrder</code> invalidates it.",
    "The cache already does the rest: entries live on for 60 seconds after their last component unmounts (<code>keepUnusedDataFor</code>).",
  ],
  files: {
    "api.js": api(
      `
  // TODO: tagTypes`,
      `    // TODO: getProducts, getProduct, getOrders and the placeOrder mutation`,
    ),
    "App.jsx": app,
    "store.js": apiStore,
  },
  entry: "App.jsx",
  tests: `
const products = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("button");
const open = async (name) => user.click(await screen.findByRole("button", { name }));
const productListCalls = () => api.calls("fetchProducts").filter((c) => c.args.search === "");
test("search the catalogue", async () => {
  render(<App />);
  await screen.findByRole("list", { name: "Products" });
  expect(products()).toHaveLength(8);
  await user.type(screen.getByRole("textbox", { name: "Search products" }), "nova");
  await waitFor(() => expect(products().map((b) => b.textContent)).toEqual(["Nova X1 Smartphone", "Nova X1 Pro"]));
  expect(api.calls("fetchProducts").at(-1).args).toEqual({ search: "nova", pageSize: 8 });
});
test("product pages and the list come from the cache the second time", async () => {
  render(<App />);
  await open("Nova X1 Pro");
  expect(await screen.findByRole("heading", { name: "Nova X1 Pro" })).toBeInTheDocument();
  expect(screen.getByText(/\\$999\\.00/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Back to products" }));
  expect(products()).toHaveLength(8);
  await user.click(screen.getByRole("button", { name: "Nova X1 Pro" }));
  expect(screen.getByRole("heading", { name: "Nova X1 Pro" })).toBeInTheDocument();
  await sleep(100);
  expect(productListCalls()).toHaveLength(1);
  expect(api.calls("fetchProduct")).toHaveLength(1);
});
test("buying refreshes Your orders", async () => {
  render(<App />);
  expect(await screen.findByText("Your orders (2)")).toBeInTheDocument();
  await open("AeroBook 14");
  await screen.findByRole("heading", { name: "AeroBook 14" });
  api.setDelay(200);
  await user.click(screen.getByRole("button", { name: "Buy now" }));
  expect(screen.getByRole("button", { name: "Placing order…" })).toBeDisabled();
  expect(await screen.findByRole("status")).toHaveTextContent(/^Order #\\d+ placed$/);
  expect(await screen.findByText("Your orders (3)")).toBeInTheDocument();
  expect(screen.getByText(/· processing$/, { selector: "aside li:first-child" })).toBeInTheDocument();
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 4, qty: 1 }]);
  expect(api.calls("fetchOrders")).toHaveLength(2);
});
test("a failed order shows the error and changes nothing", async () => {
  render(<App />);
  await screen.findByText("Your orders (2)");
  await open("Pixelite 8");
  await screen.findByRole("heading", { name: "Pixelite 8" });
  api.failNext("Payment declined");
  await user.click(screen.getByRole("button", { name: "Buy now" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  await sleep(100);
  expect(screen.getByText("Your orders (2)")).toBeInTheDocument();
  expect(screen.queryByRole("status")).toBeNull();
});`,
  solutions: [
    {
      label: "one tag for the orders",
      files: { "api.js": goodApi },
      ts: {
        "api.ts": `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { fetchOrders, fetchProduct, fetchProducts, placeOrder } from "shopverse";

type Product = { id: number; name: string; price: number; description: string };
type ProductPage = { items: Product[]; total: number };
type Order = { id: number; status: string; total: number };
type OrderLine = { id: number; qty: number };

const fromShop =
  <Arg, Result>(request: (arg: Arg) => Promise<Result>) =>
  async (arg: Arg) => {
    try {
      return { data: await request(arg) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Request failed" };
    }
  };

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery<string>(),
  tagTypes: ["Order"],
  endpoints: (build) => ({
    getProducts: build.query<ProductPage, { search: string; pageSize: number }>({
      queryFn: fromShop((arg: { search: string; pageSize: number }): Promise<ProductPage> => fetchProducts(arg)),
    }),
    getProduct: build.query<Product, number>({
      queryFn: fromShop((id: number): Promise<Product> => fetchProduct(id)),
    }),
    getOrders: build.query<Order[], void>({
      queryFn: fromShop((): Promise<Order[]> => fetchOrders()),
      providesTags: ["Order"],
    }),
    placeOrder: build.mutation<{ orderId: number; total: number }, OrderLine[]>({
      queryFn: fromShop((lines: OrderLine[]): Promise<{ orderId: number; total: number }> => placeOrder(lines)),
      invalidatesTags: ["Order"],
    }),
  }),
});

export const { useGetProductsQuery, useGetProductQuery, useGetOrdersQuery, usePlaceOrderMutation } = shopApi;
`,
      },
      note: "Four endpoints and two lines of tags give you loading states, caching, deduplication and an order list that refreshes after every purchase, with no <code>useEffect</code> in sight.",
    },
    {
      label: "refresh only after a successful order, and keep data longer",
      files: {
        "api.js": api(
          `
  tagTypes: ["Order"],
  keepUnusedDataFor: 300, // seconds: keep unused cache entries for 5 minutes instead of 60 s`,
          endpoints(
            `
      providesTags: (orders = []) => [...orders.map((o) => ({ type: "Order", id: o.id })), { type: "Order", id: "LIST" }],`,
            `
      invalidatesTags: (result, error) => (error ? [] : [{ type: "Order", id: "LIST" }]),`,
          ),
        ),
      },
      note: "The common <i>list + items</i> tag pattern: the list provides a <code>LIST</code> tag plus one tag per order, so a mutation can invalidate exactly the list, or one order. A failed order invalidates nothing.",
    },
  ],
  traps: [
    {
      label: "no tags: the orders go stale",
      files: { "api.js": api("", endpoints("", "")) },
    },
    {
      label: "throwing the cache away on unmount",
      files: {
        "api.js": api(
          `
  tagTypes: ["Order"],`,
          endpoints(
            `
      providesTags: ["Order"],`,
            `
      invalidatesTags: ["Order"],`,
            ", keepUnusedDataFor: 0",
          ),
        ),
      },
    },
  ],
  explain:
    "<p>Compare this with World 6: no effects, no loading flags in state, no race conditions to guard against, and a cache shared by every component. RTK Query is the Redux answer for <i>server</i> state; slices (World 14) remain the place for <i>client</i> state such as the cart.</p>",
};
