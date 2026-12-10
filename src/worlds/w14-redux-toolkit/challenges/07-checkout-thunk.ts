import type { Challenge } from "../../types";
import { cartSlice, productList } from "../shared";

const app = `import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { formatPrice, products } from "shopverse";
import { makeStore } from "./store";
import { itemAdded } from "./cartSlice";
import { checkout } from "./orderSlice";

${productList}

function CartPanel() {
  const items = useSelector((state) => state.cart.items);
  const { status, orderId, error } = useSelector((state) => state.order);
  const dispatch = useDispatch();
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <section className="space-y-3">
      {status === "placed" && <p role="status" className="rounded-lg bg-green-50 p-3 text-green-700">Order #{orderId} placed</p>}
      {status === "failed" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {items.length === 0 ? (
        <p className="text-slate-500">Your cart is empty</p>
      ) : (
        <>
          <ul>{items.map((i) => <li key={i.id}>{i.name} × {i.qty}</li>)}</ul>
          <p className="font-semibold">Total: {formatPrice(total)}</p>
          <button
            onClick={() => dispatch(checkout())}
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
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <main className="grid gap-6 p-4 sm:grid-cols-2">
        <ProductList />
        <CartPanel />
      </main>
    </Provider>
  );
}
`;

const store = `import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import orderReducer from "./orderSlice";

export const makeStore = () => configureStore({ reducer: { cart: cartReducer, order: orderReducer } });
`;

const orderSlice = (thunkBody: string) => `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { placeOrder } from "shopverse";

export const checkout = createAsyncThunk("order/checkout", async (_, { getState }) => {
${thunkBody}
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
        state.status = "placed";
        state.orderId = action.payload;
      })
      .addCase(checkout.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export default orderSlice.reducer;
`;

const goodThunk = `  // getState() returns the whole store state, so the thunk can read the cart
  const items = getState().cart.items;
  const { orderId } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
  return orderId;`;

const clearOnSuccess = `
  extraReducers: (builder) => {
    // the cart reacts to an action from another slice
    builder.addCase(checkout.fulfilled, (state) => {
      state.items = [];
    });
  },`;

export const challenge: Challenge = {
  id: "w14-07",
  title: "Checkout with a thunk",
  difficulty: 3,
  prompt: `<p>Wire up the <b>Checkout</b> button. Two files:</p>
<ol>
<li><code>orderSlice.js</code>: write the <code>checkout</code> thunk. It reads the cart lines with <code>getState()</code>, calls <code>placeOrder(lines)</code> from <code>"shopverse"</code> with lines like <code>{ id, qty }</code>, and returns the <code>orderId</code>. The slice's <code>extraReducers</code> are already done.</li>
<li><code>cartSlice.js</code>: empty the cart when the order succeeds, by handling <code>checkout.fulfilled</code> in the cart slice's <code>extraReducers</code>. Keep the cart if the order fails.</li>
</ol>
<p>While placing, the button reads <b>Placing order…</b> and is disabled. Afterwards the page shows <b>Order #2001 placed</b> (any number) or the error in an alert.</p>`,
  hint: [
    "The second argument of the thunk's function is the <code>thunkAPI</code>: <code>async (_, { getState }) =&gt; { … }</code>. The first one is the argument passed to <code>checkout()</code>, unused here.",
    "<code>getState().cart.items.map((i) =&gt; ({ id: i.id, qty: i.qty }))</code>",
    "In <code>cartSlice.js</code>, import <code>checkout</code> from <code>./orderSlice</code> and add <code>extraReducers: (builder) =&gt; { builder.addCase(checkout.fulfilled, (state) =&gt; { state.items = []; }); }</code>.",
  ],
  files: {
    "orderSlice.js": orderSlice(`  // TODO: read the cart with getState(), call placeOrder with [{ id, qty }] lines and return the orderId
  return null;`),
    "cartSlice.js": cartSlice(
      `
  // TODO: extraReducers that empty the cart when checkout.fulfilled happens`,
      `import { checkout } from "./orderSlice";
`,
    ),
    "App.jsx": app,
    "store.js": store,
  },
  entry: "App.jsx",
  tests: `
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
async function fill() {
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Pixelite 8");
}
test("checkout sends the cart lines to placeOrder", async () => {
  render(<App />);
  await fill();
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  await screen.findByRole("status");
  expect(api.calls("placeOrder")).toHaveLength(1);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 2 }, { id: 3, qty: 1 }]);
});
test("while placing, the button is disabled; then the order number shows and the cart empties", async () => {
  render(<App />);
  await fill();
  api.setDelay(300);
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  expect(screen.getByRole("button", { name: "Placing order…" })).toBeDisabled();
  expect(await screen.findByRole("status")).toHaveTextContent(/^Order #\\d+ placed$/);
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
});
test("a failed order shows the error and keeps the cart", async () => {
  render(<App />);
  await fill();
  api.failNext("Payment declined");
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByText("Nova X1 Smartphone × 2")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Checkout" })).toBeEnabled();
});`,
  solutions: [
    {
      label: "getState and a cross-slice reaction",
      files: {
        "orderSlice.js": orderSlice(goodThunk),
        "cartSlice.js": cartSlice(clearOnSuccess, `import { checkout } from "./orderSlice";\n`),
      },
      note: "The thunk does the async work and reads whatever it needs with <code>getState()</code>. Each slice then decides for itself how to react to <code>checkout.fulfilled</code>: the order slice stores the id, the cart slice empties itself.",
    },
    {
      label: "the cart is passed in",
      files: {
        "orderSlice.js": orderSlice(goodThunk).replace(
          `async (_, { getState }) => {
${goodThunk}`,
          `async (_, { getState }) => {
  const lines = selectOrderLines(getState());
  const result = await placeOrder(lines);
  return result.orderId;`,
        ).replace(
          `import { placeOrder } from "shopverse";
`,
          `import { placeOrder } from "shopverse";

const selectOrderLines = (state) => state.cart.items.map(({ id, qty }) => ({ id, qty }));
`,
        ),
        "cartSlice.js": cartSlice(
          `
  extraReducers: (builder) => {
    builder.addCase(checkout.fulfilled, () => ({ items: [] }));
  },`,
          `import { checkout } from "./orderSlice";
`,
        ),
      },
      note: "A selector names what the thunk reads, and the cart resets by returning a fresh state.",
    },
  ],
  traps: [
    {
      label: "emptying the cart before the order is placed",
      files: {
        "orderSlice.js": orderSlice(goodThunk),
        "cartSlice.js": cartSlice(
          `
  extraReducers: (builder) => {
    builder.addCase(checkout.pending, (state) => {
      state.items = [];
    });
  },`,
          `import { checkout } from "./orderSlice";
`,
        ),
      },
    },
    {
      label: "emptying the cart even when the order fails",
      files: {
        "orderSlice.js": orderSlice(goodThunk),
        "cartSlice.js": cartSlice(
          `
  extraReducers: (builder) => {
    builder.addMatcher(
      (action) => action.type === checkout.fulfilled.type || action.type === checkout.rejected.type,
      (state) => {
        state.items = [];
      },
    );
  },`,
          `import { checkout } from "./orderSlice";
`,
        ),
      },
    },
  ],
  explain:
    "A thunk may read the state (<code>getState</code>) and dispatch other actions, which makes it the place for logic that spans slices. Reacting in <code>extraReducers</code> keeps each slice in charge of its own state.",
};
