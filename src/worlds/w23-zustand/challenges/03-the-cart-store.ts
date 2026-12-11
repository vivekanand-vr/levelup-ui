import type { Challenge } from "../../types";

const app = `import { products, formatPrice } from "shopverse";
import { useCartStore } from "./store";

function ProductList() {
  const addItem = useCartStore((state) => state.addItem);
  return (
    <ul className="space-y-2">
      {products
        .filter((p) => [1, 8, 12].includes(p.id))
        .map((p) => (
          <li key={p.id} className="flex items-center justify-between">
            <span>{p.name} · {formatPrice(p.price)}</span>
            <button
              aria-label={"Add " + p.name + " to cart"}
              onClick={() => addItem(p)}
              className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white"
            >
              Add
            </button>
          </li>
        ))}
    </ul>
  );
}

function CartPanel() {
  const items = useCartStore((state) => state.items);
  const count = useCartStore((state) => state.count());
  const total = useCartStore((state) => state.total());
  const { removeItem, setQty, clear } = useCartStore.getState();

  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Cart ({count})</h2>
      {items.length === 0 ? (
        <p className="text-slate-500">Your cart is empty</p>
      ) : (
        <>
          <ul className="space-y-1">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-2">
                <span>{i.name} × {i.qty}</span>
                <button aria-label={"Decrease " + i.name} onClick={() => setQty(i.id, i.qty - 1)}>−</button>
                <button aria-label={"Increase " + i.name} onClick={() => setQty(i.id, i.qty + 1)}>+</button>
                <button aria-label={"Remove " + i.name} onClick={() => removeItem(i.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <p className="font-semibold">Total: {formatPrice(total)}</p>
          <button onClick={clear} className="text-sm text-slate-500 underline">Clear cart</button>
        </>
      )}
    </section>
  );
}

export default function App() {
  return (
    <main className="grid gap-6 p-4 sm:grid-cols-2">
      <ProductList />
      <CartPanel />
    </main>
  );
}
`;

const store = (body: string) => `import { create } from "zustand";

// A cart line is { id, name, price, qty }
export const useCartStore = create((set, get) => ({
  items: [],
${body}
}));
`;

const starterBody = `  // TODO: the actions below, written with set and get
  addItem: (product) => {}, // a product is { id, name, price }: add a line with qty 1, or qty + 1 if it is already there
  removeItem: (id) => {},
  setQty: (id, qty) => {}, // a qty of 0 or less removes the line
  clear: () => {},

  // Derived data: computed from items when asked, never stored
  count: () => 0, // the sum of the quantities
  total: () => 0, // the sum of price * qty`;

const goodBody = `  addItem: (product) =>
    set((state) => {
      const line = state.items.find((i) => i.id === product.id);
      if (line) return { items: state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i)) };
      return { items: [...state.items, { id: product.id, name: product.name, price: product.price, qty: 1 }] };
    }),
  removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
  setQty: (id, qty) =>
    set((state) => ({
      items: qty <= 0 ? state.items.filter((i) => i.id !== id) : state.items.map((i) => (i.id === id ? { ...i, qty } : i)),
    })),
  clear: () => set({ items: [] }),

  count: () => get().items.reduce((n, i) => n + i.qty, 0),
  total: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),`;

