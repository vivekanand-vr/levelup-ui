import type { Challenge } from "../../types";

const cartSlice = `// A slice is a function that receives (set, get, api) and returns a piece of the state
export const createCartSlice = (set, get) => ({
  items: [], // { id, name, price, qty }
  addItem: (product) => {
    set((state) => {
      const line = state.items.find((i) => i.id === product.id);
      return {
        items: line
          ? state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
          : [...state.items, { id: product.id, name: product.name, price: product.price, qty: 1 }],
      };
    });
    // A slice can call actions of another slice through get()
    get().openDrawer();
  },
  removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
});
`;

const app = `import { products, formatPrice } from "shopverse";
import { useBoundStore } from "./store";

function Header() {
  const count = useBoundStore((state) => state.items.reduce((n, i) => n + i.qty, 0));
  const drawerOpen = useBoundStore((state) => state.drawerOpen);
  const toggleDrawer = useBoundStore((state) => state.toggleDrawer);
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <span className="font-semibold">Cart ({count})</span>
      <button onClick={toggleDrawer} className="text-sm underline">{drawerOpen ? "Close cart" : "Open cart"}</button>
    </header>
  );
}

function Drawer() {
  const open = useBoundStore((state) => state.drawerOpen);
  const items = useBoundStore((state) => state.items);
  const removeItem = useBoundStore((state) => state.removeItem);
  const closeDrawer = useBoundStore((state) => state.closeDrawer);
  if (!open) return null;
  return (
    <aside role="dialog" aria-label="Cart drawer" className="space-y-2 border-b border-slate-200 bg-slate-50 p-4">
      {items.length === 0 ? <p>Your cart is empty</p> : (
        <ul>
          {items.map((i) => (
            <li key={i.id} className="flex gap-2">
              <span>{i.name} × {i.qty} · {formatPrice(i.price * i.qty)}</span>
              <button aria-label={"Remove " + i.name} onClick={() => removeItem(i.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <button onClick={closeDrawer} className="text-sm text-slate-500 underline">Hide drawer</button>
    </aside>
  );
}

function ProductList() {
  const addItem = useBoundStore((state) => state.addItem);
  return (
    <ul className="space-y-2 p-4">
      {products
        .filter((p) => [1, 8, 12].includes(p.id))
        .map((p) => (
          <li key={p.id} className="flex items-center justify-between">
            <span>{p.name}</span>
            <button
              aria-label={"Add " + p.name + " to cart"}
              onClick={() => addItem(p)}
              className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white"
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
    <div>
      <Header />
      <Drawer />
      <ProductList />
    </div>
  );
}
`;

const uiSliceStarter = `// TODO: the UI slice. It has drawerOpen (false at the start) and the actions
// openDrawer(), closeDrawer() and toggleDrawer(). Like the cart slice, it is a function of (set, get).
export const createUiSlice = (set, get) => ({});
`;

const uiSliceGood = `export const createUiSlice = (set, get) => ({
  drawerOpen: false,
  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),
  toggleDrawer: () => set((state) => ({ drawerOpen: !state.drawerOpen })),
});
`;

const storeStarter = `import { create } from "zustand";
import { createCartSlice } from "./cartSlice";
import { createUiSlice } from "./uiSlice";

// TODO: one store made of both slices. Every slice gets the same (set, get, api) arguments.
export const useBoundStore = create(() => ({}));
`;

const storeGood = (body: string) => `import { create } from "zustand";
import { createCartSlice } from "./cartSlice";
import { createUiSlice } from "./uiSlice";

export const useBoundStore = create(${body});
`;

