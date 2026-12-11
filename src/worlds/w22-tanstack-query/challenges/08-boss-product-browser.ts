import type { Challenge } from "../../types";
import { appWith } from "../shared";

const queries = (imports: string, body: string) => `import { ${imports} } from "@tanstack/react-query";
import { fetchOrders, fetchProduct, fetchProducts, placeOrder } from "shopverse";

export const PAGE_SIZE = 6;

${body}
`;

const hooks = (o: { keep?: boolean; stale?: boolean; invalidate?: boolean }) => `// { search, page } → { items, total, page, pageSize }
export function useProducts({ search, page }) {
  return useQuery({
    queryKey: ["products", { search, page }],
    queryFn: () => fetchProducts({ search, page, pageSize: PAGE_SIZE }),${o.keep === false ? "" : "\n    placeholderData: keepPreviousData, // keep the old page on screen while the next one loads"}${o.stale === false ? "" : "\n    staleTime: 60 * 1000,"}
  });
}

// id → product
export function useProduct(id) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id),${o.stale === false ? "" : "\n    staleTime: 60 * 1000,"}
  });
}

// The signed-in customer's orders
export function useOrders() {
  return useQuery({ queryKey: ["orders"], queryFn: fetchOrders });
}

// mutate([{ id, qty }]) places an order
export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (lines) => placeOrder(lines),${o.invalidate === false ? "" : `
    // a new order makes the order list stale; returning the promise keeps the mutation pending until the list is fresh
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),`}
  });
}`;

const goodQueries = queries("keepPreviousData, useMutation, useQuery, useQueryClient", hooks({}));

const app = appWith(
  `import { formatPrice } from "shopverse";
import { PAGE_SIZE, useOrders, usePlaceOrder, useProduct, useProducts } from "./queries";`,
  `      <Shop />`,
  `
function ProductList({ search, page, onSearch, onPage, onOpen }) {
  const { data, isPending, isError, error, isPlaceholderData } = useProducts({ search: search.trim(), page });
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
  return (
    <section className="space-y-3">
      <label className="block text-sm font-medium">
        Search products
        <input value={search} onChange={(e) => onSearch(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>
      {isPending ? (
        <p className="text-slate-500">Loading products…</p>
      ) : isError ? (
        <p role="alert" className="text-red-600">{error.message}</p>
      ) : data.items.length === 0 ? (
        <p>No products found</p>
      ) : (
        <>
          <ul aria-label="Products" className={"grid gap-2 sm:grid-cols-2 " + (isPlaceholderData ? "opacity-60" : "")}>
            {data.items.map((p) => (
              <li key={p.id}>
                <button onClick={() => onOpen(p.id)} className="w-full rounded-lg border border-slate-200 p-3 text-left hover:bg-slate-50">
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <button disabled={page === 1} onClick={() => onPage(page - 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">
              Previous
            </button>
            <span>Page {page} of {pages}</span>
            <button disabled={page >= pages || isPlaceholderData} onClick={() => onPage(page + 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}

function ProductDetail({ id, onBack }) {
  const { data: product, isPending, isError, error } = useProduct(id);
  const order = usePlaceOrder();
  if (isPending) return <p className="text-slate-500">Loading product…</p>;
  if (isError) return <p role="alert" className="text-red-600">{error.message}</p>;
  return (
    <section className="space-y-3">
      <button onClick={onBack} className="text-sm text-blue-600 underline">Back to products</button>
      <h2 className="text-xl font-bold">{product.name}</h2>
      <p className="text-slate-600">{formatPrice(product.price)} · {product.description}</p>
      <button
        onClick={() => order.mutate([{ id, qty: 1 }])}
        disabled={order.isPending}
        className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {order.isPending ? "Placing order…" : "Buy now"}
      </button>
      {order.isSuccess && <p role="status" className="text-green-700">Order #{order.data.orderId} placed</p>}
      {order.isError && <p role="alert" className="text-red-600">{order.error.message}</p>}
    </section>
  );
}

function Orders() {
  const { data } = useOrders();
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
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  return (
    <div className="grid gap-6 p-6 md:grid-cols-[2fr_1fr]">
      {openId === null ? (
        <ProductList
          search={search}
          page={page}
          onSearch={(s) => { setSearch(s); setPage(1); }}
          onPage={setPage}
          onOpen={setOpenId}
        />
      ) : (
        <ProductDetail id={openId} onBack={() => setOpenId(null)} />
      )}
      <Orders />
    </div>
  );
}
`,
);

