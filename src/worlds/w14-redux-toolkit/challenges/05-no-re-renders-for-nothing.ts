import type { Challenge } from "../../types";
import { cartSlice } from "../shared";

const app = `import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { formatPrice, products } from "shopverse";
import { makeStore, themeToggled } from "./store";
import { itemAdded } from "./cartSlice";
import { selectBigTicketItems, selectCartSummary } from "./selectors";

function CartSummary() {
  const { count, total } = useSelector(selectCartSummary);
  console.log("render CartSummary");
  return <p className="font-semibold">{count} items · {formatPrice(total)}</p>;
}

function BigTickets() {
  const items = useSelector(selectBigTicketItems);
  console.log("render BigTickets");
  return <p className="text-sm text-slate-600">Big-ticket items: {items.map((i) => i.name).join(", ") || "none"}</p>;
}

function ThemeButton() {
  const theme = useSelector((state) => state.ui.theme);
  const dispatch = useDispatch();
  return (
    <button onClick={() => dispatch(themeToggled())} className="rounded-lg border border-slate-300 px-3 py-1 text-sm">
      Theme: {theme}
    </button>
  );
}

// Reads the theme itself and receives the rest as children, so a theme change re-renders only this wrapper
function Themed({ children }) {
  const theme = useSelector((state) => state.ui.theme);
  return <main className={(theme === "dark" ? "bg-slate-900 text-white" : "") + " space-y-3 p-4"}>{children}</main>;
}

function AddButtons() {
  const dispatch = useDispatch();
  return products
    .filter((p) => [1, 8, 12].includes(p.id))
    .map((p) => (
      <button
        key={p.id}
        aria-label={"Add " + p.name + " to cart"}
        onClick={() => dispatch(itemAdded(p))}
        className="mr-2 rounded-lg bg-blue-600 px-3 py-1 text-sm text-white"
      >
        + {p.name}
      </button>
    ));
}

export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <Themed>
        <ThemeButton />
        <AddButtons />
        <CartSummary />
        <BigTickets />
      </Themed>
    </Provider>
  );
}
`;

const store = `import { configureStore, createSlice } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";

const uiSlice = createSlice({
  name: "ui",
  initialState: { theme: "light" },
  reducers: {
    themeToggled(state) {
      state.theme = state.theme === "light" ? "dark" : "light";
    },
  },
});

export const { themeToggled } = uiSlice.actions;

export const makeStore = () => configureStore({ reducer: { cart: cartReducer, ui: uiSlice.reducer } });
`;

