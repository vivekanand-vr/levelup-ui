import type { Challenge } from "../../types";

const store = `import { create } from "zustand";

export const useStore = create((set) => ({
  theme: "light",
  items: [], // { id, name, price, qty }
  toggleTheme: () => set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
  addItem: (product) =>
    set((state) => {
      const line = state.items.find((i) => i.id === product.id);
      return {
        items: line
          ? state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
          : [...state.items, { id: product.id, name: product.name, price: product.price, qty: 1 }],
      };
    }),
}));
`;

const app = `import { products, formatPrice } from "shopverse";
import { useStore } from "./store";
import { useItemCount, useCartSummary } from "./hooks";

function CartCount() {
  const count = useItemCount();
  console.log("render CartCount");
  return <p>Items: {count}</p>;
}

function CartSummary() {
  const { count, total } = useCartSummary();
  console.log("render CartSummary");
  return <p className="font-semibold">{count} items · {formatPrice(total)}</p>;
}

function ThemeButton() {
  const theme = useStore((state) => state.theme);
  const toggleTheme = useStore((state) => state.toggleTheme);
  return (
    <button onClick={toggleTheme} className="rounded-lg border border-slate-300 px-3 py-1 text-sm">
      Theme: {theme}
    </button>
  );
}

function AddButtons() {
  const addItem = useStore((state) => state.addItem);
  return products
    .filter((p) => [1, 8, 12].includes(p.id))
    .map((p) => (
      <button
        key={p.id}
        aria-label={"Add " + p.name + " to cart"}
        onClick={() => addItem(p)}
        className="mr-2 rounded-lg bg-blue-600 px-3 py-1 text-sm text-white"
      >
        + {p.name}
      </button>
    ));
}

export default function App() {
  return (
    <main className="space-y-3 p-4">
      <ThemeButton />
      <AddButtons />
      <CartCount />
      <CartSummary />
    </main>
  );
}
`;

const hooks = (body: string) => `import { useStore } from "./store";
${body}`;

const starterBody = `
// TODO: both hooks subscribe to the WHOLE store, so they re-render on every change (try the theme button).
// useItemCount() returns the total quantity of the cart lines.
export function useItemCount() {
  const state = useStore();
  return state.items.reduce((n, i) => n + i.qty, 0);
}

// useCartSummary() returns { count, total }: the quantity and the sum of price * qty.
export function useCartSummary() {
  const state = useStore();
  return {
    count: state.items.reduce((n, i) => n + i.qty, 0),
    total: state.items.reduce((sum, i) => sum + i.price * i.qty, 0),
  };
}
`;

