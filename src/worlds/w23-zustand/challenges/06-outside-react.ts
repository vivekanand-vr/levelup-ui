import type { Challenge } from "../../types";

const cartStore = `import { create } from "zustand";

export const useCartStore = create((set) => ({
  items: [], // { id, name, price, qty }
  coupon: null,
  addItem: (product) =>
    set((state) => {
      const line = state.items.find((i) => i.id === product.id);
      return {
        items: line
          ? state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
          : [...state.items, { id: product.id, name: product.name, price: product.price, qty: 1 }],
      };
    }),
  setCoupon: (coupon) => set({ coupon }),
}));
`;

const app = `import { useEffect, useState } from "react";
import { products } from "shopverse";
import { useCartStore } from "./cartStore";
import { addProduct, emptyCart, watchCount } from "./tracker";

const mouse = products.find((p) => p.id === 12);

export default function App() {
  const count = useCartStore((state) => state.items.reduce((n, i) => n + i.qty, 0));
  const coupon = useCartStore((state) => state.coupon);
  const [last, setLast] = useState(null);

  // Code outside React tells the page about changes of the count
  useEffect(() => watchCount((n) => setLast(n)), []);

  return (
    <main className="space-y-3 p-4">
      <p>Items: {count}</p>
      <p>Coupon: {coupon ?? "none"}</p>
      <p>Last tracked count: {last ?? "none"}</p>
      <div className="flex gap-2">
        <button onClick={() => addProduct(mouse)} className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white">Add Wireless Mouse</button>
        <button onClick={() => useCartStore.getState().setCoupon("SAVE10")} className="rounded-lg border border-slate-300 px-3 py-1 text-sm">Apply coupon SAVE10</button>
        <button onClick={emptyCart} className="rounded-lg border border-slate-300 px-3 py-1 text-sm">Empty cart</button>
      </div>
    </main>
  );
}
`;

const tracker = (body: string) => `import { useCartStore } from "./cartStore";

const countOf = (state) => state.items.reduce((n, i) => n + i.qty, 0);

${body}
`;

const starterBody = `// Add one unit of the product, using the store's addItem action. Not a hook: this is plain JavaScript.
export function addProduct(product) {
  // TODO
}

// Empty the cart WITHOUT touching the rest of the state (the coupon stays, the actions stay).
export function emptyCart() {
  // TODO
}

// Call onChange(newCount) every time the number of units in the cart changes, and only then.
// Not called for the current count at the start, and not called when only the coupon changes.
// Return a function that stops listening.
export function watchCount(onChange) {
  // TODO
  return () => {};
}`;

const good = `export function addProduct(product) {
  useCartStore.getState().addItem(product);
}

export function emptyCart() {
  useCartStore.setState({ items: [] });
}

export function watchCount(onChange) {
  // subscribe passes the new and the previous state; it returns the unsubscribe function
  return useCartStore.subscribe((state, prev) => {
    const count = countOf(state);
    if (count !== countOf(prev)) onChange(count);
  });
}`;

