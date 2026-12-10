import type { Challenge } from "../../types";

/** The shop UI, written against `hooks` (the starter's Context hook, or Redux in the solutions). */
const shop = (imports: string, header: string, list: string, panel: string, app: string) => `import { formatPrice, products } from "shopverse";
${imports}

function Header() {
${header}
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <b>ShopVerse</b>
      <span className="rounded-full bg-blue-600 px-3 py-1 text-sm font-medium text-white">Cart ({count})</span>
    </header>
  );
}

function ProductList() {
${list}
  return (
    <ul className="space-y-2">
      {products.slice(0, 3).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
          <span>{p.name} <span className="text-slate-500">{formatPrice(p.price)}</span></span>
          <button aria-label={"Add " + p.name + " to cart"} onClick={() => add(p)} className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white">
            Add to cart
          </button>
        </li>
      ))}
    </ul>
  );
}

function CartPanel() {
${panel}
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

/** The page without a store; App (below) gives it one. */
export function Shop() {
  return (
    <>
      <Header />
      <main className="grid gap-6 p-4 sm:grid-cols-2">
        <ProductList />
        <CartPanel />
      </main>
    </>
  );
}

${app}
`;

const contextApp = shop(
  `import { CartProvider, useCart } from "./cart";`,
  `  const { count } = useCart();`,
  `  const { add } = useCart();`,
  `  const { items, subtotal, increase, decrease, remove, checkout, status, orderId, error } = useCart();`,
  `export default function App() {
  return (
    <CartProvider>
      <Shop />
    </CartProvider>
  );
}`,
);

const reduxApp = shop(
  `import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { makeStore } from "./store";
import { checkout, decreased, increased, itemAdded, itemRemoved, selectCartCount, selectSubtotal } from "./cartSlice";`,
  `  const count = useSelector(selectCartCount);`,
  `  const dispatch = useDispatch();
  const add = (product) => dispatch(itemAdded(product));`,
  `  const dispatch = useDispatch();
  const { items, status, orderId, error } = useSelector((state) => state.cart);
  const subtotal = useSelector(selectSubtotal);
  const increase = (id) => dispatch(increased(id));
  const decrease = (id) => dispatch(decreased(id));
  const remove = (id) => dispatch(itemRemoved(id));
  const placeOrder = () => dispatch(checkout());`,
  `export default function App() {
  const [store] = useState(() => makeStore());
  return (
    <Provider store={store}>
      <Shop />
    </Provider>
  );
}`,
).replace("onClick={checkout}", "onClick={placeOrder}");

const contextCart = `// The World 8 cart: context + useReducer. Replace it with the Redux store.
import { createContext, useContext, useReducer, useState } from "react";
import { placeOrder } from "shopverse";

function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const { id, name, price } = action.product;
      if (items.some((i) => i.id === id)) return items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      return [...items, { id, name, price, qty: 1 }];
    }
    case "increased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decreased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0);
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
`;

const reduxCart = (pending: string) => `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { placeOrder } from "shopverse";

export const checkout = createAsyncThunk("cart/checkout", async (_, { getState }) => {
  const lines = getState().cart.items.map((i) => ({ id: i.id, qty: i.qty }));
  const { orderId } = await placeOrder(lines);
  return orderId;
});

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [], status: "idle", orderId: null, error: null },
  reducers: {
    itemAdded(state, action) {
      const { id, name, price } = action.payload;
      const line = state.items.find((i) => i.id === id);
      if (line) line.qty += 1;
      else state.items.push({ id, name, price, qty: 1 });
    },
    increased(state, action) {
      const line = state.items.find((i) => i.id === action.payload);
      if (line) line.qty += 1;
    },
    decreased(state, action) {
      const line = state.items.find((i) => i.id === action.payload);
      if (line) line.qty -= 1;
      state.items = state.items.filter((i) => i.qty > 0);
    },
    itemRemoved(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkout.pending, (state) => {
${pending}
      })
      .addCase(checkout.fulfilled, (state, action) => {
        state.status = "done";
        state.orderId = action.payload;
        state.items = [];
      })
      .addCase(checkout.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message;
      });
  },
});

export const { itemAdded, increased, decreased, itemRemoved } = cartSlice.actions;
export default cartSlice.reducer;

export const selectCartCount = (state) => state.cart.items.reduce((n, i) => n + i.qty, 0);
export const selectSubtotal = (state) => state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
`;

const goodPending = `        state.status = "placing";
        state.error = null;`;

const reduxStore = `import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";

export function makeStore(preloadedState) {
  return configureStore({ reducer: { cart: cartReducer }, preloadedState });
}
`;

