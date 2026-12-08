import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-10",
  title: "BOSS: Cart with quantities and checkout",
  difficulty: 4,
  prompt: `<p>Time for the real cart. <code>App.jsx</code> is finished; implement <code>cart.jsx</code>.</p>
<p><b>1. <code>cartReducer(items, action)</code></b> (exported), items <code>{ id, name, price, qty }</code>, never mutating:</p>
<ul>
<li><code>"added"</code> (<code>product</code>): add with qty 1, or raise qty by 1.</li>
<li><code>"increased"</code> / <code>"decreased"</code> (<code>id</code>): change qty by 1. Decreasing to <b>0</b> removes the item.</li>
<li><code>"removed"</code> (<code>id</code>) and <code>"cleared"</code>.</li>
</ul>
<p><b>2. <code>CartProvider</code></b> provides <code>{ items, count, subtotal, add, increase, decrease, remove, clear, checkout, status, orderId, error }</code>:</p>
<ul>
<li><code>count</code> is the total quantity and <code>subtotal</code> the sum of <code>price × qty</code>.</li>
<li><code>checkout()</code> calls <code>placeOrder(items.map(i =&gt; ({ id: i.id, qty: i.qty })))</code> from <code>"shopverse"</code>. While it runs, <code>status</code> is <code>"placing"</code>. On success, store <code>orderId</code>, set <code>status</code> to <code>"done"</code> and empty the cart. On failure, set <code>status</code> to <code>"error"</code>, store the error message in <code>error</code>, and keep the cart.</li>
</ul>
<p>The screen then shows <b>Cart (3)</b>, <b>Subtotal: $1,947.00</b>, a disabled <b>Placing order…</b> button while placing, and <b>Order #2001 placed</b> afterwards.</p>`,
  hint: [
    '"decreased": <code>items.map(…qty - 1…).filter((i) =&gt; i.qty &gt; 0)</code>.',
    "Keep <code>status</code>, <code>orderId</code> and <code>error</code> in <code>useState</code> next to the reducer.",
    '<code>async function checkout() { setStatus("placing"); try { const { orderId } = await placeOrder(…); … } catch (e) { … } }</code>',
  ],
  files: {
    "App.jsx": `import { products, formatPrice } from "shopverse";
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
          <span>{p.name} <span className="text-slate-500">{formatPrice(p.price)}</span></span>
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
  const { items, subtotal, increase, decrease, remove, checkout, status, orderId, error } = useCart();

  return (
    <section className="space-y-3">
      {status === "done" && <p role="status" className="rounded-lg bg-green-50 p-3 text-green-700">Order #{orderId} placed</p>}
      {status === "error" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {items.length === 0 ? (
        <p className="text-slate-500">Your cart is empty</p>
      ) : (
        <>
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-2">
                <span className="flex-1">{item.name}</span>
                <button aria-label={"Decrease " + item.name} onClick={() => decrease(item.id)} className="h-7 w-7 rounded border border-slate-300">-</button>
                <span aria-label={"Quantity of " + item.name} className="w-6 text-center">{item.qty}</span>
                <button aria-label={"Increase " + item.name} onClick={() => increase(item.id)} className="h-7 w-7 rounded border border-slate-300">+</button>
                <button aria-label={"Remove " + item.name} onClick={() => remove(item.id)} className="text-sm text-red-600">Remove</button>
              </li>
            ))}
          </ul>
          <p className="font-semibold">Subtotal: {formatPrice(subtotal)}</p>
          <button
            onClick={checkout}
            disabled={status === "placing"}
            className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50"
          >
            {status === "placing" ? "Placing order…" : "Checkout"}
          </button>
        </>
      )}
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
import { placeOrder } from "shopverse";

export function cartReducer(items, action) {
  // TODO: "added", "increased", "decreased" (0 removes), "removed", "cleared"
  return items;
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // TODO: reducer for the items, state for status / orderId / error, and checkout()
  const value = {
    items: [], count: 0, subtotal: 0,
    add() {}, increase() {}, decrease() {}, remove() {}, clear() {},
    checkout() {}, status: "idle", orderId: null, error: null,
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
  tests: `
import { cartReducer } from "./cart";
const freeze = (list) => Object.freeze(list.map((i) => Object.freeze({ ...i })));
const btn = (name) => screen.getByRole("button", { name });
const add = (name) => user.click(btn("Add " + name + " to cart"));
async function fillCart() {
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Pixelite 8");
}
test("cartReducer handles every action without mutating", () => {
  const two = freeze([{ id: 1, name: "A", price: 10, qty: 1 }, { id: 2, name: "B", price: 5, qty: 2 }]);
  expect(cartReducer(two, { type: "increased", id: 1 })[0].qty).toBe(2);
  expect(cartReducer(two, { type: "decreased", id: 2 })[1].qty).toBe(1);
  expect(cartReducer(two, { type: "decreased", id: 1 })).toEqual([{ id: 2, name: "B", price: 5, qty: 2 }]);
  expect(cartReducer(two, { type: "added", product: { id: 2, name: "B", price: 5 } })[1].qty).toBe(3);
  expect(cartReducer(two, { type: "removed", id: 2 })).toHaveLength(1);
  expect(cartReducer(two, { type: "cleared" })).toEqual([]);
  expect(two[0].qty).toBe(1);
});
test("count and subtotal", async () => {
  render(<App />);
  await fillCart();
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(screen.getByText("Subtotal: $1,947.00")).toBeInTheDocument();
});
test("plus and minus change the quantity; 0 removes the line", async () => {
  render(<App />);
  await fillCart();
  await user.click(btn("Increase Pixelite 8"));
  expect(screen.getByLabelText("Quantity of Pixelite 8")).toHaveTextContent("2");
  expect(screen.getByText("Cart (4)")).toBeInTheDocument();
  await user.click(btn("Decrease Pixelite 8"));
  await user.click(btn("Decrease Pixelite 8"));
  expect(screen.queryByLabelText("Quantity of Pixelite 8")).toBeNull();
  expect(screen.getByText("Subtotal: $1,398.00")).toBeInTheDocument();
});
test("checkout places the order and empties the cart", async () => {
  render(<App />);
  await fillCart();
  api.setDelay(300);
  await user.click(btn("Checkout"));
  expect(btn("Placing order…")).toBeDisabled();
  expect(await screen.findByRole("status", {}, { timeout: 3000 })).toHaveTextContent(/Order #[0-9]+ placed/);
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 2 }, { id: 3, qty: 1 }]);
});
test("a failed checkout keeps the cart and shows the error", async () => {
  render(<App />);
  await fillCart();
  api.failNext("Payment declined");
  await user.click(btn("Checkout"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(btn("Checkout")).toBeEnabled();
});`,
  solutions: [
    {
      files: {
        "cart.jsx": `import { createContext, useContext, useReducer, useState } from "react";
import { placeOrder } from "shopverse";

export function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const { id, name, price } = action.product;
      if (items.some((i) => i.id === id)) {
        return items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...items, { id, name, price, qty: 1 }];
    }
    case "increased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decreased":
      return items
        .map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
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
  const [status, setStatus] = useState("idle"); // idle | placing | done | error
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState(null);

  async function checkout() {
    setStatus("placing");
    setError(null);
    try {
      const order = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      setOrderId(order.orderId);
      setStatus("done");
      dispatch({ type: "cleared" });
    } catch (e) {
      setError(e.message);
      setStatus("error");
    }
  }

  const value = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    increase: (id) => dispatch({ type: "increased", id }),
    decrease: (id) => dispatch({ type: "decreased", id }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
    checkout,
    status,
    orderId,
    error,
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
        "cart.tsx": `import { createContext, useContext, useReducer, useState } from "react";
import type { ReactNode } from "react";
import { placeOrder } from "shopverse";

type Product = { id: number; name: string; price: number };
export type CartItem = Product & { qty: number };
type CartAction =
  | { type: "added"; product: Product }
  | { type: "increased"; id: number }
  | { type: "decreased"; id: number }
  | { type: "removed"; id: number }
  | { type: "cleared" };
type Status = "idle" | "placing" | "done" | "error";

export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "added": {
      const { id, name, price } = action.product;
      if (items.some((i) => i.id === id)) {
        return items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...items, { id, name, price, qty: 1 }];
    }
    case "increased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decreased":
      return items
        .map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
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
  subtotal: number;
  add: (product: Product) => void;
  increase: (id: number) => void;
  decrease: (id: number) => void;
  remove: (id: number) => void;
  clear: () => void;
  checkout: () => Promise<void>;
  status: Status;
  orderId: number | null;
  error: string | null;
};

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const [status, setStatus] = useState<Status>("idle");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setStatus("placing");
    setError(null);
    try {
      const order: { orderId: number } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      setOrderId(order.orderId);
      setStatus("done");
      dispatch({ type: "cleared" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
      setStatus("error");
    }
  }

  const value: CartValue = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    increase: (id) => dispatch({ type: "increased", id }),
    decrease: (id) => dispatch({ type: "decreased", id }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
    checkout,
    status,
    orderId,
    error,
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
      note: "The reducer handles the cart; plain state handles the request's progress. <code>status</code> is one value with four options instead of separate <code>isLoading</code> / <code>isDone</code> / <code>isError</code> booleans, so impossible combinations (loading <i>and</i> done) can't happen.",
    },
    {
      label: "checkout state in the reducer too",
      files: {
        "cart.jsx": `import { createContext, useContext, useReducer } from "react";
import { placeOrder } from "shopverse";

function updateItems(items, action) {
  switch (action.type) {
    case "added": {
      const p = action.product;
      return items.some((i) => i.id === p.id)
        ? items.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
        : [...items, { id: p.id, name: p.name, price: p.price, qty: 1 }];
    }
    case "increased":
    case "decreased": {
      const delta = action.type === "increased" ? 1 : -1;
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0);
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

// The exported reducer works on the items array (what the tests call)
export const cartReducer = updateItems;

function storeReducer(state, action) {
  switch (action.type) {
    case "checkoutStarted":
      return { ...state, status: "placing", error: null };
    case "checkoutSucceeded":
      return { items: [], status: "done", orderId: action.orderId, error: null };
    case "checkoutFailed":
      return { ...state, status: "error", error: action.message };
    default:
      return { ...state, items: updateItems(state.items, action) };
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(storeReducer, { items: [], status: "idle", orderId: null, error: null });
  const { items } = state;

  async function checkout() {
    dispatch({ type: "checkoutStarted" });
    try {
      const { orderId } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      dispatch({ type: "checkoutSucceeded", orderId });
    } catch (e) {
      dispatch({ type: "checkoutFailed", message: e.message });
    }
  }

  const value = {
    ...state,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    increase: (id) => dispatch({ type: "increased", id }),
    decrease: (id) => dispatch({ type: "decreased", id }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
    checkout,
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
      note: 'Everything lives in one reducer, so "order succeeded" empties the cart and records the id in a single, atomic update. The async work stays outside the reducer, in <code>checkout</code>: reducers must be pure.',
    },
  ],
  traps: [
    {
      files: {
        "cart.jsx": `import { createContext, useContext, useReducer, useState } from "react";
import { placeOrder } from "shopverse";

export function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const found = items.find((i) => i.id === action.product.id);
      if (found) { found.qty += 1; return [...items]; }
      return [...items, { ...action.product, qty: 1 }];
    }
    case "increased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decreased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i));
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
  const [status, setStatus] = useState("idle");
  const [orderId, setOrderId] = useState(null);
  const value = {
    items, count: items.length, subtotal: 0,
    add: (product) => dispatch({ type: "added", product }),
    increase: (id) => dispatch({ type: "increased", id }),
    decrease: (id) => dispatch({ type: "decreased", id }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
    checkout: async () => { const o = await placeOrder(items); setOrderId(o.orderId); setStatus("done"); },
    status, orderId, error: null,
  };
  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  return useContext(CartContext);
}
`,
      },
    },
  ],
};