export const challenge: Challenge = {
  id: "w22-08",
  title: "BOSS: The product browser",
  difficulty: 4,
  prompt: `<p>The whole product browser is built in <code>App.jsx</code>: a search box, a paged product list, a product page with <b>Buy now</b>, and <b>Your orders</b> on the side. It reads and writes through four hooks that you write in <code>queries.js</code> (they are stubs now):</p>
<ul>
<li><code>useProducts({ search, page })</code>: a query for <code>fetchProducts({ search, page, pageSize: PAGE_SIZE })</code>. The key holds both values.</li>
<li><code>useProduct(id)</code>: a query for <code>fetchProduct(id)</code>.</li>
<li><code>useOrders()</code>: a query for <code>fetchOrders()</code>.</li>
<li><code>usePlaceOrder()</code>: a <b>mutation</b> whose <code>mutate</code> takes <code>[{ id, qty }]</code> and calls <code>placeOrder</code>.</li>
</ul>
<p>Requirements:</p>
<ol>
<li>Moving to another page (or another search) keeps the current list on screen until the new one arrives, and <b>Next</b> is disabled meanwhile (the page already uses <code>isPlaceholderData</code>).</li>
<li>Products and product pages stay <b>fresh for a minute</b>: going back to the list, or opening the same product again, sends no new request.</li>
<li>After a successful order, <b>Your orders</b> refreshes by itself. A failed order shows the error and changes nothing.</li>
</ol>`,
  hint: [
    "Each hook is a <code>useQuery({ queryKey, queryFn })</code>; the mutation is <code>useMutation({ mutationFn })</code>. The components read the same fields you know: <code>data</code>, <code>isPending</code>, <code>isError</code>, <code>error</code>, <code>isPlaceholderData</code>, and for the mutation <code>mutate</code>, <code>isPending</code>, <code>isSuccess</code>, <code>data</code>.",
    "Keys: <code>[\"products\", { search, page }]</code>, <code>[\"product\", id]</code>, <code>[\"orders\"]</code>. Add <code>placeholderData: keepPreviousData</code> and <code>staleTime: 60 * 1000</code> to the first two.",
    "In <code>usePlaceOrder</code>: <code>const queryClient = useQueryClient()</code> and <code>onSuccess: () =&gt; queryClient.invalidateQueries({ queryKey: [\"orders\"] })</code>.",
  ],
  files: {
    "queries.js": queries(
      "useMutation, useQuery, useQueryClient",
      `// TODO: write the four hooks. The browser in App.jsx expects:
//   useProducts({ search, page }) → a query result with { data: { items, total }, isPending, isError, error, isPlaceholderData }
//   useProduct(id)               → a query result for one product
//   useOrders()                  → a query result with the order list
//   usePlaceOrder()              → a mutation result: mutate([{ id, qty }]), isPending, isSuccess, data, isError, error
export function useProducts() {
  return { isPending: true };
}
export function useProduct() {
  return { isPending: true };
}
export function useOrders() {
  return {};
}
export function usePlaceOrder() {
  return {};
}`,
    ),
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
const products = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("button");
const open = async (name) => user.click(await screen.findByRole("button", { name }));
const listCalls = () => api.calls("fetchProducts").filter((c) => c.args.search === "" && c.args.page === 1);
test("the first page of the catalogue", async () => {
  render(<App />);
  await screen.findByRole("list", { name: "Products" });
  expect(products()).toHaveLength(6);
  expect(screen.getByText("Page 1 of 4")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  expect(api.calls("fetchProducts")[0].args).toEqual({ search: "", page: 1, pageSize: 6 });
});
test("search the catalogue, and a search with no result", async () => {
  render(<App />);
  await screen.findByRole("list", { name: "Products" });
  await user.type(screen.getByRole("textbox", { name: "Search products" }), "nova");
  await waitFor(() => expect(products().map((b) => b.textContent)).toEqual(["Nova X1 Smartphone", "Nova X1 Pro"]));
  expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
  expect(api.calls("fetchProducts").at(-1).args).toEqual({ search: "nova", page: 1, pageSize: 6 });
  await user.type(screen.getByRole("textbox", { name: "Search products" }), "zz");
  expect(await screen.findByText("No products found")).toBeInTheDocument();
});
test("paging keeps the old page until the new one is there", async () => {
  render(<App />);
  await screen.findByRole("list", { name: "Products" });
  api.setDelay(300);
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText("Page 2 of 4")).toBeInTheDocument();
  expect(screen.queryByText("Loading products…")).toBeNull();
  expect(screen.getByRole("button", { name: "Nova X1 Pro" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  expect(await screen.findByRole("button", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(api.calls("fetchProducts").at(-1).args).toEqual({ search: "", page: 2, pageSize: 6 });
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect(screen.getByRole("button", { name: "Nova X1 Pro" })).toBeInTheDocument();
  await sleep(100);
});
test("the list and the product pages come from the cache the second time", async () => {
  render(<App />);
  await open("Nova X1 Pro");
  expect(await screen.findByRole("heading", { name: "Nova X1 Pro" })).toBeInTheDocument();
  expect(screen.getByText(/999\\.00/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Back to products" }));
  expect(products()).toHaveLength(6);
  await user.click(screen.getByRole("button", { name: "Nova X1 Pro" }));
  expect(screen.getByRole("heading", { name: "Nova X1 Pro" })).toBeInTheDocument();
  await sleep(100);
  expect(listCalls()).toHaveLength(1);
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
  expect(screen.getByRole("button", { name: "Buy now" })).not.toBeDisabled();
});`,
  solutions: [
    {
      label: "four hooks",
      files: { "queries.js": goodQueries },
      ts: {
        "queries.ts": `import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchOrders, fetchProduct, fetchProducts, placeOrder } from "shopverse";

export const PAGE_SIZE = 6;

type Product = { id: number; name: string; price: number; description: string };
type ProductPage = { items: Product[]; total: number; page: number; pageSize: number };
type Order = { id: number; status: string; total: number };
type OrderLine = { id: number; qty: number };

export function useProducts({ search, page }: { search: string; page: number }) {
  return useQuery<ProductPage, Error>({
    queryKey: ["products", { search, page }],
    queryFn: () => fetchProducts({ search, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}

export function useProduct(id: number) {
  return useQuery<Product, Error>({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id),
    staleTime: 60 * 1000,
  });
}

export function useOrders() {
  return useQuery<Order[], Error>({ queryKey: ["orders"], queryFn: fetchOrders });
}

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation<{ orderId: number; total: number }, Error, OrderLine[]>({
    mutationFn: (lines) => placeOrder(lines),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  });
}
`,
      },
      note: "Custom hooks around <code>useQuery</code> keep keys and options in one place: the components do not know that <code>[\"orders\"]</code> exists, and the mutation does not need to import any component.",
    },
    {
      label: "orders refreshed with a longer staleTime and refetchOnWindowFocus off",
      files: {
        "queries.js": goodQueries.replace(
          "return useQuery({ queryKey: [\"orders\"], queryFn: fetchOrders });",
          "return useQuery({ queryKey: [\"orders\"], queryFn: fetchOrders, staleTime: 30 * 1000, refetchOnWindowFocus: false });",
        ),
      },
      note: "Invalidation ignores <code>staleTime</code>: it marks the query stale and refetches it if it is on screen, so a long <code>staleTime</code> on a list does not hide the effect of a mutation.",
    },
  ],
  traps: [
    {
      label: "no invalidation: the orders go stale",
      files: { "queries.js": queries("keepPreviousData, useMutation, useQuery, useQueryClient", hooks({ invalidate: false })) },
    },
    {
      label: "no staleTime: every visit refetches",
      files: { "queries.js": queries("keepPreviousData, useMutation, useQuery, useQueryClient", hooks({ stale: false })) },
    },
    {
      label: "no keepPreviousData: the list flashes",
      files: { "queries.js": queries("useMutation, useQuery, useQueryClient", hooks({ keep: false })) },
    },
  ],
  explain:
    "<p>Compare this with the same browser in World 15 (RTK Query) and with World 6's <code>useEffect</code> fetching: no loading flags in state, no race conditions to guard against, a cache shared by every component, and the rules of the cache (<b>keys</b>, <b>staleTime</b>, <b>placeholder data</b>, <b>invalidation</b>) in four small hooks. TanStack Query owns <i>server</i> state; keep the search text, the page and the open product (<i>client</i> state) in <code>useState</code> or a store such as Zustand.</p>",
};
