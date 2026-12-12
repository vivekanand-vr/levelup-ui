import type { Challenge } from "../../types";
import { cartSlice, productList } from "../shared";

const app = `import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { products } from "shopverse";
import { makeStore } from "./store";
import { cartCleared, itemAdded } from "./cartSlice";

${productList}

function CartBadge() {
  const count = useSelector((state) => state.cart.items.reduce((n, i) => n + i.qty, 0));
  const dispatch = useDispatch();
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <span className="rounded-full bg-blue-600 px-3 py-1 text-sm font-medium text-white">Cart ({count})</span>
      <button onClick={() => dispatch(cartCleared())} className="text-sm text-slate-500 underline">Clear cart</button>
    </header>
  );
}

export default function App() {
  const [store] = useState(() => makeStore());
  return (
    <Provider store={store}>
      <CartBadge />
      <main className="p-4">
        <ProductList />
      </main>
    </Provider>
  );
}
`;

const store = (body: string) => `import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";

export const CART_KEY = "shopverse-cart";

${body}
`;

const good = `// The saved state, or undefined when there is none (or it is broken), so the reducers' defaults apply
export function loadState() {
  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? { cart: JSON.parse(saved) } : undefined;
  } catch {
    return undefined;
  }
}

export function makeStore(preloadedState = loadState()) {
  const store = configureStore({ reducer: { cart: cartReducer }, preloadedState });
  // Runs after every dispatched action
  store.subscribe(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(store.getState().cart));
  });
  return store;
}`;

export const challenge: Challenge = {
  id: "w14-09",
  title: "Remember the cart",
  difficulty: 3,
  prompt: `<p>Keep the cart when the page reloads. In <code>store.js</code>:</p>
<ul>
<li><code>loadState()</code> reads <code>localStorage</code> key <code>"shopverse-cart"</code> (the constant <code>CART_KEY</code>) and returns <code>{ cart: … }</code>, or <code>undefined</code> if nothing is saved or the saved text is not valid JSON.</li>
<li><code>makeStore(preloadedState)</code> passes <code>preloadedState</code> to <code>configureStore</code>. Without an argument it uses <code>loadState()</code>.</li>
<li>Every store saves <b>the cart slice</b> (<code>{ items }</code>) as JSON under that key after each change.</li>
</ul>
<p><code>App.jsx</code> is finished and shows <b>Cart (3)</b>.</p>`,
  hint: [
    "<code>configureStore({ reducer, preloadedState })</code> starts the store from that state instead of the reducers' initial state.",
    "<code>store.subscribe(listener)</code> calls the listener after every action; inside, <code>store.getState().cart</code> is the slice to save.",
    "<code>JSON.parse</code> throws on broken text. Wrap the reading in <code>try { … } catch { return undefined; }</code>.",
  ],
  files: {
    "store.js": store(`export function loadState() {
  // TODO: return { cart: <the parsed saved cart> }, or undefined
  return undefined;
}

export function makeStore(preloadedState = loadState()) {
  // TODO: pass preloadedState, and save the cart slice after every change
  return configureStore({ reducer: { cart: cartReducer } });
}`),
    "App.jsx": app,
    "cartSlice.js": cartSlice(),
  },
  entry: "App.jsx",
  tests: `
import { CART_KEY, loadState, makeStore } from "./store";
import { itemAdded } from "./cartSlice";
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const saved = () => JSON.parse(localStorage.getItem(CART_KEY));
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
test("makeStore(preloadedState) starts from that state", () => {
  localStorage.clear();
  const store = makeStore({ cart: { items: [{ ...phone, qty: 4 }] } });
  expect(store.getState().cart.items).toEqual([{ ...phone, qty: 4 }]);
});
test("every change saves the cart slice", () => {
  localStorage.clear();
  const store = makeStore();
  store.dispatch(itemAdded(phone));
  expect(saved()).toEqual({ items: [{ ...phone, qty: 1 }] });
  store.dispatch(itemAdded(phone));
  expect(saved().items[0].qty).toBe(2);
});
test("loadState reads the saved cart, or gives undefined", () => {
  localStorage.clear();
  expect(loadState()).toBeUndefined();
  localStorage.setItem(CART_KEY, JSON.stringify({ items: [{ ...phone, qty: 2 }] }));
  expect(loadState()).toEqual({ cart: { items: [{ ...phone, qty: 2 }] } });
  localStorage.setItem(CART_KEY, "{not json");
  expect(loadState()).toBeUndefined();
});
test("a new app starts from the saved cart", async () => {
  localStorage.clear();
  const first = render(<App />);
  await add("Nova X1 Smartphone");
  await add("Pixelite 8");
  await add("Pixelite 8");
  first.unmount();
  render(<App />);
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
});
test("a broken saved value starts with an empty cart", () => {
  localStorage.clear();
  localStorage.setItem(CART_KEY, "{not json");
  render(<App />);
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "subscribe",
      files: { "store.js": store(good) },
      ts: {
        "store.ts": store(`type CartState = ReturnType<typeof cartReducer>;
type PreloadedState = { cart: CartState };

export function loadState(): PreloadedState | undefined {
  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? { cart: JSON.parse(saved) as CartState } : undefined;
  } catch {
    return undefined;
  }
}

export function makeStore(preloadedState: PreloadedState | undefined = loadState()) {
  const store = configureStore({ reducer: { cart: cartReducer }, preloadedState });
  store.subscribe(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(store.getState().cart));
  });
  return store;
}`),
      },
      note: "Saving only the cart slice (not the whole state) keeps the stored format stable when other slices are added. <code>loadState</code> returning <code>undefined</code> lets each reducer use its own initial state.",
    },
    {
      label: "save only when the cart changed",
      files: {
        "store.js": store(`export function loadState() {
  const saved = localStorage.getItem(CART_KEY);
  if (!saved) return undefined;
  try {
    return { cart: JSON.parse(saved) };
  } catch {
    localStorage.removeItem(CART_KEY); // forget the broken value
    return undefined;
  }
}

export function makeStore(preloadedState = loadState()) {
  const store = configureStore({ reducer: { cart: cartReducer }, preloadedState });
  let lastCart = store.getState().cart;
  store.subscribe(() => {
    const cart = store.getState().cart;
    if (cart === lastCart) return; // another slice changed: nothing to save
    lastCart = cart;
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  });
  return store;
}`),
      },
      note: "Slices keep their identity until they change, so <code>cart === lastCart</code> skips writes for actions that did not touch the cart.",
    },
  ],
  traps: [
    {
      label: "no try / catch around JSON.parse",
      files: {
        "store.js": store(
          good.replace(
            `  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? { cart: JSON.parse(saved) } : undefined;
  } catch {
    return undefined;
  }`,
            `  const saved = localStorage.getItem(CART_KEY);
  return saved ? { cart: JSON.parse(saved) } : undefined;`,
          ),
        ),
      },
    },
    {
      label: "saving the whole state",
      files: { "store.js": store(good.replace("JSON.stringify(store.getState().cart)", "JSON.stringify(store.getState())")) },
    },
  ],
  explain:
    "<code>preloadedState</code> is how a store starts from saved or server-provided data. In a bigger app, a listener middleware (<code>createListenerMiddleware</code>) or a library such as redux-persist does the saving; the idea is the same.",
};
