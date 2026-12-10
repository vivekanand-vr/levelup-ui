import type { Challenge } from "../../types";
import { cartSlice } from "../shared";

const app = `import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { formatPrice, products } from "shopverse";
import { makeStore } from "./store";
import { itemAdded } from "./cartSlice";
import { selectCartCount, selectCartItems, selectCartTotal, selectQtyInCart } from "./selectors";

function Header() {
  const count = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <b>ShopVerse</b>
      <span className="text-sm">
        <span className="rounded-full bg-blue-600 px-3 py-1 font-medium text-white">Cart ({count})</span>{" "}
        Total: {formatPrice(total)}
      </span>
    </header>
  );
}

function ProductRow({ product }) {
  const dispatch = useDispatch();
  const qty = useSelector((state) => selectQtyInCart(state, product.id));
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
      <span className="flex-1">{product.name}</span>
      {qty > 0 && <span className="text-sm text-slate-500">In cart: {qty}</span>}
      <button
        aria-label={"Add " + product.name + " to cart"}
        onClick={() => dispatch(itemAdded(product))}
        className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white"
      >
        Add to cart
      </button>
    </li>
  );
}

function Lines() {
  const items = useSelector(selectCartItems);
  return (
    <ul className="text-sm text-slate-600">
      {items.map((i) => <li key={i.id}>{i.name} × {i.qty}</li>)}
    </ul>
  );
}

export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <Header />
      <main className="space-y-4 p-4">
        <ul className="space-y-2">
          {products.slice(0, 3).map((p) => <ProductRow key={p.id} product={p} />)}
        </ul>
        <Lines />
      </main>
    </Provider>
  );
}
`;

const selectors = (count: string, total: string, qty: string) => `// Selectors take the whole store state and return what a component needs.
export const selectCartItems = (state) => state.cart.items;

export const selectCartCount = (state) =>
  ${count};

export const selectCartTotal = (state) =>
  ${total};

export const selectQtyInCart = (state, id) =>
  ${qty};
`;

export const challenge: Challenge = {
  id: "w14-04",
  title: "Selectors: derive, don't store",
  difficulty: 2,
  prompt: `<p>The cart slice only stores the lines. Everything else is <b>derived</b> from them. Write the selectors in <code>selectors.js</code>; each takes the whole store state:</p>
<ul>
<li><code>selectCartItems(state)</code>: the lines.</li>
<li><code>selectCartCount(state)</code>: the total quantity (two phones and one Pixelite is <b>3</b>, not 2).</li>
<li><code>selectCartTotal(state)</code>: the sum of <code>price × qty</code>.</li>
<li><code>selectQtyInCart(state, id)</code>: the quantity of one product, or <b>0</b> if it is not in the cart.</li>
</ul>
<p><code>App.jsx</code> then shows <b>Cart (3)</b>, <b>Total: $1,947.00</b> and <b>In cart: 2</b> next to a product.</p>`,
  hint: [
    "The cart lines are at <code>state.cart.items</code>, because the store has the cart reducer under the key <code>cart</code>.",
    "<code>items.reduce((n, i) =&gt; n + i.qty, 0)</code> adds up the quantities.",
    "<code>state.cart.items.find((i) =&gt; i.id === id)?.qty ?? 0</code>",
  ],
  files: {
    "selectors.js": selectors("0 // TODO", "0 // TODO", "0 // TODO"),
    "App.jsx": app,
    "cartSlice.js": cartSlice(),
    "store.js": `import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";

export const makeStore = () => configureStore({ reducer: { cart: cartReducer } });
`,
  },
  entry: "App.jsx",
  tests: `
import { selectCartCount, selectCartItems, selectCartTotal, selectQtyInCart } from "./selectors";
const state = (items) => ({ cart: { items } });
const a = { id: 4, name: "AeroBook 14", price: 1199, qty: 1 };
const b = { id: 12, name: "Wireless Mouse", price: 29, qty: 3 };
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
test("selectCartItems returns the lines", () => {
  expect(selectCartItems(state([a, b]))).toEqual([a, b]);
});
test("selectCartCount adds up the quantities", () => {
  expect(selectCartCount(state([]))).toBe(0);
  expect(selectCartCount(state([a, b]))).toBe(4);
});
test("selectCartTotal adds up price × qty", () => {
  expect(selectCartTotal(state([]))).toBe(0);
  expect(selectCartTotal(state([a, b]))).toBe(1286);
});
test("selectQtyInCart finds one product", () => {
  expect(selectQtyInCart(state([a, b]), 12)).toBe(3);
  expect(selectQtyInCart(state([a, b]), 99)).toBe(0);
});
test("the header and the product rows", async () => {
  render(<App />);
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Pixelite 8");
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(screen.getByText(/Total: \\$1,947\\.00/)).toBeInTheDocument();
  expect(screen.getByText("In cart: 2")).toBeInTheDocument();
  expect(screen.getByText("In cart: 1")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "reduce and find",
      files: {
        "selectors.js": selectors(
          "state.cart.items.reduce((n, i) => n + i.qty, 0)",
          "state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0)",
          "state.cart.items.find((i) => i.id === id)?.qty ?? 0",
        ),
      },
      ts: {
        "selectors.ts": `import type { RootState } from "./store";

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartCount = (state: RootState): number =>
  state.cart.items.reduce((n, i) => n + i.qty, 0);

export const selectCartTotal = (state: RootState): number =>
  state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);