export const challenge: Challenge = {
  id: "w14-10",
  title: "BOSS: From Context to Redux",
  difficulty: 4,
  prompt: `<p>This is the World 8 boss cart, built with context and <code>useReducer</code> (<code>cart.jsx</code>). It works. Move it to Redux Toolkit <b>without changing what the user sees</b>.</p>
<ol>
<li><code>store.js</code>: <code>makeStore(preloadedState)</code> returns a new store with the cart reducer under <code>cart</code>, started from <code>preloadedState</code> when one is given.</li>
<li><code>cartSlice.js</code>: the slice state is <code>{ items, status, orderId, error }</code>, items <code>{ id, name, price, qty }</code>. Adding, <b>+</b>, <b>−</b> (0 removes the line) and <b>Remove</b> work as before. A <code>checkout</code> thunk calls <code>placeOrder</code> with <code>{ id, qty }</code> lines; <code>status</code> is <code>"placing"</code>, then <code>"done"</code> (store the <code>orderId</code>, empty the cart) or <code>"error"</code> (store the message, keep the cart).</li>
<li><code>App.jsx</code>: <code>Shop</code> (exported) reads and changes the cart with <code>useSelector</code> / <code>useDispatch</code>, and the default <code>App</code> gives it its own store with <code>&lt;Provider&gt;</code>. Then delete <code>cart.jsx</code>, or leave it unused.</li>
</ol>
<p>Same screen as before: <b>Cart (3)</b>, <b>Subtotal: $1,947.00</b>, <b>Placing order…</b> and <b>Order #2001 placed</b>.</p>`,
  hint: [
    "Start with the slice: each <code>case</code> of the old reducer becomes a case reducer, and Immer lets you write them with <code>find</code> and <code>qty += 1</code>.",
    "Checkout is async, so it becomes a <code>createAsyncThunk</code> that reads the lines with <code>getState()</code>; its pending / fulfilled / rejected cases set <code>status</code>.",
    "In <code>App.jsx</code>, swap each <code>useCart()</code> for <code>useSelector</code> / <code>useDispatch</code>. The JSX can stay as it is if you define small functions like <code>const add = (p) =&gt; dispatch(itemAdded(p))</code>.",
  ],
  files: {
    "App.jsx": contextApp,
    "cart.jsx": contextCart,
    "cartSlice.js": `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { placeOrder } from "shopverse";

// TODO: the cart slice and the checkout thunk
`,
    "store.js": `import { configureStore } from "@reduxjs/toolkit";

export function makeStore(preloadedState) {
  // TODO: configureStore with the cart reducer under "cart", started from preloadedState
}
`,
  },
  entry: "App.jsx",
  tests: `
import { Provider } from "react-redux";
import { makeStore } from "./store";
import { Shop } from "./App";
const btn = (name) => screen.getByRole("button", { name });
const add = (name) => user.click(btn("Add " + name + " to cart"));
async function fill() {
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Pixelite 8");
}
test("the screen drives the Redux store", async () => {
  const store = makeStore();
  render(<Provider store={store}><Shop /></Provider>);
  await fill();
  expect(store.getState().cart.items).toEqual([
    { id: 1, name: "Nova X1 Smartphone", price: 699, qty: 2 },
    { id: 3, name: "Pixelite 8", price: 549, qty: 1 },
  ]);
});
test("the screen shows the store's state", () => {
  const store = makeStore({
    cart: { items: [{ id: 2, name: "Nova X1 Pro", price: 999, qty: 2 }], status: "idle", orderId: null, error: null },
  });
  render(<Provider store={store}><Shop /></Provider>);
  expect(screen.getByText("Cart (2)")).toBeInTheDocument();
  expect(screen.getByText("Subtotal: $1,998.00")).toBeInTheDocument();
});
test("count, subtotal, plus and minus", async () => {
  render(<App />);
  await fill();
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(screen.getByText("Subtotal: $1,947.00")).toBeInTheDocument();
  await user.click(btn("Increase Pixelite 8"));
  expect(screen.getByLabelText("Quantity of Pixelite 8")).toHaveTextContent("2");
  await user.click(btn("Decrease Pixelite 8"));
  await user.click(btn("Decrease Pixelite 8"));
  expect(screen.queryByLabelText("Quantity of Pixelite 8")).toBeNull();
  await user.click(btn("Remove Nova X1 Smartphone"));
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
});
test("checkout places the order and empties the cart", async () => {
  render(<App />);
  await fill();
  api.setDelay(300);
  await user.click(btn("Checkout"));
  expect(btn("Placing order…")).toBeDisabled();
  expect(await screen.findByRole("status")).toHaveTextContent(/Order #[0-9]+ placed/);
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 2 }, { id: 3, qty: 1 }]);
});
test("a failed checkout keeps the cart and shows the error", async () => {
  render(<App />);
  await fill();
  api.failNext("Payment declined");
  await user.click(btn("Checkout"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(btn("Checkout")).toBeEnabled();
});
test("each App has its own store", async () => {
  render(<><App /><App /></>);
  await user.click(screen.getAllByRole("button", { name: "Add Nova X1 Pro to cart" })[0]);
  expect(screen.getAllByText("Cart (1)")).toHaveLength(1);
  expect(screen.getAllByText("Cart (0)")).toHaveLength(1);
});`,
  solutions: [
    {
      label: "one cart slice with a thunk",
      files: { "App.jsx": reduxApp, "cartSlice.js": reduxCart(goodPending), "store.js": reduxStore, "cart.jsx": "// No longer used: the cart lives in the Redux store (cartSlice.js).\n" },
      note: "The components barely changed: they ask the store instead of the context. What moved is the logic: plain case reducers instead of a <code>switch</code>, a thunk instead of an <code>async</code> function in a provider, and selectors for the derived count and subtotal.",
    },
    {
      label: "a separate order slice",
      files: {
        "App.jsx": reduxApp
          .replace(`const { items, status, orderId, error } = useSelector((state) => state.cart);`, `const items = useSelector((state) => state.cart.items);
  const { status, orderId, error } = useSelector((state) => state.order);`)
          .replace(`import { checkout, decreased, increased, itemAdded, itemRemoved, selectCartCount, selectSubtotal } from "./cartSlice";`, `import { decreased, increased, itemAdded, itemRemoved, selectCartCount, selectSubtotal } from "./cartSlice";
import { checkout } from "./orderSlice";`),
        "cartSlice.js": `import { createSlice } from "@reduxjs/toolkit";
import { checkout } from "./orderSlice";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    itemAdded(state, action) {
      const { id, name, price } = action.payload;
      const line = state.items.find((i) => i.id === id);
      if (line) line.qty += 1;
      else state.items.push({ id, name, price, qty: 1 });
    },
    increased(state, action) {
      const line = state.items.find((i) => i.id === action.payload);
      if (line) line.qty += 1;
    },
    decreased(state, action) {
      const line = state.items.find((i) => i.id === action.payload);
      if (line && --line.qty === 0) state.items.splice(state.items.indexOf(line), 1);
    },
    itemRemoved(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(checkout.fulfilled, (state) => {
      state.items = [];
    });
  },
});

export const { itemAdded, increased, decreased, itemRemoved } = cartSlice.actions;
export default cartSlice.reducer;

export const selectCartCount = (state) => state.cart.items.reduce((n, i) => n + i.qty, 0);
export const selectSubtotal = (state) => state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
`,
        "orderSlice.js": `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { placeOrder } from "shopverse";

export const checkout = createAsyncThunk("order/checkout", async (_, { getState }) => {
  const { orderId } = await placeOrder(getState().cart.items.map(({ id, qty }) => ({ id, qty })));
  return orderId;
});

const orderSlice = createSlice({
  name: "order",
  initialState: { status: "idle", orderId: null, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkout.pending, (state) => {
        state.status = "placing";
        state.error = null;
      })
      .addCase(checkout.fulfilled, (state, action) => {
        state.status = "done";
        state.orderId = action.payload;
      })
      .addCase(checkout.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message;
      });
  },
});

export default orderSlice.reducer;
`,
        "store.js": `import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import orderReducer from "./orderSlice";

export const makeStore = (preloadedState) =>
  configureStore({ reducer: { cart: cartReducer, order: orderReducer }, preloadedState });
`,
        "cart.jsx": "// No longer used.\n",
      },
      note: "Splitting the order status into its own slice keeps the cart slice about the cart only. The cart still empties itself on <code>checkout.fulfilled</code>.",
    },
  ],
  traps: [
    {
      label: "a store nobody reads: the screen still uses the context",
      files: {
        "cartSlice.js": reduxCart(goodPending),
        "store.js": reduxStore,
      },
    },
    {
      label: "emptying the cart before the order is placed",
      files: {
        "App.jsx": reduxApp,
        "cartSlice.js": reduxCart(`        state.status = "placing";
        state.items = [];`),
        "store.js": reduxStore,
      },
    },
    {
      label: "one store shared by every App",
      files: {
        "App.jsx": reduxApp.replace(
          `export default function App() {
  const [store] = useState(() => makeStore());`,
          `const store = makeStore();

export default function App() {`,
        ),
        "cartSlice.js": reduxCart(goodPending),
        "store.js": reduxStore,
      },
    },
  ],
  explain: `<p><b>Context or Redux?</b> Context passes a value down; it is not a state manager. With <code>useReducer</code> it is enough for small, local state (a theme, a form). Redux Toolkit pays off when many components share state that changes often: components subscribe to <i>just</i> the slice they select, the logic lives outside React and is easy to test, and the DevTools show every action.</p>`,
};