export const challenge: Challenge = {
  id: "w23-03",
  title: "The cart store",
  difficulty: 2,
  prompt: `<p>Build the ShopVerse cart as a Zustand store. <code>App.jsx</code> is finished and uses the hook <code>useCartStore</code> exported from <code>store.js</code>; you write the store's actions. The state is <code>items</code>, an array of lines <code>{ id, name, price, qty }</code>.</p>
<ul>
<li><code>addItem(product)</code> with <code>{ id, name, price }</code> adds a line with <code>qty: 1</code>, or adds 1 to the quantity if that product is already in the cart.</li>
<li><code>removeItem(id)</code> removes the line.</li>
<li><code>setQty(id, qty)</code> sets the quantity; a quantity of 0 or less removes the line.</li>
<li><code>clear()</code> empties the cart.</li>
<li><code>count()</code> returns the total quantity and <code>total()</code> the total price. They are <b>functions that read <code>get().items</code></b>, so the numbers can never be out of date. Do not store them as separate fields.</li>
</ul>
<p>The page shows <b>Cart (n)</b>, lines like <b>Nova X1 Smartphone × 2</b> with <b>Increase …</b>, <b>Decrease …</b> and <b>Remove …</b> buttons, <b>Total: $…</b> and <b>Clear cart</b>, or <b>Your cart is empty</b>. The tests start each case with <code>useCartStore.setState(useCartStore.getInitialState(), true)</code>.</p>`,
  hint: [
    "Inside an action, <code>set((state) =&gt; ({ items: … }))</code> builds the next items from the current ones. Use <code>map</code>, <code>filter</code> and spread; never <code>push</code> into <code>state.items</code>.",
    "To add: find the line; if found, <code>map</code> over the items and replace that one with <code>{ ...i, qty: i.qty + 1 }</code>, otherwise <code>[...state.items, { …, qty: 1 }]</code>.",
    "<code>count: () =&gt; get().items.reduce((n, i) =&gt; n + i.qty, 0)</code>. Components call it inside a selector: <code>useCartStore((state) =&gt; state.count())</code>.",
  ],
  files: {
    "store.js": store(starterBody),
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
import { useCartStore } from "./store";
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const mouse = { id: 12, name: "Wireless Mouse", price: 29 };
const reset = () => useCartStore.setState(useCartStore.getInitialState(), true);
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
const s = () => useCartStore.getState();
test("adding products builds the cart", async () => {
  reset();
  render(<App />);
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Wireless Mouse");
  expect(screen.getByText("Nova X1 Smartphone × 2")).toBeInTheDocument();
  expect(screen.getByText("Wireless Mouse × 1")).toBeInTheDocument();
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(screen.getByText("Total: $1,427.00")).toBeInTheDocument();
});
test("increase, decrease and remove", async () => {
  reset();
  render(<App />);
  await add("Nova X1 Smartphone");
  await user.click(screen.getByRole("button", { name: "Increase Nova X1 Smartphone" }));
  await user.click(screen.getByRole("button", { name: "Increase Nova X1 Smartphone" }));
  expect(screen.getByText("Nova X1 Smartphone × 3")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Decrease Nova X1 Smartphone" }));
  expect(screen.getByText("Nova X1 Smartphone × 2")).toBeInTheDocument();
  await add("Wireless Mouse");
  await user.click(screen.getByRole("button", { name: "Remove Nova X1 Smartphone" }));
  expect(screen.queryByText(/Nova X1 Smartphone ×/)).toBeNull();
  expect(screen.getByText("Cart (1)")).toBeInTheDocument();
});
test("decreasing the last unit removes the line, and Clear cart empties the cart", async () => {
  reset();
  render(<App />);
  await add("Wireless Mouse");
  await user.click(screen.getByRole("button", { name: "Decrease Wireless Mouse" }));
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  await add("Wireless Mouse");
  await add("Nova X1 Smartphone");
  await user.click(screen.getByRole("button", { name: "Clear cart" }));
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
});
test("the actions work without React and never mutate the previous state", () => {
  reset();
  const empty = s().items;
  s().addItem(phone);
  const one = s().items;
  expect(one).not.toBe(empty);
  expect(empty).toEqual([]);
  s().addItem(phone);
  expect(one[0].qty).toBe(1);
  expect(s().items).toEqual([{ ...phone, qty: 2 }]);
  s().addItem(mouse);
  s().setQty(12, 5);
  expect(s().items.map((i) => i.qty)).toEqual([2, 5]);
  s().setQty(12, 0);
  expect(s().items.map((i) => i.id)).toEqual([1]);
});
test("count() and total() are derived from the items", () => {
  reset();
  expect(s().count()).toBe(0);
  expect(s().total()).toBe(0);
  s().addItem(phone);
  s().addItem(phone);
  s().addItem(mouse);
  expect(s().count()).toBe(3);
  expect(s().total()).toBe(1427);
  s().removeItem(1);
  expect(s().count()).toBe(1);
  expect(s().total()).toBe(29);
  s().clear();
  expect(s().total()).toBe(0);
  expect(Object.keys(s()).filter((k) => typeof s()[k] !== "function")).toEqual(["items"]);
});`,
  solutions: [
    {
      label: "set for changes, get for derived data",
      files: { "store.js": store(goodBody) },
      ts: {
        "store.ts": `import { create } from "zustand";

export interface CartLine {
  id: number;
  name: string;
  price: number;
  qty: number;
}

interface CartState {
  items: CartLine[];
  addItem: (product: { id: number; name: string; price: number }) => void;
  removeItem: (id: number) => void;
  setQty: (id: number, qty: number) => void;
  clear: () => void;
  count: () => number;
  total: () => number;
}

export const useCartStore = create<CartState>()((set, get) => ({
  items: [],
${goodBody}
}));
`,
      },
      note: "<code>set</code> takes the current state and returns the part to change; <code>get</code> reads the state at any time, which suits derived values. Because <code>count()</code> and <code>total()</code> read <code>items</code> every time they run, they cannot get out of sync with it.",
    },
  ],
  traps: [
    {
      label: "mutating the items array",
      files: {
        "store.js": store(
          goodBody.replace(
            /addItem: \(product\) =>[\s\S]*?\n  removeItem/,
            `addItem: (product) =>
    set((state) => {
      const line = state.items.find((i) => i.id === product.id);
      if (line) line.qty += 1;
      else state.items.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
      return { items: state.items };
    }),
  removeItem`,
          ),
        ),
      },
    },
    {
      label: "a quantity of 0 keeps the line",
      files: {
        "store.js": store(
          goodBody.replace(
            /setQty: \(id, qty\) =>[\s\S]*?\n  clear/,
            `setQty: (id, qty) =>
    set((state) => ({ items: state.items.map((i) => (i.id === id ? { ...i, qty: Math.max(qty, 0) } : i)) })),
  clear`,
          ),
        ),
      },
    },
    {
      label: "count() counts lines, not units",
      files: {
        "store.js": store(goodBody.replace("get().items.reduce((n, i) => n + i.qty, 0)", "get().items.length")),
      },
    },
  ],
  explain:
    "Keep the smallest state you can (<code>items</code>) and compute the rest. A <code>total</code> field that actions must remember to update is a bug waiting to happen; a function that reads <code>get().items</code> is always right. Each action returns a <b>new</b> array: the same array with a pushed line would be <code>Object.is</code>-equal to the old one, and no component would re-render.",
};
