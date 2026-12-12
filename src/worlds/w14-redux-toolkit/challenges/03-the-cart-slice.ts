import type { Challenge } from "../../types";
import { cartSlice, productList } from "../shared";

const app = `import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { products } from "shopverse";
import { makeStore } from "./store";
import { cartCleared, itemAdded, itemRemoved, quantityChanged } from "./cartSlice";

${productList}

function CartPanel() {
  const items = useSelector((state) => state.cart.items);
  const dispatch = useDispatch();
  if (items.length === 0) return <p className="text-slate-500">Your cart is empty</p>;
  return (
    <section className="space-y-2">
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <span className="flex-1">{item.name} × {item.qty}</span>
            <button
              aria-label={"Decrease " + item.name}
              onClick={() => dispatch(quantityChanged({ id: item.id, qty: item.qty - 1 }))}
              className="h-7 w-7 rounded border border-slate-300"
            >
              -
            </button>
            <button
              aria-label={"Increase " + item.name}
              onClick={() => dispatch(quantityChanged({ id: item.id, qty: item.qty + 1 }))}
              className="h-7 w-7 rounded border border-slate-300"
            >
              +
            </button>
            <button aria-label={"Remove " + item.name} onClick={() => dispatch(itemRemoved(item.id))} className="text-sm text-red-600">
              Remove
            </button>
          </li>
        ))}
      </ul>
      <button onClick={() => dispatch(cartCleared())} className="text-sm text-slate-500 underline">
        Clear cart
      </button>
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

export const makeStore = () => configureStore({ reducer: { cart: cartReducer } });
`;

/** A full slice whose reducers are `body`. */
const slice = (body: string) => `import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
${body}
  },
});

export const { itemAdded, itemRemoved, quantityChanged, cartCleared } = cartSlice.actions;
export default cartSlice.reducer;
`;

export const challenge: Challenge = {
  id: "w14-03",
  title: "The cart slice",
  difficulty: 2,
  prompt: `<p>Write the ShopVerse cart as a slice in <code>cartSlice.js</code>. The state is <code>{ items: [] }</code>, and each line looks like <code>{ id, name, price, qty }</code>.</p>
<ul>
<li><code>itemAdded(product)</code>: add a line with <code>qty: 1</code> (keep only <code>id</code>, <code>name</code> and <code>price</code>), or raise <code>qty</code> by 1 if the product is already in the cart.</li>
<li><code>quantityChanged({ id, qty })</code>: set the line's quantity. A quantity of <b>0 or less</b> removes the line.</li>
<li><code>itemRemoved(id)</code> removes a line; <code>cartCleared()</code> empties the cart.</li>
</ul>
<p><code>App.jsx</code> is finished: the cart shows lines like <b>Nova X1 Smartphone × 2</b>, and <b>Your cart is empty</b> when there are none.</p>`,
  hint: [
    "Find the line first: <code>const line = state.items.find((i) =&gt; i.id === id);</code>. With Immer you can then write <code>line.qty += 1</code>.",
    "To remove lines, <i>assign</i> the filtered array: <code>state.items = state.items.filter(…)</code>. <code>filter</code> alone returns a new array and changes nothing.",
    "Reassigning the parameter (<code>state = { items: [] }</code>) only changes a local variable. Change a property (<code>state.items = []</code>) or <code>return</code> the new state.",
  ],
  files: {
    "cartSlice.js": `import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] }, // items: [{ id, name, price, qty }]
  reducers: {
    // TODO: itemAdded (payload: a product), quantityChanged (payload: { id, qty }),
    //       itemRemoved (payload: an id) and cartCleared
  },
});

export const { itemAdded, itemRemoved, quantityChanged, cartCleared } = cartSlice.actions;
export default cartSlice.reducer;
`,
    "App.jsx": app,
    "store.js": store,
  },
  entry: "App.jsx",
  tests: `
import reducer, { cartCleared, itemAdded, itemRemoved, quantityChanged } from "./cartSlice";
const init = () => reducer(undefined, { type: "@@init" });
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699, stock: 42, brand: "Nova" };
const pixel = { id: 3, name: "Pixelite 8", price: 549, stock: 0 };
const line = (p, qty) => ({ id: p.id, name: p.name, price: p.price, qty });
const filled = () => [itemAdded(phone), itemAdded(phone), itemAdded(pixel)].reduce(reducer, init());
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
test("the cart starts empty", () => {
  expect(init()).toEqual({ items: [] });
});
test("itemAdded adds a line with qty 1, or raises the qty", () => {
  expect(reducer(init(), itemAdded(phone)).items).toEqual([line(phone, 1)]);
  expect(filled().items).toEqual([line(phone, 2), line(pixel, 1)]);
});
test("quantityChanged sets the qty; 0 or less removes the line", () => {
  expect(reducer(filled(), quantityChanged({ id: 3, qty: 4 })).items).toEqual([line(phone, 2), line(pixel, 4)]);
  expect(reducer(filled(), quantityChanged({ id: 1, qty: 0 })).items).toEqual([line(pixel, 1)]);
  expect(reducer(filled(), quantityChanged({ id: 3, qty: -1 })).items).toEqual([line(phone, 2)]);
});
test("itemRemoved and cartCleared", () => {
  expect(reducer(filled(), itemRemoved(1)).items).toEqual([line(pixel, 1)]);
  expect(reducer(filled(), cartCleared())).toEqual({ items: [] });
});
test("the old state is never changed", () => {
  const before = filled();
  reducer(before, itemAdded(phone));
  reducer(before, cartCleared());
  expect(before.items).toEqual([line(phone, 2), line(pixel, 1)]);
});
test("the cart on screen", async () => {
  render(<App />);
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Pixelite 8");
  expect(screen.getByText("Nova X1 Smartphone × 2")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Decrease Pixelite 8" }));
  expect(screen.queryByText(/Pixelite 8 ×/)).toBeNull();
  await user.click(screen.getByRole("button", { name: "Clear cart" }));
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "Immer: change the draft",
      files: { "cartSlice.js": cartSlice() },
      ts: {
        "cartSlice.ts": `import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type Product = { id: number; name: string; price: number };
export type CartLine = Product & { qty: number };
type CartState = { items: CartLine[] };

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    itemAdded(state, action: PayloadAction<Product>) {
      const { id, name, price } = action.payload;
      const line = state.items.find((i) => i.id === id);
      if (line) line.qty += 1;
      else state.items.push({ id, name, price, qty: 1 });
    },
    itemRemoved(state, action: PayloadAction<number>) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    quantityChanged(state, action: PayloadAction<{ id: number; qty: number }>) {
      const { id, qty } = action.payload;
      if (qty <= 0) state.items = state.items.filter((i) => i.id !== id);
      else {
        const line = state.items.find((i) => i.id === id);
        if (line) line.qty = qty;
      }
    },
    cartCleared(state) {
      state.items = [];
    },
  },
});

