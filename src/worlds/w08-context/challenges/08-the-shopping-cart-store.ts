import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-08",
  title: "The shopping cart store",
  difficulty: 3,
  prompt: `<p>Build the cart as a <b>context + reducer</b> store in <code>cart.jsx</code>. <code>App.jsx</code> is finished and uses <code>useCart()</code>.</p>
<p><b>1. <code>cartReducer(items, action)</code></b> (exported). Items look like <code>{ id, name, price, qty }</code>.</p>
<ul>
<li><code>{ type: "added", product }</code>: add the product with <code>qty: 1</code>, or raise <code>qty</code> by 1 if it's already in the cart.</li>
<li><code>{ type: "removed", id }</code> and <code>{ type: "cleared" }</code>.</li>
</ul>
<p><b>2. <code>CartProvider</code></b> uses the reducer and provides <code>{ items, count, add(product), remove(id), clear() }</code>, where <code>count</code> is the total quantity.</p>
<p>The header shows <b>Cart (3)</b>, the cart lists lines like <b>Nova X1 Smartphone × 2</b>, and an empty cart shows <b>Your cart is empty</b>.</p>`,
  hint: [
    "In the reducer, use <code>items.find</code> to check whether the product is already there, then <code>map</code> (to raise qty) or spread (to add).",
    "In the provider: <code>const [items, dispatch] = useReducer(cartReducer, []);</code>",
    '<code>count: items.reduce((n, i) =&gt; n + i.qty, 0)</code> and <code>add: (product) =&gt; dispatch({ type: "added", product })</code>.',
  ],
  files: {
    "App.jsx": `import { products } from "shopverse";
import { CartProvider, useCart } from "./cart";

function Header() {
  const { count } = useCart();
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <b>ShopVerse</b>
      <span className="rounded-full bg-blue-600 px-3 py-1 text-sm font-medium text-white">Cart ({count})</span>
    </header>
  );
}

function ProductList() {
  const { add } = useCart();
  return (
    <ul className="space-y-2">
      {products.slice(0, 3).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
          {p.name}
          <button
            aria-label={"Add " + p.name + " to cart"}
            onClick={() => add(p)}
            className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white"
          >
            Add to cart
          </button>
        </li>
      ))}
    </ul>
  );
}

function CartPanel() {
  const { items, remove, clear } = useCart();
  if (items.length === 0) return <p className="text-slate-500">Your cart is empty</p>;
  return (
    <section className="space-y-2">
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between">
            <span>{item.name} × {item.qty}</span>
            <button aria-label={"Remove " + item.name} onClick={() => remove(item.id)} className="text-sm text-red-600">
              Remove
            </button>
          </li>
        ))}
      </ul>
      <button onClick={clear} className="text-sm text-slate-500 underline">Clear cart</button>
    </section>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-4 sm:grid-cols-2">
        <ProductList />
        <CartPanel />
      </main>
    </CartProvider>
  );
}
`,
    "cart.jsx": `import { createContext, useContext } from "react";

export function cartReducer(items, action) {
  // items: [{ id, name, price, qty }]
  // TODO: "added" ({ product }), "removed" ({ id }) and "cleared"
  return items;
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // TODO: useReducer(cartReducer, []) and provide { items, count, add, remove, clear }
  const value = { items: [], count: 0, add: () => {}, remove: () => {}, clear: () => {} };
  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
  },
  tests: `
import { cartReducer } from "./cart";
const freeze = (list) => Object.freeze(list.map((i) => Object.freeze({ ...i })));
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
test("cartReducer: added adds with qty 1", () => {
  expect(cartReducer(freeze([]), { type: "added", product: phone })).toEqual([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 }]);
});
test("cartReducer: adding again raises qty without mutating", () => {
  const before = freeze([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 }]);
  const after = cartReducer(before, { type: "added", product: phone });
  expect(after).toEqual([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 2 }]);
  expect(before[0].qty).toBe(1);
});
test("cartReducer: removed and cleared", () => {
  const before = freeze([{ id: 1, name: "A", price: 1, qty: 1 }, { id: 2, name: "B", price: 2, qty: 3 }]);
  expect(cartReducer(before, { type: "removed", id: 1 })).toEqual([{ id: 2, name: "B", price: 2, qty: 3 }]);
  expect(cartReducer(before, { type: "cleared" })).toEqual([]);
});
test("the header count follows the cart", async () => {
  render(<App />);
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Pixelite 8");
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(screen.getByText("Nova X1 Smartphone × 2")).toBeInTheDocument();
  expect(screen.getByText("Pixelite 8 × 1")).toBeInTheDocument();
});
test("remove and clear", async () => {
  render(<App />);
  await add("Nova X1 Smartphone");
  await add("Nova X1 Pro");
  await user.click(screen.getByRole("button", { name: "Remove Nova X1 Smartphone" }));
  expect(screen.getByText("Cart (1)")).toBeInTheDocument();
  expect(screen.queryByText("Nova X1 Smartphone × 1")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Clear cart" }));
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "cart.jsx": `import { createContext, useContext, useReducer } from "react";

export function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const { id, name, price } = action.product;
      const existing = items.find((i) => i.id === id);
      if (existing) {
        return items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...items, { id, name, price, qty: 1 }];
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const value = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
      },
      ts: {
        "cart.tsx": `import { createContext, useContext, useReducer } from "react";
import type { ReactNode } from "react";

type Product = { id: number; name: string; price: number };
export type CartItem = Product & { qty: number };
type CartAction =
  | { type: "added"; product: Product }
  | { type: "removed"; id: number }
  | { type: "cleared" };

export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "added": {
      const { id, name, price } = action.product;
      const existing = items.find((i) => i.id === id);
      if (existing) {
        return items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...items, { id, name, price, qty: 1 }];
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + (action as { type: string }).type);
  }
}

type CartValue = {
  items: CartItem[];
  count: number;
  add: (product: Product) => void;
  remove: (id: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const value: CartValue = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
      },
      note: "<code>count</code> is <b>derived</b> from <code>items</code> on every render instead of being stored separately, so the two can never disagree.",
    },
    {
      label: "memoised value",
      files: {
        "cart.jsx": `import { createContext, useContext, useMemo, useReducer } from "react";

export function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const found = items.some((i) => i.id === action.product.id);
      return found
        ? items.map((i) => (i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i))
        : [...items, { id: action.product.id, name: action.product.name, price: action.product.price, qty: 1 }];
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const value = useMemo(() => ({
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
  }), [items]);

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
      },
      note: "<code>useMemo</code> keeps the same value object until <code>items</code> changes, so consumers don't re-render when the provider re-renders for an unrelated reason. World 10 covers this in depth.",
    },
  ],
};
