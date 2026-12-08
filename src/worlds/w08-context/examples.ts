import type { Examples } from "../types";

export const examples: Examples = {
  drilling: `function ThemedButton({ theme, children }) {
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white";
  return <button className={"rounded-lg px-3 py-1.5 " + styles}>{children}</button>;
}

function Toolbar({ theme }) {
  return (
    <div className="flex gap-2">
      <ThemedButton theme={theme}>Save</ThemedButton>
      <ThemedButton theme={theme}>Share</ThemedButton>
    </div>
  );
}

function Layout({ theme }) {
  return (
    <div className="p-6">
      <Toolbar theme={theme} />
    </div>
  );
}

export default function App() {
  return <Layout theme="dark" />;
}`,
  basic: `import { createContext, useContext } from "react";

const ThemeContext = createContext("light");

function ThemedButton({ children }) {
  const theme = useContext(ThemeContext);
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white";
  return <button className={"rounded-lg px-3 py-1.5 " + styles}>{children} ({theme})</button>;
}

function Toolbar() {
  return (
    <div className="flex gap-2">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <ThemeContext value="dark">
        <Toolbar />
      </ThemeContext>
      <Toolbar /> {/* no provider: uses the default, "light" */}
    </div>
  );
}`,
  provider: `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return (
    <button onClick={toggleTheme} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
      Switch to {theme === "light" ? "dark" : "light"} mode
    </button>
  );
}

function Page() {
  const { theme } = useContext(ThemeContext);
  return (
    <main className={(theme === "dark" ? "bg-slate-900 text-white" : "bg-white text-slate-900") + " space-y-3 p-6"}>
      <h1 className="text-xl font-bold">ShopVerse</h1>
      <ThemeToggle />
    </main>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  );
}`,
  customHook: `import { createContext, useContext, useState } from "react";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState({ name: "Aarav Sharma", tier: "Gold" });
  return <UserContext value={{ user, setUser }}>{children}</UserContext>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside <UserProvider>");
  return ctx;
}

function Greeting() {
  const { user } = useUser();
  return <p className="font-semibold">Welcome back, {user.name} ({user.tier} member)</p>;
}

export default function App() {
  return (
    <UserProvider>
      <div className="p-6">
        <Greeting />
      </div>
    </UserProvider>
  );
}`,
  reducer: `import { useReducer } from "react";

function counterReducer(state, action) {
  switch (action.type) {
    case "incremented":
      return { ...state, count: state.count + state.step };
    case "decremented":
      return { ...state, count: state.count - state.step };
    case "stepChanged":
      return { ...state, step: action.step };
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

export default function App() {
  const [state, dispatch] = useReducer(counterReducer, { count: 0, step: 1 });

  return (
    <div className="space-y-3 p-6">
      <p className="text-3xl font-bold">{state.count}</p>
      <div className="flex gap-2">
        <button onClick={() => dispatch({ type: "decremented" })} className="rounded-lg border border-slate-300 px-3 py-1">-</button>
        <button onClick={() => dispatch({ type: "incremented" })} className="rounded-lg bg-blue-600 px-3 py-1 text-white">+</button>
      </div>
      <label className="flex items-center gap-2 text-sm">
        Step
        <select
          value={state.step}
          onChange={(e) => dispatch({ type: "stepChanged", step: Number(e.target.value) })}
          className="rounded border border-slate-300 px-2 py-1"
        >
          <option value={1}>1</option>
          <option value={5}>5</option>
          <option value={10}>10</option>
        </select>
      </label>
    </div>
  );
}`,
  store: `import { createContext, useContext, useReducer } from "react";
import { products, formatPrice } from "shopverse";

function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const found = items.find((i) => i.id === action.product.id);
      if (found) return items.map((i) => (i.id === found.id ? { ...i, qty: i.qty + 1 } : i));
      const { id, name, price } = action.product;
      return [...items, { id, name, price, qty: 1 }];
    }
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

const CartContext = createContext(null);

function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const value = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    clear: () => dispatch({ type: "cleared" }),
  };
  return <CartContext value={value}>{children}</CartContext>;
}

function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

function Header() {
  const { count, total } = useCart();
  return (
    <header className="flex justify-between border-b border-slate-200 p-4">
      <b>ShopVerse</b>
      <span>Cart ({count}) · {formatPrice(total)}</span>
    </header>
  );
}

function ProductList() {
  const { add } = useCart();
  return (
    <ul className="space-y-2 p-4">
      {products.slice(0, 3).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
          {p.name}
          <button onClick={() => add(p)} className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white">Add</button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <ProductList />
    </CartProvider>
  );
}`,
  split: {
    norun: true,
    code: `const CartStateContext = createContext(null);    // changes often
const CartDispatchContext = createContext(null); // never changes

function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  return (
    <CartStateContext value={items}>
      <CartDispatchContext value={dispatch}>{children}</CartDispatchContext>
    </CartStateContext>
  );
}

// Reads only dispatch, so it does NOT re-render when the cart contents change
function AddButton({ product }) {
  const dispatch = useContext(CartDispatchContext);
  return <button onClick={() => dispatch({ type: "added", product })}>Add</button>;
}`,
  },
};
