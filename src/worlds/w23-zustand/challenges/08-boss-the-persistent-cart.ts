import type { Challenge } from "../../types";

const app = `import { formatPrice } from "shopverse";
import { useCartStore } from "./store";

// Stock levels are part of the product data the cart receives
const catalog = [
  { id: 1, name: "Nova X1 Smartphone", price: 699, stock: 3 },
  { id: 8, name: "AirBuds Wireless", price: 99, stock: 5 },
  { id: 12, name: "Wireless Mouse", price: 29, stock: 2 },
];

function ProductList() {
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  return (
    <ul className="space-y-2">
      {catalog.map((p) => {
        const inCart = items.find((i) => i.id === p.id)?.qty ?? 0;
        return (
          <li key={p.id} className="flex items-center justify-between gap-2">
            <span>{p.name} · {formatPrice(p.price)} · {p.stock} in stock</span>
            <button
              aria-label={"Add " + p.name + " to cart"}
              disabled={inCart >= p.stock}
              onClick={() => addItem(p)}
              className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white disabled:opacity-50"
            >
              Add
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function CartPanel() {
  const items = useCartStore((state) => state.items);
  const count = useCartStore((state) => state.count());
  const total = useCartStore((state) => state.total());
  const status = useCartStore((state) => state.status);
  const orderId = useCartStore((state) => state.orderId);
  const error = useCartStore((state) => state.error);
  const { setQty, removeItem, checkout } = useCartStore.getState();

  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Cart ({count})</h2>
      {status === "placed" && <p role="status" className="rounded-lg bg-green-50 p-3 text-green-700">Order #{orderId} placed</p>}
      {status === "failed" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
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
          <button
            onClick={() => checkout()}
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
    <main className="grid gap-6 p-4 sm:grid-cols-2">
      <ProductList />
      <CartPanel />
    </main>
  );
}
`;

const head = `import { create } from "zustand";
import { persist } from "zustand/middleware";
import { placeOrder } from "shopverse";
`;

const starter = `${head}
// The cart store.
// State:   items [{ id, name, price, stock, qty }], status ("idle" | "placing" | "placed" | "failed"), orderId, error
// Actions: addItem(product), setQty(id, qty), removeItem(id), clear(), checkout()
// Derived: count(), total()
// Saved:   only items, in localStorage under "shopverse-cart"
export const useCartStore = create((set, get) => ({
  items: [],
  status: "idle",
  orderId: null,
  error: null,

  addItem: (product) => {},
  setQty: (id, qty) => {},
  removeItem: (id) => {},
  clear: () => {},
  checkout: async () => {},

  count: () => 0,
  total: () => 0,
}));
`;

const actions = `  addItem: (product) =>
    set((state) => {
      const line = state.items.find((i) => i.id === product.id);
      if (!line) {
        if (product.stock < 1) return {};
        return { items: [...state.items, { id: product.id, name: product.name, price: product.price, stock: product.stock, qty: 1 }] };
      }
      if (line.qty >= line.stock) return {};
      return { items: state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i)) };
    }),
  setQty: (id, qty) =>
    set((state) => ({
      items:
        qty <= 0
          ? state.items.filter((i) => i.id !== id)
          : state.items.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, i.stock) } : i)),
    })),
  removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
  clear: () => set({ items: [] }),`;

const checkoutGood = `  checkout: async () => {
    const { items, status } = get();
    if (items.length === 0 || status === "placing") return;
    set({ status: "placing", error: null, orderId: null });
    try {
      const { orderId } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      set({ items: [], status: "placed", orderId });
    } catch (e) {
      set({ status: "failed", error: e.message });
    }
  },`;

const derived = `  count: () => get().items.reduce((n, i) => n + i.qty, 0),
  total: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),`;

const good = (o: { actions?: string; checkout?: string; persistOpts?: string } = {}) => `${head}
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      status: "idle",
      orderId: null,
      error: null,

${(o.actions ?? actions).replace(/^/gm, "    ")}
${(o.checkout ?? checkoutGood).replace(/^/gm, "    ")}

${derived.replace(/^/gm, "    ")}
    }),
    ${o.persistOpts ?? `{
      name: "shopverse-cart",
      partialize: (state) => ({ items: state.items }),
    }`},
  ),
);
`;