export const challenge: Challenge = {
  id: "w23-07",
  title: "Slices",
  difficulty: 3,
  prompt: `<p>A big store is easier to read in pieces. A <b>slice</b> is a function <code>(set, get) =&gt; ({ …state and actions })</code> in its own file; the store spreads all the slices into <b>one</b> object, so one hook gives access to everything and slices can call each other through <code>get()</code>.</p>
<p><code>cartSlice.js</code> is finished: its <code>addItem</code> also calls <code>get().openDrawer()</code>, an action of the UI slice. You write two files:</p>
<ol>
<li><code>uiSlice.js</code>: <code>createUiSlice(set, get)</code> returns <code>drawerOpen: false</code> and the actions <code>openDrawer()</code>, <code>closeDrawer()</code> and <code>toggleDrawer()</code>.</li>
<li><code>store.js</code>: <code>useBoundStore</code> is created from <b>both</b> slices, passing each one the arguments Zustand gives to the store function, and spreading the results into a single flat object.</li>
</ol>
<p>The page shows <b>Cart (n)</b>, an <b>Open cart</b> / <b>Close cart</b> button, and the <b>Cart drawer</b> dialog, which opens by itself when a product is added. Tests reset the store with <code>useBoundStore.setState(useBoundStore.getInitialState(), true)</code>.</p>`,
  hint: [
    "A slice's state and actions end up at the top level of the store: <code>useBoundStore((state) =&gt; state.items)</code> and <code>state.drawerOpen</code> live side by side.",
    "<code>create((...args) =&gt; ({ ...createCartSlice(...args), ...createUiSlice(...args) }))</code>: <code>args</code> is <code>[set, get, api]</code>.",
    "If a slice did not receive <code>get</code>, <code>get()</code> inside <code>addItem</code> would be <code>undefined()</code>. Pass all the arguments on.",
  ],
  files: {
    "store.js": storeStarter,
    "uiSlice.js": uiSliceStarter,
    "cartSlice.js": cartSlice,
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
import { useBoundStore } from "./store";
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const reset = () => useBoundStore.setState(useBoundStore.getInitialState(), true);
const s = () => useBoundStore.getState();
test("the store has the state and the actions of both slices", () => {
  reset();
  expect(s().items).toEqual([]);
  expect(s().drawerOpen).toBe(false);
  ["addItem", "removeItem", "openDrawer", "closeDrawer", "toggleDrawer"].forEach((name) => {
    expect(typeof s()[name]).toBe("function");
  });
});
test("the UI slice's actions", () => {
  reset();
  act(() => s().openDrawer());
  expect(s().drawerOpen).toBe(true);
  act(() => s().closeDrawer());
  expect(s().drawerOpen).toBe(false);
  act(() => s().toggleDrawer());
  expect(s().drawerOpen).toBe(true);
  act(() => s().toggleDrawer());
  expect(s().drawerOpen).toBe(false);
});
test("adding to the cart opens the drawer: one slice calls the other", () => {
  reset();
  act(() => s().addItem(phone));
  act(() => s().addItem(phone));
  expect(s().items).toEqual([{ ...phone, qty: 2 }]);
  expect(s().drawerOpen).toBe(true);
  expect(Object.keys(s()).filter((k) => typeof s()[k] !== "function").sort()).toEqual(["drawerOpen", "items"]);
});
test("the page: the drawer opens when a product is added", async () => {
  reset();
  render(<App />);
  expect(screen.queryByRole("dialog", { name: "Cart drawer" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Add Nova X1 Smartphone to cart" }));
  const drawer = screen.getByRole("dialog", { name: "Cart drawer" });
  expect(within(drawer).getByText("Nova X1 Smartphone × 1 · $699.00")).toBeInTheDocument();
  expect(screen.getByText("Cart (1)")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Close cart" }));
  expect(screen.queryByRole("dialog", { name: "Cart drawer" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Open cart" }));
  await user.click(screen.getByRole("button", { name: "Remove Nova X1 Smartphone" }));
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Hide drawer" }));
  expect(screen.queryByRole("dialog", { name: "Cart drawer" })).toBeNull();
});`,
  solutions: [
    {
      label: "spread the slices",
      files: {
        "uiSlice.js": uiSliceGood,
        "store.js": storeGood(`(...args) => ({
  ...createCartSlice(...args),
  ...createUiSlice(...args),
})`),
      },
      note: "All slices share the same <code>set</code> and <code>get</code>, which is what lets one slice read or call another. The spread produces a flat object; there is still a single store and a single hook.",
    },
    {
      label: "named arguments",
      files: {
        "uiSlice.js": uiSliceGood,
        "store.js": storeGood(`(set, get, api) => ({
  ...createCartSlice(set, get, api),
  ...createUiSlice(set, get, api),
})`),
      },
    },
  ],
  traps: [
    {
      label: "slices nested under a key",
      files: {
        "uiSlice.js": uiSliceGood,
        "store.js": storeGood(`(set, get) => ({
  cart: createCartSlice(set, get),
  ui: createUiSlice(set, get),
})`),
      },
    },
    {
      label: "get is not passed to the slices",
      files: {
        "uiSlice.js": uiSliceGood,
        "store.js": storeGood(`(set) => ({
  ...createCartSlice(set),
  ...createUiSlice(set),
})`),
      },
    },
  ],
  explain:
    "Zustand has no reducers or modules: a store is one object, and \"slices\" are just a way to build that object from functions in separate files. They share one <code>set</code> and <code>get</code>, so they live in the same state, and one hook subscribes to all of it (with selectors, a component still re-renders only for what it reads). For unrelated state, several small stores are often simpler than one big one.",
};
