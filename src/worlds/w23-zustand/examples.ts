import type { Examples } from "../types";

export const examples: Examples = {
  counter: `import { create } from "zustand";

// The store lives at module level. create() returns a hook.
const useCounter = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  reset: () => set({ count: 0 }),
}));

// No Provider: any component can call the hook
function Display() {
  const count = useCounter((state) => state.count);
  return <p className="text-xl font-bold">Count: {count}</p>;
}

function Buttons() {
  const increment = useCounter((state) => state.increment);
  const reset = useCounter((state) => state.reset);
  return (
    <div className="flex gap-2">
      <button onClick={increment} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">+1</button>
      <button onClick={reset} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">Reset</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <Display />
      <Buttons />
    </div>
  );
}
`,

  selectors: `import { create } from "zustand";
import { useShallow } from "zustand/shallow";

const useStore = create((set) => ({
  items: [{ name: "Mouse", price: 29, qty: 2 }],
  theme: "light",
  toggleTheme: () => set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),
}));

let renders = { whole: 0, shallow: 0, number: 0 };

// BAD: no selector, so the component re-renders on EVERY change of the store
function Whole() {
  useStore();
  renders.whole++;
  return <p>Whole store: rendered {renders.whole} times</p>;
}

// GOOD: a selector that returns a number. Numbers are compared by value
function Number_() {
  const count = useStore((s) => s.items.reduce((n, i) => n + i.qty, 0));
  renders.number++;
  return <p>Item count ({count}): rendered {renders.number} times</p>;
}

// GOOD: an object, but compared field by field with useShallow
function Shallow() {
  const { count, total } = useStore(
    useShallow((s) => ({
      count: s.items.reduce((n, i) => n + i.qty, 0),
      total: s.items.reduce((t, i) => t + i.price * i.qty, 0),
    })),
  );
  renders.shallow++;
  return <p>Summary ({count} items, \${total}): rendered {renders.shallow} times</p>;
}

export default function App() {
  const toggleTheme = useStore((s) => s.toggleTheme);
  return (
    <div className="space-y-2 p-6">
      <button
        onClick={toggleTheme}
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white"
      >
        Toggle theme (the cart does not change)
      </button>
      <Whole />
      <Number_ />
      <Shallow />
    </div>
  );
}
`,

  cart: `import { create } from "zustand";

const useCart = create((set, get) => ({
  items: [],
  add: (name, price) =>
    set((state) => {
      const line = state.items.find((i) => i.name === name);
      if (line) return { items: state.items.map((i) => (i.name === name ? { ...i, qty: i.qty + 1 } : i)) };
      return { items: [...state.items, { name, price, qty: 1 }] };
    }),
  clear: () => set({ items: [] }),
  // Derived data: a function over get(), nothing to keep in sync
  total: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
}));

export default function App() {
  const items = useCart((s) => s.items);
  const total = useCart((s) => s.total());
  const add = useCart((s) => s.add);
  const clear = useCart((s) => s.clear);
  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        <button onClick={() => add("Mouse", 29)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Add mouse</button>
        <button onClick={() => add("Keyboard", 89)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Add keyboard</button>
        <button onClick={clear} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">Clear</button>
      </div>
      <ul>
        {items.map((i) => <li key={i.name}>{i.name} × {i.qty}</li>)}
      </ul>
      <p className="font-semibold">Total: \${total}</p>
    </div>
  );
}
`,

  async: `import { create } from "zustand";
import { fetchProducts } from "shopverse";

const useProducts = create((set) => ({
  items: [],
  status: "idle", // "idle" | "loading" | "succeeded" | "failed"
  error: null,
  load: async (category) => {
    set({ status: "loading", error: null });
    try {
      const { items } = await fetchProducts({ category });
      set({ items, status: "succeeded" });
    } catch (e) {
      set({ status: "failed", error: e.message });
    }
  },
}));

export default function App() {
  const { items, status, error, load } = useProducts();
  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        {["Phones", "Audio"].map((c) => (
          <button key={c} onClick={() => load(c)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">{c}</button>
        ))}
      </div>
      {status === "idle" && <p>Pick a category</p>}
      {status === "loading" && <p>Loading…</p>}
      {status === "failed" && <p role="alert">{error}</p>}
      {status === "succeeded" && <ul>{items.map((p) => <li key={p.id}>{p.name}</li>)}</ul>}
    </div>
  );
}
`,

  persist: `import { create } from "zustand";
import { persist } from "zustand/middleware";

const useNotes = create(
  persist(
    (set) => ({
      text: "",
      draftOpen: false, // interface state: not saved
      setText: (text) => set({ text }),
      toggleDraft: () => set((s) => ({ draftOpen: !s.draftOpen })),
    }),
    {
      name: "example-notes", // the localStorage key
      partialize: (state) => ({ text: state.text }), // what to save
    },
  ),
);

export default function App() {
  const text = useNotes((s) => s.text);
  const setText = useNotes((s) => s.setText);
  return (
    <div className="space-y-2 p-6">
      <label className="block text-sm font-medium">
        Note (saved in localStorage)
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5"
        />
      </label>
      <p className="text-sm text-slate-500">Reload the page: the text comes back.</p>
    </div>
  );
}
`,

  outside: `import { useEffect, useState } from "react";
import { create } from "zustand";

const useStore = create((set) => ({
  count: 0,
  increment: () => set((s) => ({ count: s.count + 1 })),
}));

// Plain JavaScript, no React: read, write and listen
function incrementFromOutside() {
  const { count, increment } = useStore.getState(); // read
  console.log("count was", count);
  increment();
  // or: useStore.setState({ count: 100 });          // write (merges, like set)
}

export default function App() {
  const count = useStore((s) => s.count);
  const [log, setLog] = useState([]);

  useEffect(() => {
    // subscribe returns the unsubscribe function: perfect for an effect cleanup
    return useStore.subscribe((state, prev) => {
      setLog((l) => [...l, prev.count + " → " + state.count]);
    });
  }, []);

  return (
    <div className="space-y-2 p-6">
      <p className="text-xl font-bold">Count: {count}</p>
      <button onClick={incrementFromOutside} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Increment from plain code</button>
      <ul className="text-sm text-slate-600">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </div>
  );
}
`,

  slices: {
    code: `import { create } from "zustand";

const createCartSlice = (set, get) => ({
  items: [],
  addItem: (product) => {
    set((state) => ({ items: [...state.items, product] }));
    get().openDrawer(); // a slice can call another one
  },
});

const createUiSlice = (set) => ({
  drawerOpen: false,
  openDrawer: () => set({ drawerOpen: true }),
});

// One store, one flat state object
export const useBoundStore = create((...args) => ({
  ...createCartSlice(...args),
  ...createUiSlice(...args),
}));
`,
    norun: true,
  },

  compare: {
    code: `// Context + useReducer (World 8): a Provider, a reducer, a dispatch function, a custom hook
const CartContext = createContext(null);
function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  return <CartContext.Provider value={{ state, dispatch }}>{children}</CartContext.Provider>;
}
const { state, dispatch } = useContext(CartContext);   // re-renders on ANY change of the value
dispatch({ type: "added", product });

// Redux Toolkit (World 14): a slice, a store, a Provider, useSelector / useDispatch
const cartSlice = createSlice({ name: "cart", initialState, reducers: { added(state, action) { … } } });
const items = useSelector((state) => state.cart.items);
dispatch(added(product));

// Zustand: a function and a hook. No Provider, no action types
const useCart = create((set) => ({ items: [], add: (product) => set((s) => ({ items: [...s.items, product] })) }));
const items = useCart((s) => s.items);
useCart.getState().add(product);
`,
    norun: true,
  },

  typed: {
    code: `import { create } from "zustand";

interface CartState {
  items: { id: number; name: string; qty: number }[];
  add: (product: { id: number; name: string }) => void;
}

// create<State>()(…): note the double parentheses
export const useCart = create<CartState>()((set) => ({
  items: [],
  add: (product) =>
    set((state) => ({ items: [...state.items, { id: product.id, name: product.name, qty: 1 }] })),
}));

// Selectors are typed from the state: this is a number
const count = useCart((s) => s.items.length);
`,
    ts: true,
    norun: true,
  },
};