export const challenge: Challenge = {
  id: "w23-08",
  title: "Boss: the persistent cart",
  difficulty: 4,
  prompt: `<p>Put it all together: a ShopVerse cart in Zustand that survives a reload, respects the stock and places the order. <code>App.jsx</code> is finished and talks to <code>useCartStore</code>, exported from <code>store.js</code>. Write the store.</p>
<p><b>State</b>: <code>items</code> (lines <code>{ id, name, price, stock, qty }</code>), <code>status</code> (<code>"idle"</code>, <code>"placing"</code>, <code>"placed"</code>, <code>"failed"</code>), <code>orderId</code> and <code>error</code> (both <code>null</code> at the start).</p>
<p><b>Actions</b></p>
<ul>
<li><code>addItem(product)</code>, a product being <code>{ id, name, price, stock }</code>: adds a line with <code>qty: 1</code>, or one more unit. The quantity never goes above <code>stock</code>, and a product with a stock of 0 is not added.</li>
<li><code>setQty(id, qty)</code>: sets the quantity, limited to the line's <code>stock</code>; 0 or less removes the line.</li>
<li><code>removeItem(id)</code> and <code>clear()</code>.</li>
<li><code>checkout()</code>: does nothing for an empty cart or while an order is being placed. Otherwise <code>status</code> becomes <code>"placing"</code> (and <code>error</code> <code>null</code>), then it calls <code>placeOrder(lines)</code> from <code>"shopverse"</code> with lines <code>{ id, qty }</code>. On success the cart is emptied, <code>status</code> is <code>"placed"</code> and <code>orderId</code> is the id returned. On failure the cart is <b>kept</b>, <code>status</code> is <code>"failed"</code> and <code>error</code> holds the message. It never throws.</li>
</ul>
<p><b>Derived</b>: <code>count()</code> (total quantity) and <code>total()</code> (sum of <code>price * qty</code>), computed from <code>items</code> with <code>get()</code>.</p>
<p><b>Persistence</b>: with <code>persist</code>, save <b>only <code>items</code></b> under the key <code>"shopverse-cart"</code>. A status or an error must not come back after a reload. The tests reset with <code>useCartStore.setState(useCartStore.getInitialState(), true)</code>, clear <code>localStorage</code>, and seed it plus <code>useCartStore.persist.rehydrate()</code> to simulate a reload.</p>
<p>The page shows <b>Cart (n)</b>, <b>Total: $…</b>, <b>Checkout</b> / <b>Placing order…</b>, <b>Order #… placed</b> (<code>role="status"</code>) or the error (<code>role="alert"</code>).</p>`,
  hint: [
    "Start with the pure actions and <code>count()</code> / <code>total()</code> (like in the cart challenge), and add the stock rule with <code>Math.min(qty, line.stock)</code>. <code>persist</code> comes last: wrap the store function and add <code>{ name, partialize }</code>.",
    "For <code>checkout</code>, read the cart with <code>get()</code> before the first <code>set</code>. Guard the start (<code>if (!items.length || status === \"placing\") return</code>), then <code>set({ status: \"placing\", error: null })</code>, <code>try</code> / <code>catch</code>, and only empty the cart in the <code>try</code> branch after the await.",
    "<code>partialize: (state) =&gt; ({ items: state.items })</code> keeps <code>status</code>, <code>orderId</code> and <code>error</code> out of the saved JSON.",
  ],
  files: {
    "store.js": starter,
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
import { useCartStore } from "./store";
const KEY = "shopverse-cart";
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699, stock: 3 };
const mouse = { id: 12, name: "Wireless Mouse", price: 29, stock: 2 };
const soldOut = { id: 3, name: "Pixelite 8", price: 549, stock: 0 };
const s = () => useCartStore.getState();
const saved = () => JSON.parse(localStorage.getItem(KEY));
async function reset(seed) {
  useCartStore.setState(useCartStore.getInitialState(), true);
  localStorage.clear();
  if (seed) {
    localStorage.setItem(KEY, JSON.stringify({ state: seed, version: 0 }));
    await useCartStore.persist.rehydrate();
  }
}
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
async function fill() {
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Wireless Mouse");
}
test("addItem adds lines and units, without mutating", async () => {
  await reset();
  const before = s().items;
  s().addItem(phone);
  s().addItem(phone);
  s().addItem(mouse);
  expect(s().items).toEqual([{ ...phone, qty: 2 }, { ...mouse, qty: 1 }]);
  expect(before).toEqual([]);
  expect(s().count()).toBe(3);
  expect(s().total()).toBe(1427);
});
test("the stock is a limit", async () => {
  await reset();
  for (let i = 0; i < 5; i++) s().addItem(mouse);
  expect(s().items[0].qty).toBe(2);
  s().addItem(soldOut);
  expect(s().items).toHaveLength(1);
  s().setQty(12, 10);
  expect(s().items[0].qty).toBe(2);
  s().addItem(phone);
  s().setQty(1, 3);
  expect(s().items[1].qty).toBe(3);
  s().setQty(1, 99);
  expect(s().items[1].qty).toBe(3);
});
test("setQty removes at 0, removeItem and clear", async () => {
  await reset();
  s().addItem(phone);
  s().addItem(mouse);
  s().setQty(1, 0);
  expect(s().items.map((i) => i.id)).toEqual([12]);
  s().addItem(phone);
  s().removeItem(12);
  expect(s().items.map((i) => i.id)).toEqual([1]);
  s().clear();
  expect(s().items).toEqual([]);
  expect(s().total()).toBe(0);
});
test("the page: cart, totals and the stock limit", async () => {
  await reset();
  render(<App />);
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  await fill();
  expect(screen.getByText("Nova X1 Smartphone × 2")).toBeInTheDocument();
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(screen.getByText("Total: $1,427.00")).toBeInTheDocument();
  await add("Wireless Mouse");
  expect(screen.getByText("Wireless Mouse × 2")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add Wireless Mouse to cart" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Increase Wireless Mouse" }));
  expect(screen.getByText("Wireless Mouse × 2")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Decrease Wireless Mouse" }));
  expect(screen.getByRole("button", { name: "Add Wireless Mouse to cart" })).toBeEnabled();
  await user.click(screen.getByRole("button", { name: "Remove Nova X1 Smartphone" }));
  expect(screen.queryByText(/Nova X1 Smartphone ×/)).toBeNull();
});
test("only the items are saved, under shopverse-cart", async () => {
  await reset();
  render(<App />);
  await fill();
  expect(saved().state).toEqual({ items: [{ ...phone, qty: 2 }, { ...mouse, qty: 1 }] });
  expect(Object.keys(saved().state)).toEqual(["items"]);
});
test("a saved cart is restored, with its totals", async () => {
  await reset({ items: [{ ...phone, qty: 2 }, { ...mouse, qty: 2 }] });
  render(<App />);
  expect(screen.getByText("Cart (4)")).toBeInTheDocument();
  expect(screen.getByText("Total: $1,456.00")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add Wireless Mouse to cart" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Checkout" })).toBeEnabled();
});
test("checkout sends the lines, then the cart is empty and the order shows", async () => {
  await reset();
  render(<App />);
  await fill();
  api.setDelay(300);
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  expect(screen.getByRole("button", { name: "Placing order…" })).toBeDisabled();
  expect(await screen.findByRole("status")).toHaveTextContent(/^Order #\\d+ placed$/);
  expect(api.calls("placeOrder")).toHaveLength(1);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 2 }, { id: 12, qty: 1 }]);
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  expect(s().status).toBe("placed");
  expect(saved().state).toEqual({ items: [] });
});
test("a failed checkout keeps the cart and shows the error", async () => {
  await reset();
  render(<App />);
  await fill();
  api.failNext("Payment declined");
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByText("Nova X1 Smartphone × 2")).toBeInTheDocument();
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(saved().state.items).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Checkout" })).toBeEnabled();
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  expect(await screen.findByRole("status")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(api.calls("placeOrder")).toHaveLength(2);
});
test("checkout ignores an empty cart and a second call while placing", async () => {
  await reset();
  await s().checkout();
  expect(api.calls("placeOrder")).toHaveLength(0);
  expect(s().status).toBe("idle");
  s().addItem(phone);
  api.setDelay(150);
  const first = s().checkout();
  expect(s().status).toBe("placing");
  const second = s().checkout();
  await Promise.all([first, second]);
  expect(api.calls("placeOrder")).toHaveLength(1);
  expect(s().status).toBe("placed");
  expect(typeof s().orderId).toBe("number");
});
test("after a reload the status and the error are gone", async () => {
  await reset();
  s().addItem(mouse);
  api.failNext("Payment declined");
  await s().checkout();
  expect(s().status).toBe("failed");
  expect(Object.keys(saved().state)).toEqual(["items"]);
  const snapshot = localStorage.getItem(KEY);
  useCartStore.setState(useCartStore.getInitialState(), true);
  localStorage.setItem(KEY, snapshot);
  await useCartStore.persist.rehydrate();
  expect(s().items).toEqual([{ ...mouse, qty: 1 }]);
  expect(s().status).toBe("idle");
  expect(s().error).toBeNull();
});`,
  solutions: [
    {
      label: "persist, stock rules and a guarded checkout",
      files: { "store.js": good() },
      ts: {
        "store.ts": `import { create } from "zustand";