export const challenge: Challenge = {
  id: "w23-06",
  title: "Outside React",
  difficulty: 3,
  prompt: `<p>A Zustand store is not tied to React. The hook has methods for plain code (event handlers, timers, analytics, tests): <code>getState()</code>, <code>setState(partial)</code>, <code>subscribe(listener)</code>. <code>cartStore.js</code> and <code>App.jsx</code> are finished; write three plain functions in <code>tracker.js</code>:</p>
<ul>
<li><code>addProduct(product)</code> adds one unit with the store's <code>addItem</code> action, read with <code>getState()</code>.</li>
<li><code>emptyCart()</code> sets <code>items</code> to <code>[]</code> with <code>setState</code>. Nothing else may change: <code>coupon</code> and the actions stay, so do <b>not</b> pass <code>true</code> as the second argument.</li>
<li><code>watchCount(onChange)</code> subscribes to the store and calls <code>onChange(count)</code> with the new total quantity <b>each time that number changes</b>, not for other changes (such as the coupon) and not once at the start. It returns the function that unsubscribes.</li>
</ul>
<p><code>subscribe(listener)</code> calls <code>listener(state, previousState)</code> after <b>every</b> change, so compare the two. The page shows <b>Items: n</b>, <b>Coupon: none</b> and <b>Last tracked count: none</b>, which <code>App.jsx</code> updates through <code>watchCount</code>. Tests reset the store with <code>useCartStore.setState(useCartStore.getInitialState(), true)</code>.</p>`,
  hint: [
    "<code>useCartStore.getState().addItem(product)</code> is the same action a component would call with a selector.",
    "<code>setState({ items: [] })</code> merges, like <code>set</code>. With <code>setState(…, true)</code> the whole state is <i>replaced</i> and the actions would be gone.",
    "<code>return useCartStore.subscribe((state, prev) =&gt; { … })</code>: <code>subscribe</code> already returns the unsubscribe function. Compute the count of both states and compare.",
  ],
  files: {
    "tracker.js": tracker(starterBody),
    "cartStore.js": cartStore,
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
import { useCartStore } from "./cartStore";
import { addProduct, emptyCart, watchCount } from "./tracker";
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const mouse = { id: 12, name: "Wireless Mouse", price: 29 };
const reset = () => useCartStore.setState(useCartStore.getInitialState(), true);
const s = () => useCartStore.getState();
test("addProduct adds one unit through the store", () => {
  reset();
  addProduct(phone);
  addProduct(phone);
  addProduct(mouse);
  expect(s().items).toEqual([{ ...phone, qty: 2 }, { ...mouse, qty: 1 }]);
});
test("emptyCart clears the items and keeps everything else", () => {
  reset();
  addProduct(phone);
  s().setCoupon("SAVE10");
  emptyCart();
  expect(s().items).toEqual([]);
  expect(s().coupon).toBe("SAVE10");
  expect(typeof s().addItem).toBe("function");
  addProduct(mouse);
  expect(s().items).toHaveLength(1);
});
test("watchCount reports each change of the count, and only that", () => {
  reset();
  const onChange = fn();
  const stop = watchCount(onChange);
  expect(onChange).toHaveBeenCalledTimes(0);
  addProduct(phone);
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenLastCalledWith(1);
  s().setCoupon("SAVE10");
  expect(onChange).toHaveBeenCalledTimes(1);
  addProduct(phone);
  expect(onChange).toHaveBeenLastCalledWith(2);
  emptyCart();
  expect(onChange).toHaveBeenLastCalledWith(0);
  expect(onChange).toHaveBeenCalledTimes(3);
  stop();
});
test("the returned function unsubscribes", () => {
  reset();
  const onChange = fn();
  const stop = watchCount(onChange);
  expect(typeof stop).toBe("function");
  stop();
  addProduct(phone);
  expect(onChange).toHaveBeenCalledTimes(0);
});
test("the page follows the tracker and the coupon", async () => {
  reset();
  render(<App />);
  expect(screen.getByText("Last tracked count: none")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Add Wireless Mouse" }));
  await user.click(screen.getByRole("button", { name: "Add Wireless Mouse" }));
  expect(screen.getByText("Items: 2")).toBeInTheDocument();
  expect(screen.getByText("Last tracked count: 2")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Apply coupon SAVE10" }));
  expect(screen.getByText("Coupon: SAVE10")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Empty cart" }));
  expect(screen.getByText("Items: 0")).toBeInTheDocument();
  expect(screen.getByText("Last tracked count: 0")).toBeInTheDocument();
  expect(screen.getByText("Coupon: SAVE10")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "getState, setState and subscribe",
      files: { "tracker.js": tracker(good) },
      ts: {
        "tracker.ts": `import { useCartStore } from "./cartStore";
import type { CartState } from "./cartStore";

const countOf = (state: CartState) => state.items.reduce((n, i) => n + i.qty, 0);

export function addProduct(product: { id: number; name: string; price: number }): void {
  useCartStore.getState().addItem(product);
}

export function emptyCart(): void {
  useCartStore.setState({ items: [] });
}

export function watchCount(onChange: (count: number) => void): () => void {
  return useCartStore.subscribe((state, prev) => {
    const count = countOf(state);
    if (count !== countOf(prev)) onChange(count);
  });
}
`,
        "cartStore.ts": `import { create } from "zustand";

export interface CartLine {
  id: number;
  name: string;
  price: number;
  qty: number;
}

export interface CartState {
  items: CartLine[];
  coupon: string | null;
  addItem: (product: { id: number; name: string; price: number }) => void;
  setCoupon: (coupon: string | null) => void;
}

export const useCartStore = create<CartState>()((set) => ({
  items: [],
  coupon: null,
  addItem: (product) =>
    set((state) => {
      const line = state.items.find((i) => i.id === product.id);
      return {
        items: line
          ? state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
          : [...state.items, { id: product.id, name: product.name, price: product.price, qty: 1 }],
      };
    }),
  setCoupon: (coupon) => set({ coupon }),
}));
`,
      },
      note: "The hook returned by <code>create</code> is also the store API. <code>subscribe</code> is the escape hatch for everything that is not a component; the <code>subscribeWithSelector</code> middleware adds <code>subscribe(selector, listener)</code> so you do not have to compare by hand.",
    },
    {
      label: "functional setState",
      files: {
        "tracker.js": tracker(
          good.replace("useCartStore.setState({ items: [] });", "useCartStore.setState((state) => ({ ...state, items: [] }));"),
        ),
      },
      note: "<code>setState</code> also accepts an updater, like <code>set</code>.",
    },
  ],
  traps: [
    {
      label: "replacing the whole state",
      files: {
        "tracker.js": tracker(good.replace("useCartStore.setState({ items: [] });", "useCartStore.setState({ items: [] }, true);")),
      },
    },
    {
      label: "reporting every change",
      files: {
        "tracker.js": tracker(
          good.replace(
            `    const count = countOf(state);
    if (count !== countOf(prev)) onChange(count);`,
            `    onChange(countOf(state));`,
          ),
        ),
      },
    },
    {
      label: "mutating the state instead of setState",
      files: {
        "tracker.js": tracker(
          good.replace("useCartStore.setState({ items: [] });", "useCartStore.getState().items.length = 0;"),
        ),
      },
    },
    {
      label: "no way to unsubscribe",
      files: {
        "tracker.js": tracker(
          good.replace("return useCartStore.subscribe(", "useCartStore.subscribe(").replace(
            "if (count !== countOf(prev)) onChange(count);\n  });",
            "if (count !== countOf(prev)) onChange(count);\n  });\n  return () => {};",
          ),
        ),
      },
    },
  ],
  explain:
    "<code>getState()</code> reads the current state without subscribing, <code>setState()</code> merges a change exactly like <code>set</code> (pass <code>true</code> to replace instead of merge), and <code>subscribe()</code> listens to every change and returns its unsubscribe function. That is how a store can be driven from a timer, a WebSocket message, a test, or another module, with no hook and no Provider.",
};
