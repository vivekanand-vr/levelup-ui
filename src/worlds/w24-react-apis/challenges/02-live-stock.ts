import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w24-02",
  title: "Live stock from outside React",
  difficulty: 2,
  prompt: `<p>The warehouse team wrote <code>stock.js</code>, a small store with no React in it: <code>stockStore.subscribe(callback)</code> (returns an unsubscribe function), <code>stockStore.getSnapshot()</code> (an object of product id → pieces) and <code>stockStore.sell(id)</code>.</p>
<p>Write <code>useStock(id)</code> in <code>useStock.js</code>. It returns how many pieces of the product are left, re-renders its component when that changes, and unsubscribes when the component goes away. Use <code>useSyncExternalStore</code>.</p>`,
  hint: [
    "<code>useSyncExternalStore(subscribe, getSnapshot)</code>: the first argument is the store's own <code>subscribe</code>, the second is a function that returns the value you want.",
    "Return just the number from the second argument, <code>() =&gt; stockStore.getSnapshot()[id]</code>. Then only a change of <i>that</i> product re-renders the component.",
  ],
  files: {
    "useStock.js": `import { stockStore } from "./stock";

export function useStock(id) {
  // TODO: this reads the store once and never hears about changes
  return stockStore.getSnapshot()[id];
}
`,
    "stock.js": `// A store that knows nothing about React
const initial = { 1: 3, 7: 5 };
let stock = initial;
const listeners = new Set();
const update = (next) => {
  stock = next;
  listeners.forEach((listener) => listener());
};

export const stockStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => stock,
  sell: (id) => update({ ...stock, [id]: Math.max(0, stock[id] - 1) }),
  reset: () => update(initial),
  listenerCount: () => listeners.size,
};
`,
    "App.jsx": `import { stockStore } from "./stock";
import { useStock } from "./useStock";

export function StockBadge({ id, name }) {
  const left = useStock(id);
  return (
    <p>
      {name}: <b>{left === 0 ? "sold out" : left + " left"}</b>
    </p>
  );
}

export default function App() {
  return (
    <div className="space-y-2 p-4">
      <StockBadge id={1} name="Nova X1" />
      <StockBadge id={7} name="BassPro" />
      <button onClick={() => stockStore.sell(1)} className="rounded bg-blue-600 px-3 py-1 text-white">
        Sell a Nova X1
      </button>
    </div>
  );
}
`,
  },
  entry: "App.jsx",
  tests: `
import { stockStore } from "./stock";
import { useStock } from "./useStock";
import { StockBadge } from "./App";
test("shows the stock and follows the store", async () => {
  stockStore.reset();
  render(<App />);
  expect(screen.getByText("3 left")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Sell a Nova X1" }));
  expect(screen.getByText("2 left")).toBeInTheDocument();
  act(() => { stockStore.sell(1); stockStore.sell(1); });
  expect(screen.getByText("sold out")).toBeInTheDocument();
  expect(screen.getByText("5 left")).toBeInTheDocument();
});
test("unsubscribes when the component goes away", () => {
  stockStore.reset();
  const before = stockStore.listenerCount();
  const { unmount } = render(<StockBadge id={7} name="BassPro" />);
  expect(stockStore.listenerCount()).toBeGreaterThan(before);
  unmount();
  expect(stockStore.listenerCount()).toBe(before);
});
test("another product's sale does not re-render the component", () => {
  stockStore.reset();
  let renders = 0;
  function Probe() { useStock(7); renders++; return null; }
  render(<Probe />);
  const first = renders;
  act(() => stockStore.sell(1));
  expect(renders).toBe(first);
});`,
  solutions: [
    {
      label: "select the number",
      files: {
        "useStock.js": `import { useSyncExternalStore } from "react";
import { stockStore } from "./stock";

export const useStock = (id) => useSyncExternalStore(stockStore.subscribe, () => stockStore.getSnapshot()[id]);
`,
      },
      note: "React compares the result of <code>getSnapshot</code> with <code>Object.is</code>. A number that did not change means no render, which is exactly how selectors in Redux and Zustand work.",
    },
    {
      label: "by hand, to see what the hook saves you",
      files: {
        "useStock.js": `import { useEffect, useState } from "react";
import { stockStore } from "./stock";

export function useStock(id) {
  const [left, setLeft] = useState(() => stockStore.getSnapshot()[id]);
  useEffect(() => {
    const read = () => setLeft(stockStore.getSnapshot()[id]);
    read(); // it may have changed between rendering and subscribing
    return stockStore.subscribe(read);
  }, [id]);
  return left;
}
`,
      },
      note: "It passes, but it needs the extra <code>read()</code>, renders the old product once when <code>id</code> changes, and can show two different values on one screen during a transition.",
    },
  ],
  traps: [
    {
      label: "subscribing without cleaning up",
      files: {
        "useStock.js": `import { useEffect, useState } from "react";
import { stockStore } from "./stock";

export function useStock(id) {
  const [left, setLeft] = useState(() => stockStore.getSnapshot()[id]);
  useEffect(() => {
    stockStore.subscribe(() => setLeft(stockStore.getSnapshot()[id]));
  }, [id]);
  return left;
}
`,
      },
    },
    {
      label: "re-rendering for every product",
      files: {
        "useStock.js": `import { useSyncExternalStore } from "react";
import { stockStore } from "./stock";

export const useStock = (id) => useSyncExternalStore(stockStore.subscribe, stockStore.getSnapshot)[id];
`,
      },
    },
  ],
};