import { persist } from "zustand/middleware";
import { placeOrder } from "shopverse";

export interface CartLine {
  id: number;
  name: string;
  price: number;
  stock: number;
  qty: number;
}

interface CartState {
  items: CartLine[];
  status: "idle" | "placing" | "placed" | "failed";
  orderId: number | null;
  error: string | null;
  addItem: (product: Omit<CartLine, "qty">) => void;
  setQty: (id: number, qty: number) => void;
  removeItem: (id: number) => void;
  clear: () => void;
  checkout: () => Promise<void>;
  count: () => number;
  total: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      status: "idle",
      orderId: null,
      error: null,

      addItem: (product) =>
        set((state) => {
          const line = state.items.find((i) => i.id === product.id);
          if (!line) {
            if (product.stock < 1) return {};
            return { items: [...state.items, { ...product, qty: 1 }] };
          }
          if (line.qty >= line.stock) return {};
          return { items: state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i)) };
        }),
      setQty: (id, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.id !== id)
              : state.items.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, i.stock) } : i)),
        })),
      removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
      checkout: async () => {
        const { items, status } = get();
        if (items.length === 0 || status === "placing") return;
        set({ status: "placing", error: null, orderId: null });
        try {
          const { orderId } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
          set({ items: [], status: "placed", orderId });
        } catch (e) {
          set({ status: "failed", error: e instanceof Error ? e.message : String(e) });
        }
      },

      count: () => get().items.reduce((n, i) => n + i.qty, 0),
      total: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
    }),
    {
      name: "shopverse-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
`,
      },
      note: "Four ideas from the world in one store: actions with <code>set</code>, derived values with <code>get</code>, an async action that sets <code>placing</code> before the call and the outcome after it, and <code>persist</code> with <code>partialize</code> so that only the cart (not the request status) is saved. Emptying the cart in the <code>try</code> branch, after the <code>await</code>, is what keeps it on failure.",
    },
    {
      label: "checkout with a guard variable and clamped quantities",
      files: {
        "store.js": good({
          actions: actions.replace(
            "if (line.qty >= line.stock) return {};\n      return { items: state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i)) };",
            "return { items: state.items.map((i) => (i.id === product.id ? { ...i, qty: Math.min(i.qty + 1, i.stock) } : i)) };",
          ),
          checkout: `  checkout: async () => {
    if (get().items.length === 0 || get().status === "placing") return;
    set({ status: "placing", error: null, orderId: null });
    const lines = get().items.map(({ id, qty }) => ({ id, qty }));
    const result = await placeOrder(lines).then(
      (r) => ({ ok: true, orderId: r.orderId }),
      (e) => ({ ok: false, message: e.message }),
    );
    if (result.ok) set({ items: [], status: "placed", orderId: result.orderId });
    else set({ status: "failed", error: result.message });
  },`,
        }),
      },
      note: "The same behaviour with the outcome turned into a value first. Either way, the error is handled inside the action, so callers never need a <code>try</code> / <code>catch</code>.",
    },
  ],
  traps: [
    {
      label: "no stock limit",
      files: {
        "store.js": good({
          actions: actions
            .replace("if (line.qty >= line.stock) return {};\n", "")
            .replace("Math.min(qty, i.stock)", "qty"),
        }),
      },
    },
    {
      label: "the cart is emptied even when the order fails",
      files: {
        "store.js": good({
          checkout: checkoutGood
            .replace("set({ items: [], status: \"placed\", orderId });", "set({ items: [], status: \"placed\", orderId });")
            .replace("set({ status: \"failed\", error: e.message });", "set({ items: [], status: \"failed\", error: e.message });"),
        }),
      },
    },
    {
      label: "no partialize: the status is saved too",
      files: {
        "store.js": good({
          persistOpts: `{
      name: "shopverse-cart",
    }`,
        }),
      },
    },
    {
      label: "no guard against a second checkout",
      files: {
        "store.js": good({
          checkout: checkoutGood.replace(` || status === "placing"`, ""),
        }),
      },
    },
    {
      label: "the cart is emptied before the order is placed",
      files: {
        "store.js": good({
          checkout: `  checkout: async () => {
    const { items, status } = get();
    if (items.length === 0 || status === "placing") return;
    set({ items: [], status: "placing", error: null, orderId: null });
    try {
      const { orderId } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      set({ status: "placed", orderId });
    } catch (e) {
      set({ status: "failed", error: e.message });
    }
  },`,
        }),
      },
    },
  ],
  explain:
    "A store is a good home for this logic because everything a checkout needs (the lines, the status, the persistence) is in one place and the component stays a view. Notice the order of events in <code>checkout</code>: guard, <code>set</code> the pending state, <b>then</b> await, and change the cart only on success.",
};
