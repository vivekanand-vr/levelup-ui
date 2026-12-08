import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 8
export const challenge: Challenge = {
  id: "w10-08",
  title: "Split the context",
  difficulty: 3,
  prompt: `<p>One <code>StoreContext</code> holds both the theme and the cart. Every <b>Cart: N</b> click re-renders <code>ThemeBadge</code>, which only cares about the theme.</p>
<p>Restructure the providers so that:</p>
<ul>
<li>Clicking the <b>Cart: N</b> button increases the count and does <b>not</b> re-render <code>ThemeBadge</code>.</li>
<li><b>Toggle theme</b> still switches <b>Theme: light</b> to <b>Theme: dark</b> (and that <i>should</i> re-render the badge).</li>
</ul>
<p>Keep the <code>console.log("render ThemeBadge")</code> line and the exported <code>StoreProvider</code>, <code>ThemeBadge</code>, <code>CartButton</code> and <code>ThemeToggle</code>.</p>`,
  hint: [
    "Create a <code>ThemeContext</code> and a <code>CartContext</code>. Each consumer reads only the one it needs.",
    "A provider value like <code>{{ theme, setTheme }}</code> is a new object whenever <code>StoreProvider</code> renders, which is every cart click. Memoize it with <code>useMemo(…, [theme])</code>, or give the theme its own provider component with its own state.",
  ],
  files: {
    "App.jsx": `import { createContext, useContext, useState } from "react";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [cartCount, setCartCount] = useState(0);
  const addToCart = () => setCartCount((c) => c + 1);
  return (
    <StoreContext.Provider value={{ theme, setTheme, cartCount, addToCart }}>
      {children}
    </StoreContext.Provider>
  );
}

export function ThemeBadge() {
  const { theme } = useContext(StoreContext);
  console.log("render ThemeBadge");
  return <p className="text-sm text-slate-500">Theme: {theme}</p>;
}

export function CartButton() {
  const { cartCount, addToCart } = useContext(StoreContext);
  return <button onClick={addToCart} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Cart: {cartCount}</button>;
}

export function ThemeToggle() {
  const { theme, setTheme } = useContext(StoreContext);
  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")} className="rounded-lg border border-slate-300 px-4 py-2">
      Toggle theme
    </button>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <div className="flex items-center gap-3 p-6">
        <ThemeBadge />
        <CartButton />
        <ThemeToggle />
      </div>
    </StoreProvider>
  );
}
`,
  },
  tests: `
const badgeRenders = () => logs.filter((l) => l.text === "render ThemeBadge").length;
test("the cart button counts", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Cart: 0" }));
  await user.click(screen.getByRole("button", { name: "Cart: 1" }));
  expect(screen.getByRole("button", { name: "Cart: 2" })).toBeInTheDocument();
});
test("cart clicks do not re-render ThemeBadge", async () => {
  render(<App />);
  expect(badgeRenders()).toBe(1);
  for (let i = 0; i < 3; i++) await user.click(screen.getByRole("button", { name: /^Cart:/ }));
  expect(screen.getByRole("button", { name: "Cart: 3" })).toBeInTheDocument();
  expect(badgeRenders()).toBe(1);
});
test("the theme toggle still works", async () => {
  render(<App />);
  expect(screen.getByText("Theme: light")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Toggle theme" }));
  expect(screen.getByText("Theme: dark")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "two contexts, memoized values",
      files: {
        "App.jsx": `import { createContext, useContext, useState, useMemo } from "react";

const ThemeContext = createContext(null);
const CartContext = createContext(null);

export function StoreProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [cartCount, setCartCount] = useState(0);

  const themeValue = useMemo(() => ({ theme, setTheme }), [theme]);
  const cartValue = useMemo(() => ({ cartCount, addToCart: () => setCartCount((c) => c + 1) }), [cartCount]);

  return (
    <ThemeContext.Provider value={themeValue}>
      <CartContext.Provider value={cartValue}>{children}</CartContext.Provider>
    </ThemeContext.Provider>
  );
}

export function ThemeBadge() {
  const { theme } = useContext(ThemeContext);
  console.log("render ThemeBadge");
  return <p className="text-sm text-slate-500">Theme: {theme}</p>;
}

export function CartButton() {
  const { cartCount, addToCart } = useContext(CartContext);
  return <button onClick={addToCart} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Cart: {cartCount}</button>;
}