export const challenge: Challenge = {
  id: "w23-02",
  title: "Pick what you need",
  difficulty: 2,
  prompt: `<p>Open the console and click <b>Theme: light</b>: <code>CartCount</code> and <code>CartSummary</code> render again, although the cart did not change. The two hooks in <code>hooks.js</code> call <code>useStore()</code> without a selector, which subscribes to the <b>whole</b> store.</p>
<p>Rewrite them so a component re-renders only when what it shows changes:</p>
<ul>
<li><code>useItemCount()</code> returns the total quantity of the cart lines, a number. A selector is enough.</li>
<li><code>useCartSummary()</code> returns <code>{ count, total }</code> (quantity, and the sum of <code>price * qty</code>). Returning a fresh object from a selector would re-render on every store change, and in Zustand 5 it even loops forever. Wrap the selector with <code>useShallow</code> from <code>"zustand/shallow"</code>, or call <code>useStore</code> once per value.</li>
</ul>
<p>The tests check that the components log <code>render CartCount</code> / <code>render CartSummary</code> no more often after a theme change, and that adding to the cart still updates both. The store itself is finished. The tests reset it with <code>useStore.setState(useStore.getInitialState(), true)</code>.</p>`,
  hint: [
    "A selector is a function of the state: <code>useStore((state) =&gt; state.items.reduce(…))</code>. A number is compared by value, so it only re-renders when the number changes.",
    "<code>useStore((state) =&gt; ({ count: …, total: … }))</code> returns a new object on every call, so the store thinks the value changed every time.",
    "<code>import { useShallow } from \"zustand/shallow\"</code>, then <code>useStore(useShallow((state) =&gt; ({ … })))</code> compares the object's fields instead of the object.",
  ],
  files: {
    "hooks.js": hooks(starterBody),
    "store.js": store,
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
import { useStore } from "./store";
const renders = (name) => logs.filter((l) => l.text === "render " + name).length;
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
const reset = () => useStore.setState(useStore.getInitialState(), true);
test("the hooks show the cart", async () => {
  reset();
  render(<App />);
  expect(screen.getByText("Items: 0")).toBeInTheDocument();
  expect(screen.getByText("0 items · $0.00")).toBeInTheDocument();
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Wireless Mouse");
  expect(screen.getByText("Items: 3")).toBeInTheDocument();
  expect(screen.getByText("3 items · $1,427.00")).toBeInTheDocument();
});
test("the theme button still works", async () => {
  reset();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Theme: light" }));
  expect(screen.getByRole("button", { name: "Theme: dark" })).toBeInTheDocument();
});
test("toggling the theme does not re-render the cart components", async () => {
  reset();
  render(<App />);
  await add("Nova X1 Smartphone");
  const count = renders("CartCount");
  const summary = renders("CartSummary");
  expect(count).toBeGreaterThan(0);
  expect(summary).toBeGreaterThan(0);
  await user.click(screen.getByRole("button", { name: "Theme: light" }));
  await user.click(screen.getByRole("button", { name: "Theme: dark" }));
  expect(renders("CartCount")).toBe(count);
  expect(renders("CartSummary")).toBe(summary);
});
test("a cart change re-renders them", async () => {
  reset();
  render(<App />);
  await add("AirBuds Wireless");
  const count = renders("CartCount");
  const summary = renders("CartSummary");
  await add("AirBuds Wireless");
  expect(renders("CartCount")).toBeGreaterThan(count);
  expect(renders("CartSummary")).toBeGreaterThan(summary);
  expect(screen.getByText("2 items · $198.00")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "a selector and useShallow",
      files: {
        "hooks.js": hooks(`import { useShallow } from "zustand/shallow";

export function useItemCount() {
  return useStore((state) => state.items.reduce((n, i) => n + i.qty, 0));
}

export function useCartSummary() {
  return useStore(
    useShallow((state) => ({
      count: state.items.reduce((n, i) => n + i.qty, 0),
      total: state.items.reduce((sum, i) => sum + i.price * i.qty, 0),
    })),
  );
}
`),
      },
      ts: {
        "hooks.ts": `import { useShallow } from "zustand/shallow";
import { useStore } from "./store";

export function useItemCount(): number {
  return useStore((state) => state.items.reduce((n, i) => n + i.qty, 0));
}

export function useCartSummary(): { count: number; total: number } {
  return useStore(
    useShallow((state) => ({
      count: state.items.reduce((n, i) => n + i.qty, 0),
      total: state.items.reduce((sum, i) => sum + i.price * i.qty, 0),
    })),
  );
}
`,
        "store.ts": `import { create } from "zustand";

export interface CartLine {
  id: number;
  name: string;
  price: number;
  qty: number;
}

interface State {
  theme: "light" | "dark";
  items: CartLine[];
  toggleTheme: () => void;
  addItem: (product: { id: number; name: string; price: number }) => void;
}

export const useStore = create<State>()((set) => ({
  theme: "light",
  items: [],
  toggleTheme: () => set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
  addItem: (product) =>
    set((state) => {
      const line = state.items.find((i) => i.id === product.id);
      return {
        items: line
          ? state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
          : [...state.items, { id: product.id, name: product.name, price: product.price, qty: 1 }],
      };
    }),
}));
`,
      },
      note: "<code>useShallow</code> keeps the previous result when the new one has the same fields with <code>===</code> values, so the component skips the render. The selector still runs on every store change, but running it is cheap; rendering is what costs.",
    },
    {
      label: "one selector per value",
      files: {
        "hooks.js": hooks(`
export function useItemCount() {
  return useStore((state) => state.items.reduce((n, i) => n + i.qty, 0));
}

export function useCartSummary() {
  const count = useStore((state) => state.items.reduce((n, i) => n + i.qty, 0));
  const total = useStore((state) => state.items.reduce((sum, i) => sum + i.price * i.qty, 0));
  return { count, total };
}
`),
      },
      note: "Each call returns a number, and numbers are compared by value. Building the object afterwards, outside the selectors, is fine.",
    },
  ],
  traps: [
    {
      label: "a selector that returns a new object",
      files: {
        "hooks.js": hooks(`
export function useItemCount() {
  return useStore((state) => state.items.reduce((n, i) => n + i.qty, 0));
}

export function useCartSummary() {
  return useStore((state) => ({
    count: state.items.reduce((n, i) => n + i.qty, 0),
    total: state.items.reduce((sum, i) => sum + i.price * i.qty, 0),
  }));
}
`),
      },
    },
    {
      label: "reading with getState (no subscription)",
      files: {
        "hooks.js": hooks(`
export function useItemCount() {
  return useStore.getState().items.reduce((n, i) => n + i.qty, 0);
}

export function useCartSummary() {
  const { items } = useStore.getState();
  return {
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
  };
}
`),
      },
    },
  ],
  explain:
    "A hook <code>useStore(selector)</code> runs the selector after every store change and re-renders only if the result is different (<code>Object.is</code>). Selecting one field, or a number, is the cheapest. For several values, use <code>useShallow</code> or several calls. <code>useStore.getState()</code> reads the current state but does not subscribe: it is for event handlers and code outside React, not for rendering.",
};
