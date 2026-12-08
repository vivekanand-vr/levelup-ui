import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 2
export const challenge: Challenge = {
  id: "w13-02",
  title: "BOSS: Persistent shopping cart",
  difficulty: 4,
  prompt: `<p>Build the cart with <b>context + a reducer</b>, saved in <code>localStorage</code>, and a checkout that calls <code>placeOrder</code>.</p>
<p><b>cart.jsx</b> must export:</p>
<ul>
<li><code>cartReducer(state, action)</code>: a <b>pure</b> function (never mutate <code>state</code>). The state is an array of items shaped exactly <code>{ id, name, price, qty }</code>. Actions: <code>{ type: "add", product }</code> (adds with qty 1, or adds 1 if already there), <code>{ type: "increment", id }</code>, <code>{ type: "decrement", id }</code> (an item that reaches 0 is removed), <code>{ type: "remove", id }</code>, <code>{ type: "clear" }</code>.</li>
<li><code>CartProvider</code> and <code>useCart()</code>. The items are saved under the key <b>shopverse-cart</b> as JSON and loaded again on start.</li>
</ul>
<p><b>The page</b> (App.jsx and Cart.jsx):</p>
<ul>
<li>A badge <code>&lt;span aria-label="Cart items"&gt;</code> with the total quantity.</li>
<li>The first 4 products from <code>products</code>, each with a button labelled <b>Add {name} to cart</b> (use <code>aria-label</code>).</li>
<li>A <code>&lt;section aria-label="Cart"&gt;</code> listing each item with buttons labelled <b>Increase {name}</b>, <b>Decrease {name}</b> and <b>Remove {name}</b>, and the text <b>Total: $X</b> using <code>formatPrice</code>. When empty: <b>Your cart is empty.</b></li>
<li>A <b>Checkout</b> button that calls <code>placeOrder(items.map(i =&gt; ({ id: i.id, qty: i.qty })))</code>. While it runs, the button is disabled and reads <b>Placing order...</b>. On success show <b>Order #ID confirmed</b> and empty the cart. On failure show the error message in a <code>role="alert"</code> element and keep the cart.</li>
</ul>`,
  hint: [
    "The reducer is a <code>switch</code> on <code>action.type</code> that always returns a new array: <code>map</code>, <code>filter</code> and spread, never <code>push</code> or <code>item.qty++</code>.",
    "Load once with lazy initialisation: <code>useReducer(cartReducer, undefined, () =&gt; JSON.parse(localStorage.getItem(KEY)) || [])</code>, and save in an effect that depends on the items.",
    "Checkout is an async function in Cart.jsx with its own <code>status</code> state: <code>pending</code>, <code>done</code> or <code>error</code>.",
  ],
  files: {
    "App.jsx": `import { products } from "shopverse";
import { CartProvider, useCart } from "./cart";
import Cart from "./Cart";

function Header() {
  // TODO: show the total quantity in <span aria-label="Cart items">
  return <header className="p-4 font-bold">ShopVerse</header>;
}

function ProductList() {
  // TODO: buttons labelled "Add {name} to cart"
  return (
    <ul aria-label="Products">
      {products.slice(0, 4).map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-4 md:grid-cols-2">
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
`,
    "cart.jsx": `import { createContext, useContext } from "react";

export const STORAGE_KEY = "shopverse-cart";

export function cartReducer(state, action) {
  // TODO: add, increment, decrement, remove, clear
  return state;
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // TODO: useReducer + load from / save to localStorage
  return <CartContext value={{ items: [], dispatch: () => {} }}>{children}</CartContext>;
}

export function useCart() {
  return useContext(CartContext);
}
`,
    "Cart.jsx": `import { useCart } from "./cart";

export default function Cart() {
  const { items } = useCart();
  // TODO: lines with Increase/Decrease/Remove, the total, and Checkout
  return (
    <section aria-label="Cart">
      <h2 className="font-semibold">Your cart</h2>
      <p>Your cart is empty.</p>
    </section>
  );
}
`,
  },
  tests: `
import { cartReducer } from "./cart";
const nova = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const addBtn = (name) => screen.getByRole("button", { name: "Add " + name + " to cart" });
const cart = () => screen.getByRole("region", { name: "Cart" });
test("cartReducer: add, increment, decrement, remove, clear", () => {
  let s = cartReducer([], { type: "add", product: { ...nova, brand: "Nova", stock: 5 } });
  expect(s).toEqual([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 }]);
  s = cartReducer(s, { type: "add", product: nova });
  expect(s[0].qty).toBe(2);
  s = cartReducer(s, { type: "increment", id: 1 });
  expect(s[0].qty).toBe(3);
  s = cartReducer(s, { type: "decrement", id: 1 });
  expect(s[0].qty).toBe(2);
  expect(cartReducer([{ ...nova, qty: 1 }], { type: "decrement", id: 1 })).toEqual([]);
  expect(cartReducer([{ ...nova, qty: 3 }], { type: "remove", id: 1 })).toEqual([]);
  expect(cartReducer([{ ...nova, qty: 3 }], { type: "clear" })).toEqual([]);
});
test("cartReducer never mutates the previous state", () => {
  const before = [{ ...nova, qty: 1 }];
  const snapshot = JSON.stringify(before);
  cartReducer(before, { type: "add", product: nova });
  cartReducer(before, { type: "increment", id: 1 });
  cartReducer(before, { type: "decrement", id: 1 });
  expect(JSON.stringify(before)).toBe(snapshot);
});
test("adding products updates the badge and the total", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(addBtn("Nova X1 Smartphone"));
  await user.click(addBtn("Nova X1 Smartphone"));
  await user.click(addBtn("Nova X1 Pro"));
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("3");
  expect(within(cart()).getByText("Total: $2,397.00")).toBeInTheDocument();
});
test("increase, decrease and remove work; the cart can become empty", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(addBtn("Pixelite 8"));
  await user.click(screen.getByRole("button", { name: "Increase Pixelite 8" }));
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("2");
  await user.click(screen.getByRole("button", { name: "Decrease Pixelite 8" }));
  await user.click(screen.getByRole("button", { name: "Decrease Pixelite 8" }));
  expect(within(cart()).getByText("Your cart is empty.")).toBeInTheDocument();
  await user.click(addBtn("AeroBook 14"));
  await user.click(screen.getByRole("button", { name: "Remove AeroBook 14" }));
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("0");
});
test("the cart is saved to localStorage and restored", async () => {
  localStorage.clear();
  const first = render(<App />);
  await user.click(addBtn("Nova X1 Smartphone"));
  first.unmount();
  const saved = JSON.parse(localStorage.getItem("shopverse-cart"));
  expect(saved).toEqual([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 }]);
  render(<App />);
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("1");
});
test("checkout places the order, shows the order number and empties the cart", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(addBtn("Nova X1 Smartphone"));
  api.setDelay(200);
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  expect(screen.getByRole("button", { name: "Placing order..." })).toBeDisabled();
  expect(await screen.findByText(/Order #\\d+ confirmed/)).toBeInTheDocument();
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 1 }]);
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("0");
});
test("a failed checkout shows the error and keeps the cart", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(addBtn("Nova X1 Smartphone"));
  api.failNext("Payment service unavailable");
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment service unavailable");
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("1");
  expect(screen.getByRole("button", { name: "Checkout" })).toBeEnabled();
});`,
  solutions: [
    {
      label: "reducer + context + effect",
      files: {
        "cart.jsx": `import { createContext, useContext, useEffect, useReducer } from "react";

export const STORAGE_KEY = "shopverse-cart";

export function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const { id, name, price } = action.product;
      if (state.some((i) => i.id === id)) {
        return state.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...state, { id, name, price, qty: 1 }];
    }
    case "increment":
      return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decrement":
      return state
        .map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
    case "remove":
      return state.filter((i) => i.id !== action.id);
    case "clear":
      return [];
    default:
      throw new Error("Unknown cart action: " + action.type);
  }
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);

  return <CartContext value={{ items, dispatch, count, total }}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
`,
        "App.jsx": `import { products, formatPrice } from "shopverse";
import { CartProvider, useCart } from "./cart";
import Cart from "./Cart";

function Header() {
  const { count } = useCart();
  return (
    <header className="flex items-center justify-between border-b px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <span className="text-sm text-slate-600">
        Cart{" "}
        <span aria-label="Cart items" className="ml-1 rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
          {count}
        </span>
      </span>
    </header>
  );
}

function ProductList() {
  const { dispatch } = useCart();
  return (
    <ul aria-label="Products" className="space-y-3">
      {products.slice(0, 4).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="font-medium">{p.name}</p>
            <p className="text-sm text-slate-500">{formatPrice(p.price)}</p>
          </div>
          <button
            aria-label={"Add " + p.name + " to cart"}
            onClick={() => dispatch({ type: "add", product: p })}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Add
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-6 md:grid-cols-2">
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
`,
        "Cart.jsx": `import { useState } from "react";
import { formatPrice, placeOrder } from "shopverse";
import { useCart } from "./cart";

export default function Cart() {
  const { items, dispatch, total } = useCart();
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function checkout() {
    setStatus("pending");
    setMessage("");
    try {
      const res = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      dispatch({ type: "clear" });
      setStatus("done");
      setMessage("Order #" + res.orderId + " confirmed");
    } catch (err) {
      setStatus("error");
      setMessage(err.message);
    }
  }

  return (
    <section aria-label="Cart" className="space-y-4 rounded-xl border p-5">
      <h2 className="text-lg font-semibold">Your cart</h2>
      {status === "done" && <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-green-700">{message}</p>}
      {status === "error" && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-700">{message}</p>}
      {items.length === 0 ? (
        <p className="text-slate-500">Your cart is empty.</p>
      ) : (
        <>
          <ul className="divide-y">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-2 py-2">
                <span className="flex-1">{i.name}</span>
                <button aria-label={"Decrease " + i.name} onClick={() => dispatch({ type: "decrement", id: i.id })} className="h-7 w-7 rounded border">-</button>
                <span className="w-6 text-center">{i.qty}</span>
                <button aria-label={"Increase " + i.name} onClick={() => dispatch({ type: "increment", id: i.id })} className="h-7 w-7 rounded border">+</button>
                <button aria-label={"Remove " + i.name} onClick={() => dispatch({ type: "remove", id: i.id })} className="text-sm text-red-600">Remove</button>
              </li>
            ))}
          </ul>
          <p className="font-semibold">Total: {formatPrice(total)}</p>
          <button
            onClick={checkout}
            disabled={status === "pending"}
            className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50"
          >
            {status === "pending" ? "Placing order..." : "Checkout"}
          </button>
        </>
      )}
    </section>
  );
}
`,
      },
      ts: {
        "cart.tsx": `import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from "react";

export const STORAGE_KEY = "shopverse-cart";

export type CartItem = { id: number; name: string; price: number; qty: number };
type ProductLike = { id: number; name: string; price: number };
export type CartAction =
  | { type: "add"; product: ProductLike }
  | { type: "increment"; id: number }
  | { type: "decrement"; id: number }
  | { type: "remove"; id: number }
  | { type: "clear" };

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "add": {
      const { id, name, price } = action.product;
      if (state.some((i) => i.id === id)) return state.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      return [...state, { id, name, price, qty: 1 }];
    }
    case "increment":
      return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decrement":
      return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0);
    case "remove":
      return state.filter((i) => i.id !== action.id);
    case "clear":
      return [];
  }
}

function loadCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || [];
  } catch {
    return [];
  }
}

type CartValue = { items: CartItem[]; dispatch: Dispatch<CartAction>; count: number; total: number };
const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);
  return <CartContext value={{ items, dispatch, count, total }}>{children}</CartContext>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
`,
        "App.tsx": `import { products, formatPrice } from "shopverse";
import { CartProvider, useCart } from "./cart";
import Cart from "./Cart";

type Product = { id: number; name: string; price: number };

function Header() {
  const { count } = useCart();
  return (
    <header className="flex items-center justify-between border-b px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <span aria-label="Cart items" className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
        {count}
      </span>
    </header>
  );
}

function ProductList() {
  const { dispatch } = useCart();
  return (
    <ul aria-label="Products" className="space-y-3">
      {(products as Product[]).slice(0, 4).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="font-medium">{p.name}</p>
            <p className="text-sm text-slate-500">{formatPrice(p.price)}</p>
          </div>
          <button
            aria-label={"Add " + p.name + " to cart"}
            onClick={() => dispatch({ type: "add", product: p })}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Add
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-6 md:grid-cols-2">
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
`,
        "Cart.tsx": `import { useState } from "react";
import { formatPrice, placeOrder } from "shopverse";
import { useCart } from "./cart";

type Status = "idle" | "pending" | "done" | "error";

export default function Cart() {
  const { items, dispatch, total } = useCart();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");

  async function checkout() {
    setStatus("pending");
    setMessage("");
    try {
      const res: { orderId: number; total: number } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      dispatch({ type: "clear" });
      setStatus("done");
      setMessage("Order #" + res.orderId + " confirmed");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Checkout failed");
    }
  }

  return (
    <section aria-label="Cart" className="space-y-4 rounded-xl border p-5">
      <h2 className="text-lg font-semibold">Your cart</h2>
      {status === "done" && <p role="status">{message}</p>}
      {status === "error" && <p role="alert" className="text-red-700">{message}</p>}
      {items.length === 0 ? (
        <p className="text-slate-500">Your cart is empty.</p>
      ) : (
        <>
          <ul className="divide-y">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-2 py-2">
                <span className="flex-1">{i.name}</span>
                <button aria-label={"Decrease " + i.name} onClick={() => dispatch({ type: "decrement", id: i.id })}>-</button>
                <span>{i.qty}</span>
                <button aria-label={"Increase " + i.name} onClick={() => dispatch({ type: "increment", id: i.id })}>+</button>
                <button aria-label={"Remove " + i.name} onClick={() => dispatch({ type: "remove", id: i.id })}>Remove</button>
              </li>
            ))}
          </ul>
          <p className="font-semibold">Total: {formatPrice(total)}</p>
          <button onClick={checkout} disabled={status === "pending"} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
            {status === "pending" ? "Placing order..." : "Checkout"}
          </button>
        </>
      )}
    </section>
  );
}
`,
      },
      note: 'Count and total are <b>derived</b> from the items during render instead of being stored. The reducer only knows about items, so it stays a tiny pure function that\'s easy to test. The discriminated union in the TypeScript version means a typo like <code>{ type: "ad" }</code> is caught by the type checker.',
    },
    {
      label: "the provider exposes named actions",
      files: {
        "cart.jsx": `import { createContext, useContext, useEffect, useMemo, useReducer } from "react";

export const STORAGE_KEY = "shopverse-cart";

export function cartReducer(state, action) {
  const bump = (by) => state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + by } : i)).filter((i) => i.qty > 0);
  switch (action.type) {
    case "add": {
      const existing = state.find((i) => i.id === action.product.id);
      if (existing) return state.map((i) => (i === existing ? { ...i, qty: i.qty + 1 } : i));
      return [...state, { id: action.product.id, name: action.product.name, price: action.product.price, qty: 1 }];
    }
    case "increment":
      return bump(1);
    case "decrement":
      return bump(-1);
    case "remove":
      return state.filter((i) => i.id !== action.id);
    case "clear":
      return [];
    default:
      return state;
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [], () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  });
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(items)), [items]);

  // Components call cart.add(product) instead of building action objects.
  const actions = useMemo(
    () => ({
      add: (product) => dispatch({ type: "add", product }),
      increment: (id) => dispatch({ type: "increment", id }),
      decrement: (id) => dispatch({ type: "decrement", id }),
      remove: (id) => dispatch({ type: "remove", id }),
      clear: () => dispatch({ type: "clear" }),
    }),
    []
  );
  const value = {
    items,
    ...actions,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.reduce((s, i) => s + i.qty * i.price, 0),
  };
  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
`,
        "App.jsx": `import { products, formatPrice } from "shopverse";
import { CartProvider, useCart } from "./cart";
import Cart from "./Cart";

function Header() {
  const { count } = useCart();
  return (
    <header className="flex justify-between p-4">
      <b>ShopVerse</b>
      <span aria-label="Cart items">{count}</span>
    </header>
  );
}

function ProductList() {
  const cart = useCart();
  return (
    <ul aria-label="Products">
      {products.slice(0, 4).map((p) => (
        <li key={p.id}>
          {p.name} {formatPrice(p.price)}
          <button aria-label={"Add " + p.name + " to cart"} onClick={() => cart.add(p)}>Add</button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-4 md:grid-cols-2">
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
`,
        "Cart.jsx": `import { useState } from "react";
import { formatPrice, placeOrder } from "shopverse";
import { useCart } from "./cart";

export default function Cart() {
  const cart = useCart();
  const [state, setState] = useState({ status: "idle", message: "" });

  async function checkout() {
    setState({ status: "pending", message: "" });
    try {
      const { orderId } = await placeOrder(cart.items.map(({ id, qty }) => ({ id, qty })));
      cart.clear();
      setState({ status: "done", message: "Order #" + orderId + " confirmed" });
    } catch (err) {
      setState({ status: "error", message: err.message });
    }
  }

  return (
    <section aria-label="Cart">
      <h2>Your cart</h2>
      {state.status === "done" && <p role="status">{state.message}</p>}
      {state.status === "error" && <p role="alert">{state.message}</p>}
      {cart.items.length === 0 && <p>Your cart is empty.</p>}
      {cart.items.length > 0 && (
        <>
          <ul>
            {cart.items.map((i) => (
              <li key={i.id}>
                {i.name} x {i.qty}
                <button aria-label={"Increase " + i.name} onClick={() => cart.increment(i.id)}>+</button>
                <button aria-label={"Decrease " + i.name} onClick={() => cart.decrement(i.id)}>-</button>
                <button aria-label={"Remove " + i.name} onClick={() => cart.remove(i.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <p>Total: {formatPrice(cart.total)}</p>
          <button onClick={checkout} disabled={state.status === "pending"}>
            {state.status === "pending" ? "Placing order..." : "Checkout"}
          </button>
        </>
      )}
    </section>
  );
}
`,
      },
      note: "Same reducer underneath, but the context exposes an API (<code>cart.add</code>, <code>cart.remove</code>) instead of <code>dispatch</code>. Components no longer need to know action shapes, which makes refactoring the state easier later.",
    },
  ],
  traps: [
    {
      files: {
        "cart.jsx": `import { createContext, useContext, useReducer } from "react";
export const STORAGE_KEY = "shopverse-cart";
export function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const found = state.find((i) => i.id === action.product.id);
      if (found) { found.qty += 1; return [...state]; }
      return [...state, { id: action.product.id, name: action.product.name, price: action.product.price, qty: 1 }];
    }
    case "increment": return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decrement": return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0);
    case "remove": return state.filter((i) => i.id !== action.id);
    case "clear": return [];
    default: return state;
  }
}
const CartContext = createContext(null);
export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);
  return <CartContext value={{ items, dispatch, count, total }}>{children}</CartContext>;
}
export function useCart() { return useContext(CartContext); }
`,
      },
    },
  ],
};
