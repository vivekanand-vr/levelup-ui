import type { Challenge } from "../../types";
import { apiStore, fromShop, withStore } from "../shared";

const api = `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { fetchProduct } from "shopverse";

${fromShop}

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(),
  endpoints: (build) => ({
    getProduct: build.query({ queryFn: fromShop(fetchProduct) }),
  }),
});

export const { useGetProductQuery } = shopApi;
`;

const app = withStore(
  `import ProductCard from "./ProductCard";`,
  `function Browser() {
  const [id, setId] = useState(1);
  const button = "rounded-lg border border-slate-300 px-3 py-1 text-sm";
  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        <button className={button} onClick={() => setId((n) => Math.max(1, n - 1))}>Previous</button>
        <button className={button} onClick={() => setId((n) => n + 1)}>Next</button>
        <button className={button} onClick={() => setId(99)}>A missing product</button>
      </div>
      <ProductCard id={id} />
    </div>
  );
}`,
  `      <Browser />`,
);

const card = (body: string) => `import { formatPrice } from "shopverse";
import { useGetProductQuery } from "./api";

export default function ProductCard({ id }) {
${body}
}
`;

const good = card(`  const { data, isLoading, isFetching, isError, error, refetch } = useGetProductQuery(id);

  // Nothing to show yet: the very first request
  if (isLoading) return <p className="text-slate-500">Loading…</p>;

  // The latest request failed (data may still hold an older product, so check this first)
  if (isError) {
    return (
      <div role="alert" className="space-y-2 rounded-lg bg-red-50 p-3 text-red-700">
        <p>{error}</p>
        <button onClick={refetch} className="text-sm font-medium underline">Try again</button>
      </div>
    );
  }

  // Keep showing the previous product while the next one loads, dimmed
  return (
    <article className={"rounded-xl border border-slate-200 p-4 " + (isFetching ? "opacity-60" : "")}>
      <h2 className="text-lg font-bold">{data.name}</h2>
      <p className="text-slate-600">{formatPrice(data.price)}</p>
      {isFetching && <p className="text-sm text-slate-500">Updating…</p>}
    </article>
  );`);

export const challenge: Challenge = {
  id: "w15-02",
  title: "Loading, fetching, failing",
  difficulty: 2,
  prompt: `<p>The query hook returns status flags. Use them in <code>ProductCard.jsx</code>:</p>
<ul>
<li><code>isLoading</code> (first request, no data at all yet): show <b>Loading…</b>.</li>
<li><code>isError</code>: show the <code>error</code> in a <code>role="alert"</code> with a <b>Try again</b> button that calls <code>refetch</code>. Check this <b>before</b> showing data, since <code>data</code> may still hold the previous product.</li>
<li>Otherwise show the product's name in an <code>&lt;h2&gt;</code> and its price. When the id changes, keep showing the <b>previous</b> product while the next one loads, with the text <b>Updating…</b> (that is <code>isFetching</code>).</li>
</ul>`,
  hint: [
    "<code>const { data, isLoading, isFetching, isError, error, refetch } = useGetProductQuery(id);</code>",
    "<code>isLoading</code> is only true while there is no data at all. <code>isFetching</code> is true during <i>any</i> request, including after the id changes.",
    "When the id changes, <code>data</code> keeps the last result until the new one arrives. That is what lets you show the previous product with <b>Updating…</b>.",
  ],
  files: {
    "ProductCard.jsx": card(`  const { data } = useGetProductQuery(id);
  // TODO: use isLoading, isFetching, isError, error and refetch
  if (!data) return null;
  return (
    <article className="rounded-xl border border-slate-200 p-4">
      <h2 className="text-lg font-bold">{data.name}</h2>
      <p className="text-slate-600">{formatPrice(data.price)}</p>
    </article>
  );`),
    "App.jsx": app,
    "api.js": api,
    "store.js": apiStore,
  },
  entry: "App.jsx",
  tests: `
test("Loading…, then the product", async () => {
  api.setDelay(200);
  render(<App />);
  expect(screen.getByText("Loading…")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByText("$699.00")).toBeInTheDocument();
});
test("the previous product stays while the next one loads", async () => {
  render(<App />);
  await screen.findByRole("heading", { name: "Nova X1 Smartphone" });
  api.setDelay(300);
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("heading", { name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByText("Updating…")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "Nova X1 Pro" })).toBeInTheDocument();
  expect(screen.queryByText("Updating…")).toBeNull();
});
test("an error shows an alert, and Try again asks again", async () => {
  render(<App />);
  await screen.findByRole("heading", { name: "Nova X1 Smartphone" });
  await user.click(screen.getByRole("button", { name: "A missing product" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Product 99 not found");
  expect(screen.queryByRole("heading")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Try again" }));
  await waitFor(() => expect(api.calls("fetchProduct").filter((c) => c.args[0] === 99)).toHaveLength(2));
  expect(await screen.findByRole("alert")).toHaveTextContent("Product 99 not found");
});`,
  solutions: [
    {
      label: "isLoading, isError, then data",
      files: { "ProductCard.jsx": good },
      note: "Order matters: <code>isLoading</code> first (no data at all), then <code>isError</code> (the newest request failed), then the data, which may be a little out of date while <code>isFetching</code>.",
    },
    {
      label: "currentData",
      files: {
        "ProductCard.jsx": card(`  const { data, currentData, isFetching, isError, error, refetch } = useGetProductQuery(id);

  if (isError) {
    return (
      <div role="alert" className="space-y-2 rounded-lg bg-red-50 p-3 text-red-700">
        <p>{error}</p>
        <button onClick={refetch} className="text-sm font-medium underline">Try again</button>
      </div>
    );
  }
  if (!data) return <p className="text-slate-500">Loading…</p>;

  // currentData is the data for THIS id only (undefined while it loads); data falls back to the last result
  const stale = currentData === undefined;
  return (
    <article className={"rounded-xl border border-slate-200 p-4 " + (stale ? "opacity-60" : "")}>
      <h2 className="text-lg font-bold">{data.name}</h2>
      <p className="text-slate-600">{formatPrice(data.price)}</p>
      {stale && isFetching && <p className="text-sm text-slate-500">Updating…</p>}
    </article>
  );`),
      },
      note: "<code>currentData</code> is the result for the current argument only; <code>data</code> is the last result of any argument. Comparing them tells you whether what is on screen is stale.",
    },
  ],
  traps: [
    {
      label: "showing Loading… on every request",
      files: {
        "ProductCard.jsx": good.replace(
          "if (isLoading) return <p",
          "if (isFetching) return <p",
        ),
      },
    },
    {
      label: "checking data before the error",
      files: {
        "ProductCard.jsx": card(`  const { data, isLoading, isFetching, isError, error, refetch } = useGetProductQuery(id);
  if (isLoading) return <p className="text-slate-500">Loading…</p>;
  if (data) {
    return (
      <article className="rounded-xl border border-slate-200 p-4">
        <h2 className="text-lg font-bold">{data.name}</h2>
        <p className="text-slate-600">{formatPrice(data.price)}</p>
        {isFetching && <p className="text-sm text-slate-500">Updating…</p>}
      </article>
    );
  }
  if (isError) return <p role="alert">{error} <button onClick={refetch}>Try again</button></p>;
  return null;`),
      },
    },
  ],
  explain:
    "<code>isLoading</code> → nothing to show yet; <code>isFetching</code> → a request is running (maybe a background refresh); <code>isSuccess</code> / <code>isError</code> → how the latest request ended. Showing stale data while refreshing, instead of a spinner, is what makes RTK Query apps feel fast.",
};
