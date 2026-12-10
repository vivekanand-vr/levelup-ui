import type { Challenge } from "../../types";
import { apiStore, fromShop, withStore } from "../shared";

const api = `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { fetchOrders } from "shopverse";

${fromShop}

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(),
  endpoints: (build) => ({
    getOrders: build.query({ queryFn: fromShop(fetchOrders) }),
  }),
});

export const { useGetOrdersQuery } = shopApi;
`;

const board = (head: string) => `import { useEffect } from "react";
import { formatPrice } from "shopverse";
import { useGetOrdersQuery } from "./api";

/** The signed-in customer's orders. pollEvery: how often to check for changes, in ms. */
export default function OrderBoard({ pollEvery }) {
${head}

  if (isLoading) return <p className="text-slate-500">Loading orders…</p>;
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">Your orders ({data.length})</h2>
        <button onClick={refetch} className="rounded-lg border border-slate-300 px-3 py-1 text-sm">
          {isFetching ? "Refreshing…" : "Refresh"}
        </button>
      </div>
      <ul className="divide-y divide-slate-200">
        {data.map((o) => (
          <li key={o.id} className="flex justify-between py-2 text-sm">
            <span>#{o.id} · {o.status}</span>
            <span>{formatPrice(o.total)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
`;

const good = board(`  // pollingInterval: refetch on a timer while this component is mounted
  const { data, isLoading, isFetching, refetch } = useGetOrdersQuery(undefined, { pollingInterval: pollEvery });`);

const app = withStore(
  `import { placeOrder } from "shopverse";
import OrderBoard from "./OrderBoard";`,
  `function Page() {
  const [placed, setPlaced] = useState(null);
  // Orders placed here are what a phone or another tab would place: the board does not know about them
  async function buy() {
    const { orderId } = await placeOrder([{ id: 8, qty: 1 }]);
    setPlaced(orderId);
  }
  return (
    <div className="space-y-4 p-6">
      <button onClick={buy} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">
        Buy AirBuds (from another device)
      </button>
      {placed && <p className="text-sm text-slate-500">Order #{placed} placed. Watch the board pick it up.</p>}
      <OrderBoard pollEvery={3000} />
    </div>
  );
}`,
  `      <Page />`,
);

export const challenge: Challenge = {
  id: "w15-07",
  title: "Polling without loops",
  difficulty: 3,
  prompt: `<p>The order board should notice orders placed elsewhere. Someone tried to keep it fresh with an effect that calls <code>refetch()</code>, and created a <b>request loop</b>: every answer re-renders the board, which refetches, which re-renders… Open the console and watch it.</p>
<p>Fix <code>OrderBoard.jsx</code>:</p>
<ul>
<li>Remove the loop, and let RTK Query poll instead: refetch every <code>pollEvery</code> milliseconds (the prop) with the hook's <code>pollingInterval</code> option.</li>
<li>Keep the <b>Refresh</b> button, which refetches right away.</li>
</ul>
<p>Polling must stop when the board unmounts.</p>`,
  hint: [
    "Delete the <code>useEffect</code>: calling <code>refetch</code> after every render is the loop.",
    "<code>useGetOrdersQuery(undefined, { pollingInterval: pollEvery })</code>. The first argument is the endpoint's argument; this one takes none.",
    "Never build the argument fresh on each render (<code>{ since: Date.now() }</code>): a new argument is a new cache entry, so every render starts another request.",
  ],
  files: {
    "OrderBoard.jsx": board(`  const { data, isLoading, isFetching, refetch } = useGetOrdersQuery();

  // Keep the board fresh… (open the console: how many requests is this?)
  useEffect(() => {
    refetch();
  });`),
    "App.jsx": app,
    "api.js": api,
    "store.js": apiStore,
  },
  entry: "App.jsx",
  tests: `
import { Provider } from "react-redux";
import { placeOrder } from "shopverse";
import { makeStore } from "./store";
import OrderBoard from "./OrderBoard";
const board = (pollEvery) => render(<Provider store={makeStore()}><OrderBoard pollEvery={pollEvery} /></Provider>);
const requests = () => api.calls("fetchOrders").length;
test("shows the orders without a request loop", async () => {
  board(5000);
  expect(await screen.findByText("Your orders (2)")).toBeInTheDocument();
  expect(screen.getByText("#1003 · processing")).toBeInTheDocument();
  await sleep(400);
  expect(requests()).toBe(1);
});
test("polling picks up new orders", async () => {
  board(400);
  await screen.findByText("Your orders (2)");
  await placeOrder([{ id: 8, qty: 1 }]);
  expect(await screen.findByText("Your orders (3)", {}, { timeout: 2000 })).toBeInTheDocument();
  expect(requests()).toBeGreaterThanOrEqual(2);
  expect(requests()).toBeLessThanOrEqual(6);
});
test("Refresh asks right away", async () => {
  board(5000);
  await screen.findByText("Your orders (2)");
  await placeOrder([{ id: 8, qty: 1 }]);
  await user.click(screen.getByRole("button", { name: "Refresh" }));
  expect(await screen.findByText("Your orders (3)", {}, { timeout: 300 })).toBeInTheDocument();
  expect(requests()).toBe(2);
});
test("polling stops when the board is gone", async () => {
  const view = board(300);
  await screen.findByText("Your orders (2)");
  view.unmount();
  await sleep(50);
  const before = requests();
  await sleep(800);
  expect(requests()).toBe(before);
});`,
  solutions: [
    {
      label: "pollingInterval",
      files: { "OrderBoard.jsx": good.replace(`import { useEffect } from "react";\n`, "") },
      note: "RTK Query owns the timer: it starts with the first subscriber and stops with the last, and polls once even if several components ask for the same data.",
    },
    {
      label: "poll only while the tab is visible",
      files: {
        "OrderBoard.jsx": board(`  const { data, isLoading, isFetching, refetch } = useGetOrdersQuery(undefined, {
    pollingInterval: pollEvery,
    skipPollingIfUnfocused: true, // no polling while the browser tab is in the background
  });`).replace(`import { useEffect } from "react";\n`, ""),
      },
      note: "<code>skipPollingIfUnfocused</code> pauses polling while the window is not focused. Related options: <code>refetchOnFocus</code> and <code>refetchOnReconnect</code> (these need <code>setupListeners(store.dispatch)</code>).",
    },
  ],
  traps: [
    {
      label: "a new argument on every render",
      files: {
        "OrderBoard.jsx": board(`  const { data, isLoading, isFetching, refetch } = useGetOrdersQuery({ since: Date.now() }, { pollingInterval: pollEvery });`),
      },
    },
    {
      label: "only the Refresh button",
      files: { "OrderBoard.jsx": board(`  const { data, isLoading, isFetching, refetch } = useGetOrdersQuery();`) },
    },
  ],
  explain:
    "Two classic refetch loops: an effect that refetches after every render, and an argument object (or date) created during render, which RTK Query sees as a new query each time. Pass stable arguments, and let <code>pollingInterval</code>, <code>refetch</code> or tags decide when to ask again.",
};