export function ThemeToggle() {
  const { theme, setTheme } = useContext(ThemeContext);
  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")} className="rounded-lg border border-slate-300 px-4 py-2">
      Toggle theme
    </button>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <div className="flex items-center gap-3 p-6">
        <ThemeBadge />
        <CartButton />
        <ThemeToggle />
      </div>
    </StoreProvider>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { createContext, useContext, useState, useMemo, type ReactNode } from "react";

type Theme = "light" | "dark";
type ThemeValue = { theme: Theme; setTheme: (t: Theme) => void };
type CartValue = { cartCount: number; addToCart: () => void };

const ThemeContext = createContext<ThemeValue | null>(null);
const CartContext = createContext<CartValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [cartCount, setCartCount] = useState(0);

  const themeValue = useMemo(() => ({ theme, setTheme }), [theme]);
  const cartValue = useMemo(() => ({ cartCount, addToCart: () => setCartCount((c) => c + 1) }), [cartCount]);

  return (
    <ThemeContext.Provider value={themeValue}>
      <CartContext.Provider value={cartValue}>{children}</CartContext.Provider>
    </ThemeContext.Provider>
  );
}

export function ThemeBadge() {
  const { theme } = useContext(ThemeContext)!;
  console.log("render ThemeBadge");
  return <p className="text-sm text-slate-500">Theme: {theme}</p>;
}

export function CartButton() {
  const { cartCount, addToCart } = useContext(CartContext)!;
  return <button onClick={addToCart} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Cart: {cartCount}</button>;
}

export function ThemeToggle() {
  const { theme, setTheme } = useContext(ThemeContext)!;
  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")} className="rounded-lg border border-slate-300 px-4 py-2">
      Toggle theme
    </button>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <div className="flex items-center gap-3 p-6">
        <ThemeBadge />
        <CartButton />
        <ThemeToggle />
      </div>
    </StoreProvider>
  );
}
`,
      },
      note: "Splitting alone isn't enough: without <code>useMemo</code>, <code>{ theme, setTheme }</code> would be a new object on every cart click and the badge would still re-render. The <code>!</code> in the TypeScript version asserts the context isn't <code>null</code> (World 8 shows a safer custom-hook version).",
    },
    {
      label: "one provider component per concern",
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);
const CartContext = createContext(null);

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

function CartProvider({ children }) {
  const [cartCount, setCartCount] = useState(0);
  return (
    <CartContext.Provider value={{ cartCount, addToCart: () => setCartCount((c) => c + 1) }}>
      {children}
    </CartContext.Provider>
  );
}

export function StoreProvider({ children }) {
  return (
    <ThemeProvider>
      <CartProvider>{children}</CartProvider>
    </ThemeProvider>
  );
}

export function ThemeBadge() {
  const { theme } = useContext(ThemeContext);
  console.log("render ThemeBadge");
  return <p className="text-sm text-slate-500">Theme: {theme}</p>;
}

export function CartButton() {
  const { cartCount, addToCart } = useContext(CartContext);
  return <button onClick={addToCart} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Cart: {cartCount}</button>;
}

export function ThemeToggle() {
  const { theme, setTheme } = useContext(ThemeContext);
  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")} className="rounded-lg border border-slate-300 px-4 py-2">
      Toggle theme
    </button>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <div className="flex items-center gap-3 p-6">
        <ThemeBadge />
        <CartButton />
        <ThemeToggle />
      </div>
    </StoreProvider>
  );
}
`,
      },
      note: "Here no memoization is needed: a cart click re-renders only <code>CartProvider</code>. <code>ThemeProvider</code> doesn't render at all, so its inline value object is never recreated.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);
const CartContext = createContext(null);

export function StoreProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [cartCount, setCartCount] = useState(0);
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <CartContext.Provider value={{ cartCount, addToCart: () => setCartCount((c) => c + 1) }}>{children}</CartContext.Provider>
    </ThemeContext.Provider>
  );
}
export function ThemeBadge() {
  const { theme } = useContext(ThemeContext);
  console.log("render ThemeBadge");
  return <p>Theme: {theme}</p>;
}
export function CartButton() {
  const { cartCount, addToCart } = useContext(CartContext);
  return <button onClick={addToCart}>Cart: {cartCount}</button>;
}
export function ThemeToggle() {
  const { theme, setTheme } = useContext(ThemeContext);
  return <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>Toggle theme</button>;
}
export default function App() {
  return <StoreProvider><ThemeBadge /><CartButton /><ThemeToggle /></StoreProvider>;
}
`,
      },
    },
  ],
};