export const selectQtyInCart = (state: RootState, id: number): number =>
  state.cart.items.find((i) => i.id === id)?.qty ?? 0;
`,
        "store.ts": `import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";

export const makeStore = () => configureStore({ reducer: { cart: cartReducer } });

export type RootState = ReturnType<ReturnType<typeof makeStore>["getState"]>;
`,
      },
      note: "Nothing derived is stored, so the count and total can never disagree with the lines. Selectors also keep components unaware of the state's shape: if <code>cart</code> moves, only the selectors change.",
    },
    {
      label: "built on each other",
      files: {
        "selectors.js": `export const selectCartItems = (state) => state.cart.items;

const sum = (items, valueOf) => items.reduce((total, item) => total + valueOf(item), 0);

export const selectCartCount = (state) => sum(selectCartItems(state), (i) => i.qty);

export const selectCartTotal = (state) => sum(selectCartItems(state), (i) => i.price * i.qty);

export const selectQtyInCart = (state, id) => {
  const line = selectCartItems(state).find((i) => i.id === id);
  return line ? line.qty : 0;
};
`,
      },
      note: "Selectors are plain functions, so they compose: the others go through <code>selectCartItems</code> and a small helper.",
    },
  ],
  traps: [
    {
      label: "counting lines instead of items",
      files: {
        "selectors.js": selectors(
          "state.cart.items.length",
          "state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0)",
          "state.cart.items.find((i) => i.id === id)?.qty ?? 0",
        ),
      },
    },
    {
      label: "forgetting the quantity in the total",
      files: {
        "selectors.js": selectors(
          "state.cart.items.reduce((n, i) => n + i.qty, 0)",
          "state.cart.items.reduce((sum, i) => sum + i.price, 0)",
          "state.cart.items.find((i) => i.id === id)?.qty ?? 0",
        ),
      },
    },
    {
      label: "undefined for a product not in the cart",
      files: {
        "selectors.js": selectors(
          "state.cart.items.reduce((n, i) => n + i.qty, 0)",
          "state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0)",
          "state.cart.items.find((i) => i.id === id)?.qty",
        ),
      },
    },
  ],
  explain: `The rule of thumb: store the <b>minimum</b>, derive the rest in selectors. Next challenge: what happens when a selector returns a <i>new</i> object or array.`,
};
