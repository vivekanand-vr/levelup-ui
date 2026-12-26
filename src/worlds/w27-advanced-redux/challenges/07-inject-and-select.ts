import type { Challenge } from "../../types";
import { apiFile, apiStore, withStore } from "../shared";

const productsApi = (endpoint: string) => `import { shopApi } from "./api";

export const productsApi = shopApi.injectEndpoints({
  endpoints: (build) => ({
${endpoint}
  }),
});

export const { useGetProductsQuery } = productsApi;
`;
const row = (hook: string) => `import { formatPrice } from "shopverse";
import { useGetProductsQuery } from "./productsApi";

export default function ProductRow({ id }) {
${hook}
  console.log("render row " + id);
  if (!product) return <li>Loading…</li>;
  return <li>{product.name}: {formatPrice(product.price)}</li>;
}
`;
const good = `    getProducts: build.query({
      query: () => ({ call: "fetchProducts" }),
      transformResponse: (response) => response.items,
    }),`;

export const challenge: Challenge = {
  id: "w27-07",
  title: "Inject and select",
  difficulty: 3,
  prompt: `<p><code>api.js</code> has an API slice without endpoints. Its base query expects <code>{ call, arg }</code>, for example <code>{ call: "fetchProducts" }</code>.</p>
<ul>
<li>In <code>productsApi.js</code>, <b>inject</b> a <code>getProducts</code> endpoint. The server answers with <code>{ items, total, page, pageSize }</code>; keep only the array of products in the cache.</li>
<li>In <code>ProductRow.jsx</code>, all rows share that one request. Use <code>selectFromResult</code>, so a row re-renders only when <b>its</b> product changes.</li>
</ul>`,
  hint: [
    "<code>getProducts: build.query({ query: () =&gt; ({ call: \"fetchProducts\" }), transformResponse: (response) =&gt; response.items })</code>",
    "The options are the hook's second argument, after the query's argument: <code>useGetProductsQuery(undefined, { selectFromResult: ({ data }) =&gt; ({ product: … }) })</code>.",
    "The result is compared key by key. Return only <code>product</code>: anything new on every call would re-render the row each time.",
  ],
  files: {
    "productsApi.js": productsApi("    // TODO: getProducts"),
    "ProductRow.jsx": row(`  // TODO: only this row's product, with selectFromResult
  const { data } = useGetProductsQuery();
  const product = data?.find((p) => p.id === id);`),
    "api.js": apiFile,
    "store.js": apiStore,
    "App.jsx": withStore(
      `import { useDispatch } from "react-redux";
import { productsApi } from "./productsApi";
import ProductRow from "./ProductRow";`,
      `      <div className="space-y-2 p-4">
        <ul>
          {[1, 4, 7, 12].map((id) => <ProductRow key={id} id={id} />)}
        </ul>
        <SaleButton />
      </div>`,
      `
function SaleButton() {
  const dispatch = useDispatch();
  // Changes one product in the cache, as a message from the server could
  const startSale = () =>
    dispatch(productsApi.util.updateQueryData("getProducts", undefined, (list) => {
      list.find((p) => p.id === 7).price = 99;
    }));
  return <button onClick={startSale} className="rounded bg-blue-600 px-3 py-1 text-white">Headphones on sale</button>;
}
`,
    ),
  },
  entry: "App.jsx",
  tests: `
import { makeStore } from "./store";
import { productsApi } from "./productsApi";
const renders = (id) => logs.filter((l) => l.text === "render row " + id).length;
test("the cache holds the array of products", async () => {
  const store = makeStore();
  const { data } = await store.dispatch(productsApi.endpoints.getProducts.initiate());
  expect(Array.isArray(data)).toBe(true);
  expect(data).toHaveLength(24);
});
test("all rows share one request", async () => {
  render(<App />);
  expect(await screen.findByText("Wireless Mouse: $29.00")).toBeInTheDocument();
  expect(screen.getByText("BassPro Headphones: $149.00")).toBeInTheDocument();
  expect(api.calls("fetchProducts")).toHaveLength(1);
});
test("only the row whose product changed renders again", async () => {
  render(<App />);
  await screen.findByText("BassPro Headphones: $149.00");
  const before = [1, 4, 7, 12].map(renders);
  await user.click(screen.getByRole("button", { name: "Headphones on sale" }));
  expect(await screen.findByText("BassPro Headphones: $99.00")).toBeInTheDocument();
  const after = [1, 4, 7, 12].map(renders);
  expect(after[2]).toBeGreaterThan(before[2]);
  expect([after[0], after[1], after[3]]).toEqual([before[0], before[1], before[3]]);
});`,
  solutions: [
    {
      label: "injectEndpoints, transformResponse, selectFromResult",
      files: {
        "productsApi.js": productsApi(good),
        "ProductRow.jsx": row(`  const { product } = useGetProductsQuery(undefined, {
    selectFromResult: ({ data }) => ({ product: data?.find((p) => p.id === id) }),
  });`),
      },
      note: "Updating one product keeps the other objects identical (<code>===</code>), so their rows see no change. Each feature injects into the one API slice, which means one cache and tags that work across features.",
    },
  ],
  traps: [
    {
      label: "selecting the whole list as well",
      files: {
        "productsApi.js": productsApi(good),
        "ProductRow.jsx": row(`  const { product } = useGetProductsQuery(undefined, {
    selectFromResult: ({ data }) => ({ data, product: data?.find((p) => p.id === id) }),
  });`),
      },
    },
  ],
};