export const { itemAdded, itemRemoved, quantityChanged, cartCleared } = cartSlice.actions;
export default cartSlice.reducer;
`,
      },
      note: "<code>line.qty += 1</code> and <code>state.items.push(…)</code> change Immer's draft; the real state stays frozen. Removing is easiest with <code>filter</code>, assigned back to <code>state.items</code>.",
    },
    {
      label: "splice, and return the initial state",
      files: {
        "cartSlice.js": slice(`    itemAdded(state, action) {
      const p = action.payload;
      const index = state.items.findIndex((i) => i.id === p.id);
      if (index === -1) state.items.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
      else state.items[index].qty++;
    },
    itemRemoved(state, action) {
      const index = state.items.findIndex((i) => i.id === action.payload);
      if (index !== -1) state.items.splice(index, 1);
    },
    quantityChanged(state, action) {
      const index = state.items.findIndex((i) => i.id === action.payload.id);
      if (index === -1) return;
      if (action.payload.qty <= 0) state.items.splice(index, 1);
      else state.items[index].qty = action.payload.qty;
    },
    cartCleared: () => ({ items: [] }),`),
      },
      note: "Array methods that mutate (<code>splice</code>, <code>push</code>, <code>items[i].qty++</code>) are fine on a draft. <code>cartCleared</code> returns a whole new state instead, which is the clearest way to reset.",
    },
  ],
  traps: [
    {
      label: "reassigning the state parameter",
      files: { "cartSlice.js": cartSlice().replace("cartCleared(state) {\n      state.items = [];", "cartCleared(state) {\n      state = { items: [] };") },
    },
    {
      label: "filter without assigning the result",
      files: {
        "cartSlice.js": cartSlice().replace(
          "itemRemoved(state, action) {\n      state.items = state.items.filter",
          "itemRemoved(state, action) {\n      state.items.filter",
        ),
      },
    },
    {
      label: "storing the whole product",
      files: {
        "cartSlice.js": cartSlice().replace(
          "else state.items.push({ id, name, price, qty: 1 });",
          "else state.items.push({ ...action.payload, qty: 1 });",
        ),
      },
    },
  ],
  explain:
    "Immer gives you a draft and records what you change. Changing a property of the draft (<code>state.items = …</code>) is recorded; pointing the local variable <code>state</code> at a new object is not, because Immer never sees it.",
};