export const challenge: Challenge = {
  id: "w14-05",
  title: "No re-renders for nothing",
  difficulty: 3,
  prompt: `<p>Toggling the theme re-renders <code>CartSummary</code> and <code>BigTickets</code>, although the cart did not change. Open the console and click <b>Theme: light</b> to see it.</p>
<p>The reason: <code>useSelector</code> re-renders a component whenever its selector returns something <b>not <code>===</code></b> to last time, and both selectors in <code>selectors.js</code> build a new object or array on every call.</p>
<p>Rewrite <code>selectCartSummary</code> (<code>{ count, total }</code>) and <code>selectBigTicketItems</code> (lines with a price of <b>500 or more</b>) with <code>createSelector</code>, so they return the <b>same</b> value while the cart is unchanged, and a new one when it changes.</p>`,
  hint: [
    "<code>createSelector([inputSelector], (input) =&gt; result)</code> only runs the second function when the input changes; otherwise it returns the last result.",
    "Use <code>selectCartItems</code> as the input. <code>state.cart.items</code> keeps its identity until the cart changes, so it is a perfect input.",
    "An input selector of <code>(state) =&gt; state</code> changes on <i>every</i> action, so it memoises nothing.",
  ],
  files: {
    "selectors.js": `import { createSelector } from "@reduxjs/toolkit";

export const selectCartItems = (state) => state.cart.items;

// TODO: both selectors build a NEW object / array on every call, so every action re-renders their components.
// Rewrite them with createSelector.
export const selectCartSummary = (state) => ({
  count: state.cart.items.reduce((n, i) => n + i.qty, 0),
  total: state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0),
});

export const selectBigTicketItems = (state) => state.cart.items.filter((i) => i.price >= 500);
`,
    "App.jsx": app,
    "store.js": store,
    "cartSlice.js": cartSlice(),
  },
  entry: "App.jsx",
  tests: `
import { makeStore, themeToggled } from "./store";
import { itemAdded } from "./cartSlice";
import { selectBigTicketItems, selectCartSummary } from "./selectors";
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const mouse = { id: 12, name: "Wireless Mouse", price: 29 };
const renders = (name) => logs.filter((l) => l.text === "render " + name).length;
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
test("the selectors compute the right values", () => {
  const store = makeStore();
  [phone, phone, mouse].forEach((p) => store.dispatch(itemAdded(p)));
  expect(selectCartSummary(store.getState())).toEqual({ count: 3, total: 1427 });
  expect(selectBigTicketItems(store.getState()).map((i) => i.id)).toEqual([1]);
});
test("an unchanged cart gives the very same object and array", () => {
  const store = makeStore();
  store.dispatch(itemAdded(phone));
  const summary = selectCartSummary(store.getState());
  const big = selectBigTicketItems(store.getState());
  store.dispatch(themeToggled());
  expect(selectCartSummary(store.getState())).toBe(summary);
  expect(selectBigTicketItems(store.getState())).toBe(big);
});
test("a changed cart gives new values", () => {
  const store = makeStore();
  store.dispatch(itemAdded(phone));
  const summary = selectCartSummary(store.getState());
  store.dispatch(itemAdded(mouse));
  expect(selectCartSummary(store.getState())).not.toBe(summary);
  expect(selectCartSummary(store.getState())).toEqual({ count: 2, total: 728 });
});
test("toggling the theme does not re-render the cart components", async () => {
  render(<App />);
  await add("Nova X1 Smartphone");
  const summary = renders("CartSummary");
  const big = renders("BigTickets");
  await user.click(screen.getByRole("button", { name: "Theme: light" }));
  await user.click(screen.getByRole("button", { name: "Theme: dark" }));
  expect(renders("CartSummary")).toBe(summary);
  expect(renders("BigTickets")).toBe(big);
});
test("adding to the cart still updates them", async () => {
  render(<App />);
  await add("Nova X1 Smartphone");
  await add("AirBuds Wireless");
  expect(screen.getByText("2 items · $798.00")).toBeInTheDocument();
  expect(screen.getByText("Big-ticket items: Nova X1 Smartphone")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "createSelector on the items",
      files: {
        "selectors.js": `import { createSelector } from "@reduxjs/toolkit";

export const selectCartItems = (state) => state.cart.items;

export const selectCartSummary = createSelector([selectCartItems], (items) => ({
  count: items.reduce((n, i) => n + i.qty, 0),
  total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
}));

export const selectBigTicketItems = createSelector([selectCartItems], (items) =>
  items.filter((i) => i.price >= 500),
);
`,
      },
      ts: {
        "selectors.ts": `import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "./store";

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartSummary = createSelector([selectCartItems], (items) => ({
  count: items.reduce((n, i) => n + i.qty, 0),
  total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
}));

export const selectBigTicketItems = createSelector([selectCartItems], (items) =>
  items.filter((i) => i.price >= 500),
);
`,
        "store.ts": `${store}
export type RootState = ReturnType<ReturnType<typeof makeStore>["getState"]>;
`,
      },
      note: "Immer keeps <code>state.cart.items</code> the same array until a cart action changes it, so it is the ideal input: the result function only runs again after a cart change.",
    },
    {
      label: "memoise on primitive inputs",
      files: {
        "selectors.js": `import { createSelector } from "@reduxjs/toolkit";

export const selectCartItems = (state) => state.cart.items;

// Numbers are compared by value, so plain functions are fine for these
const selectCount = (state) => state.cart.items.reduce((n, i) => n + i.qty, 0);
const selectTotal = (state) => state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);

// The object is only rebuilt when the count or the total changes
export const selectCartSummary = createSelector([selectCount, selectTotal], (count, total) => ({ count, total }));

export const selectBigTicketItems = createSelector([selectCartItems], (items) => items.filter((i) => i.price >= 500));
`,
      },
      note: "Selectors that return numbers or strings never cause extra renders, because equal primitives are <code>===</code>. Only objects and arrays need memoising. Another option is two <code>useSelector</code> calls in the component, one per number.",
    },
  ],
  traps: [
    {
      label: "the whole state as the input",
      files: {
        "selectors.js": `import { createSelector } from "@reduxjs/toolkit";

export const selectCartItems = (state) => state.cart.items;

export const selectCartSummary = createSelector([(state) => state], (state) => ({
  count: state.cart.items.reduce((n, i) => n + i.qty, 0),
  total: state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0),
}));

export const selectBigTicketItems = createSelector([(state) => state], (state) => state.cart.items.filter((i) => i.price >= 500));
`,
      },
    },
    {
      label: "a cache that never updates",
      files: {
        "selectors.js": `export const selectCartItems = (state) => state.cart.items;

let summary, big;
export const selectCartSummary = (state) =>
  (summary ??= {
    count: state.cart.items.reduce((n, i) => n + i.qty, 0),
    total: state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0),
  });

export const selectBigTicketItems = (state) => (big ??= state.cart.items.filter((i) => i.price >= 500));
`,
      },
    },
  ],
  explain:
    "<code>useSelector</code> runs its selector after <b>every</b> dispatched action, anywhere in the store, and compares the result with <code>===</code>. A selector that returns a fresh object therefore re-renders its component on every action. React Redux even warns about it in development: <i>Selector returned a different result when called with the same parameters</i>.",
};
