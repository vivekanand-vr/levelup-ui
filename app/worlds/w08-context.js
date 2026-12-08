RQ.world({
  id: 8,
  title: "Context & Reducers",
  icon: "share-2",
  tagline: "Share data across the whole app without prop drilling, and manage complex state with reducers.",
  keywords: ["createContext", "useContext", "<Context value>", "Provider", "custom hook", "useReducer", "dispatch", "action"],
  lesson: `
<p>As ShopVerse grows, many components need the same data: the colour theme, the signed-in customer, the shopping cart. Passing it down through every layer gets painful fast.
This world covers React's two tools for shared and complex state: <b>context</b> and <b>reducers</b>.</p>

<h2>1. The problem: prop drilling</h2>
<p>When a deeply nested component needs a value, every component in between has to accept it and pass it on, even if it doesn't use it:</p>
<div data-example="drilling"></div>
<p><code>Layout</code> and <code>Toolbar</code> don't care about <code>theme</code>; they only forward it. That's <b>prop drilling</b>. It makes refactoring painful: add a new consumer deep down and you edit every layer above it.</p>

<h2>2. Context: provide once, read anywhere below</h2>
<p>Context lets a parent make a value available to <b>every component inside it</b>, at any depth, without passing props. It takes three steps:</p>
<ol>
<li><b>Create</b> it, with a default value: <code>const ThemeContext = createContext("light");</code></li>
<li><b>Provide</b> a value around part of the tree: <code>&lt;ThemeContext value="dark"&gt; … &lt;/ThemeContext&gt;</code></li>
<li><b>Read</b> it in any component inside: <code>const theme = useContext(ThemeContext);</code></li>
</ol>
<div data-example="basic"></div>
<ul>
<li><code>useContext</code> returns the value of the <b>nearest</b> provider above the component. Providers can be nested; the inner one wins.</li>
<li>With no provider above, you get the <b>default value</b> passed to <code>createContext</code>.</li>
<li>When the provided value changes, <b>every component that reads that context re-renders</b>.</li>
</ul>
<div class="info"><b>Two ways to write the provider.</b> React 19 lets you render the context itself: <code>&lt;ThemeContext value="dark"&gt;</code>. Before React 19 you wrote <code>&lt;ThemeContext.Provider value="dark"&gt;</code>, which you'll see in most existing code and still works. React 19 also adds <code>use(ThemeContext)</code>, which reads context like <code>useContext</code> but may be called inside <code>if</code> statements.</div>

<h2>3. Context + state: a provider component</h2>
<p>Context only passes a value down. To make the value <i>change</i>, keep it in state in a component that renders the provider, and pass both the value and functions that update it:</p>
<div data-example="provider"></div>
<p>This "provider component" pattern (<code>ThemeProvider</code> wrapping <code>{children}</code>) keeps the state and its update functions in one place. Everything inside can read and change the theme.</p>

<h3>A custom hook with a helpful error</h3>
<p>Wrap <code>useContext</code> in a small hook. Consumers then don't need to import the context object, and you can catch a missing provider with a clear message instead of a mysterious <i>"Cannot read properties of null"</i>:</p>
<div data-example="customHook"></div>
<div class="tip">Create such contexts with <code>createContext(null)</code> (no sensible default), and let the hook throw when the value is <code>null</code>. A mistake then shows up immediately, at the exact place it happened.</div>

<h3>When to use context</h3>
<ul>
<li><b>Good fits:</b> theme, signed-in user, language and currency, a shopping cart: data that many components at different depths need.</li>
<li><b>Not a replacement for props.</b> If a value only goes down one or two levels, props are clearer. And often you can avoid drilling by passing components as <code>children</code> instead.</li>
<li><b>Performance:</b> every consumer re-renders when the value changes. Avoid putting fast-changing values (such as mouse position) in an app-wide context, and split rarely-changing data from often-changing data (section 6).</li>
</ul>

<h2>4. useReducer: state updates described as actions</h2>
<p>When state has several parts that change together, or the next state depends on <i>what happened</i>, scattered <code>setX</code> calls get messy. A <b>reducer</b> moves all the update logic into one pure function:</p>
<div data-example="reducer"></div>
<ul>
<li><code>const [state, dispatch] = useReducer(reducer, initialState)</code></li>
<li>Components <b>dispatch actions</b>, plain objects that describe what happened: <code>dispatch({ type: "added", product })</code>.</li>
<li>The reducer <code>(state, action) =&gt; newState</code> decides how the state changes. React calls it and re-renders with the result.</li>
<li><code>dispatch</code> is <b>stable</b>: it's the same function on every render, which makes it safe to pass down or put in context.</li>
</ul>
<div class="warn"><b>Reducers must be pure.</b> Don't mutate <code>state</code>, and don't fetch, use timers or read random values inside a reducer. Always return a <b>new</b> object or array. If you return the same object, even a changed one, React assumes nothing happened and skips the re-render. React may also call your reducer twice in development to catch impurities.</div>

<h3>Immutable update patterns</h3>
<table>
<tr><th>Goal</th><th>Arrays</th><th>Objects</th></tr>
<tr><td>Add</td><td><code>[...items, newItem]</code></td><td><code>{ ...obj, newKey: value }</code></td></tr>
<tr><td>Remove</td><td><code>items.filter((i) =&gt; i.id !== id)</code></td><td><code>const { key, ...rest } = obj</code></td></tr>
<tr><td>Update one</td><td><code>items.map((i) =&gt; i.id === id ? { ...i, qty: i.qty + 1 } : i)</code></td><td><code>{ ...obj, qty: obj.qty + 1 }</code></td></tr>
<tr><td>Avoid</td><td><code>push</code>, <code>splice</code>, <code>sort()</code> in place, <code>items[i] = …</code></td><td><code>obj.qty++</code>, <code>delete obj.key</code></td></tr>
</table>
<p>Name actions after <b>what happened</b> (<code>"added"</code>, <code>"removed"</code>), not what to do with the state. Throw on an unknown type: typos then fail loudly instead of silently doing nothing.</p>

<h3>useState or useReducer?</h3>
<table>
<tr><th></th><th>useState</th><th>useReducer</th></tr>
<tr><td>Best for</td><td>Independent, simple values</td><td>Related values and many kinds of updates</td></tr>
<tr><td>Update logic lives</td><td>In each event handler</td><td>In one reducer function</td></tr>
<tr><td>Testing</td><td>Through the component</td><td>The reducer is a plain function: test it directly</td></tr>
<tr><td>Code size</td><td>Less</td><td>More up front, simpler as features grow</td></tr>
</table>

<h2>5. Context + reducer: a global store</h2>
<p>Combine both: the reducer manages the state, and context shares it (plus the actions) with the whole app. This is a small, dependency-free version of what libraries like Redux and Zustand do.</p>
<div data-example="store"></div>

<h2>6. Splitting contexts to avoid re-renders</h2>
<p>A component re-renders when <i>any</i> context it reads changes. If buttons only need to <b>change</b> the cart, they shouldn't re-render every time the cart's <b>contents</b> change. Split the state and the actions into two contexts, and keep the actions value stable (a reducer's <code>dispatch</code> already is):</p>
<div data-example="split"></div>

<div class="ts-note"><p>Type the context value and allow <code>null</code> when there's no sensible default: <code>const AuthContext = createContext&lt;AuthValue | null&gt;(null)</code>. The custom hook then narrows it away: <code>if (!ctx) throw …; return ctx;</code> returns <code>AuthValue</code>.
Describe reducer actions as a <b>discriminated union</b>: <code>type Action = { type: "added"; product: Product } | { type: "removed"; id: number } | { type: "cleared" }</code>. Inside <code>switch (action.type)</code>, TypeScript then knows which fields each case has.
<code>dispatch</code> is typed as <code>Dispatch&lt;Action&gt;</code> (import the type from <code>"react"</code>).</p></div>
`,
  examples: {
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
  },
  challenges: [
    {
      id: "w8-01",
      title: "No more prop drilling",
      difficulty: 2,
      prompt: `<p><code>ThemedButton</code> currently has its theme hard-coded to <code>"light"</code>. Make it <b>read the theme from <code>ThemeContext</code></b>, and make <code>App</code> provide the value <code>"dark"</code> so both toolbar buttons show <b>Save (dark)</b> and <b>Share (dark)</b>.</p>
<p>Don't add a <code>theme</code> prop: the tests render <code>ThemedButton</code> inside their own providers.</p>`,
      hint: ["Inside <code>ThemedButton</code>: <code>const theme = useContext(ThemeContext);</code>", "In <code>App</code>: <code>return &lt;ThemeContext value=\"dark\"&gt;&lt;Toolbar /&gt;&lt;/ThemeContext&gt;;</code>"],
      files: {
        "App.jsx": `import { createContext } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children }) {
  const theme = "light"; // TODO: read the theme from ThemeContext
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  // TODO: provide "dark" to everything inside
  return <Toolbar />;
}
`,
      },
      tests: `
test("App's buttons use the dark theme", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Save (dark)" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Share (dark)" })).toBeInTheDocument();
});
test("ThemedButton reads the nearest provider", () => {
  const { ThemeContext, ThemedButton } = mod;
  render(
    <ThemeContext.Provider value="dark">
      <ThemedButton>Buy</ThemedButton>
    </ThemeContext.Provider>
  );
  expect(screen.getByRole("button", { name: "Buy (dark)" })).toBeInTheDocument();
});
test("without a provider it falls back to light", () => {
  render(<mod.ThemedButton>Buy</mod.ThemedButton>);
  expect(screen.getByRole("button", { name: "Buy (light)" })).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { createContext, useContext } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children }) {
  const theme = useContext(ThemeContext);
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return (
    <ThemeContext value="dark">
      <Toolbar />
    </ThemeContext>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { createContext, useContext } from "react";
import type { ReactNode } from "react";

type Theme = "light" | "dark";

export const ThemeContext = createContext<Theme>("light");

export function ThemedButton({ children }: { children: ReactNode }) {
  const theme = useContext(ThemeContext);
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return (
    <ThemeContext value="dark">
      <Toolbar />
    </ThemeContext>
  );
}
`,
          },
          note: "<code>Toolbar</code> didn't change at all: that's the point of context. <code>createContext&lt;Theme&gt;</code> makes TypeScript reject any value other than <code>\"light\"</code> or <code>\"dark\"</code>.",
        },
        {
          label: "the classic Provider",
          files: {
            "App.jsx": `import { createContext, useContext } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children }) {
  const theme = useContext(ThemeContext);
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Toolbar />
    </ThemeContext.Provider>
  );
}
`,
          },
          note: "<code>&lt;ThemeContext.Provider&gt;</code> is the pre-React-19 syntax. It means exactly the same thing.",
        },
        {
          label: "use() (React 19)",
          files: {
            "App.jsx": `import { createContext, use } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children }) {
  const theme = use(ThemeContext);
  const styles = theme === "dark" ? "bg-slate-800 text-white" : "border border-slate-300 bg-white text-slate-900";
  return (
    <button className={"rounded-lg px-3 py-1.5 font-medium " + styles}>
      {children} ({theme})
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-2 p-4">
      <ThemedButton>Save</ThemedButton>
      <ThemedButton>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return (
    <ThemeContext value="dark">
      <Toolbar />
    </ThemeContext>
  );
}
`,
          },
          note: "<code>use(Context)</code> reads context like <code>useContext</code>, and unlike hooks it may also be called inside conditions and loops.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { createContext } from "react";

export const ThemeContext = createContext("light");

export function ThemedButton({ children, theme = "light" }) {
  return <button>{children} ({theme})</button>;
}

function Toolbar({ theme }) {
  return (
    <div>
      <ThemedButton theme={theme}>Save</ThemedButton>
      <ThemedButton theme={theme}>Share</ThemedButton>
    </div>
  );
}

export default function App() {
  return <Toolbar theme="dark" />;
}
`,
          },
        },
      ],
    },
    {
      id: "w8-02",
      title: "A sensible default",
      difficulty: 1,
      prompt: `<p><code>Greeting</code> shows a greeting in the language from <code>LanguageContext</code>: <b>Hello</b> (<code>"en"</code>), <b>Hej</b> (<code>"sv"</code>) or <b>Namaste</b> (<code>"hi"</code>), followed by <b>, shopper!</b></p>
<p>The first greeting in <code>App</code> has no provider above it, so it shows only ", shopper!". Make English the language used when there's no provider, so it shows <b>Hello, shopper!</b>, without wrapping it in a provider.</p>`,
      hint: "The argument of <code>createContext(…)</code> is the value components get when no provider is above them.",
      files: {
        "App.jsx": `import { createContext, useContext } from "react";

export const LanguageContext = createContext();

const greetings = { en: "Hello", sv: "Hej", hi: "Namaste" };

export function Greeting() {
  const lang = useContext(LanguageContext);
  return <p className="text-xl font-semibold">{greetings[lang]}, shopper!</p>;
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <Greeting />
      <LanguageContext value="sv">
        <Greeting />
      </LanguageContext>
    </div>
  );
}
`,
      },
      tests: `
test("without a provider the greeting is in English", () => {
  render(<mod.Greeting />);
  expect(screen.getByText("Hello, shopper!")).toBeInTheDocument();
});
test("App shows the English and the Swedish greeting", () => {
  render(<App />);
  expect(screen.getByText("Hello, shopper!")).toBeInTheDocument();
  expect(screen.getByText("Hej, shopper!")).toBeInTheDocument();
});
test("a provider still overrides the default", () => {
  const { LanguageContext, Greeting } = mod;
  render(<LanguageContext.Provider value="hi"><Greeting /></LanguageContext.Provider>);
  expect(screen.getByText("Namaste, shopper!")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { createContext, useContext } from "react";

export const LanguageContext = createContext("en");

const greetings = { en: "Hello", sv: "Hej", hi: "Namaste" };

export function Greeting() {
  const lang = useContext(LanguageContext);
  return <p className="text-xl font-semibold">{greetings[lang]}, shopper!</p>;
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <Greeting />
      <LanguageContext value="sv">
        <Greeting />
      </LanguageContext>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { createContext, useContext } from "react";

type Lang = "en" | "sv" | "hi";

export const LanguageContext = createContext<Lang>("en");

const greetings: Record<Lang, string> = { en: "Hello", sv: "Hej", hi: "Namaste" };

export function Greeting() {
  const lang = useContext(LanguageContext);
  return <p className="text-xl font-semibold">{greetings[lang]}, shopper!</p>;
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <Greeting />
      <LanguageContext value="sv">
        <Greeting />
      </LanguageContext>
    </div>
  );
}
`,
          },
          note: "The default is only used when there's <i>no</i> provider above. It isn't a fallback for a provider whose value is <code>undefined</code>.",
        },
        {
          label: "fallback in the component",
          files: {
            "App.jsx": `import { createContext, useContext } from "react";

export const LanguageContext = createContext();

const greetings = { en: "Hello", sv: "Hej", hi: "Namaste" };

export function Greeting() {
  const lang = useContext(LanguageContext) ?? "en";
  return <p className="text-xl font-semibold">{greetings[lang]}, shopper!</p>;
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <Greeting />
      <LanguageContext value="sv">
        <Greeting />
      </LanguageContext>
    </div>
  );
}
`,
          },
          note: "This also works, but every consumer has to remember the fallback. Putting the default in <code>createContext</code> keeps it in one place.",
        },
      ],
    },
    {
      id: "w8-03",
      title: "A theme switch for the whole store",
      difficulty: 2,
      prompt: `<p>Everything is wired up except <code>ThemeProvider</code>, which always provides <code>"light"</code> and a <code>toggleTheme</code> that does nothing. Make it keep the theme in state and provide <code>{ theme, toggleTheme }</code>, where <code>toggleTheme</code> switches between <code>"light"</code> and <code>"dark"</code>.</p>
<p>Result: the header button reads <b>Switch to dark mode</b> or <b>Switch to light mode</b>, and the <code>&lt;main&gt;</code> element gets the class <code>dark</code> in dark mode.</p>`,
      hint: ["<code>const [theme, setTheme] = useState(\"light\");</code>", "<code>const toggleTheme = () =&gt; setTheme((t) =&gt; (t === \"light\" ? \"dark\" : \"light\"));</code>"],
      files: {
        "App.jsx": `import { createContext, useContext } from "react";

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // TODO: keep the theme in state and provide { theme, toggleTheme }
  const value = { theme: "light", toggleTheme: () => {} };
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return (
    <button onClick={toggleTheme} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600">
      {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    </button>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
      <b>ShopVerse</b>
      <ThemeToggle />
    </header>
  );
}

export function Page() {
  const { theme } = useContext(ThemeContext);
  return (
    <main className={(theme === "dark" ? "dark bg-slate-900 text-white" : "bg-white text-slate-900") + " min-h-screen"}>
      <Header />
      <p className="p-4">Today's deals are waiting for you.</p>
    </main>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  );
}
`,
      },
      tests: `
test("starts in light mode", () => {
  render(<App />);
  expect(screen.getByRole("main")).not.toHaveClass("dark");
  expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeInTheDocument();
});
test("the header button switches to dark mode", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  expect(screen.getByRole("main")).toHaveClass("dark");
  expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
});
test("clicking again goes back to light", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
  expect(screen.getByRole("main")).not.toHaveClass("dark");
});
test("any component inside the provider can toggle", async () => {
  const { ThemeProvider, ThemeContext } = mod;
  function Probe() {
    const { theme, toggleTheme } = React.useContext(ThemeContext);
    return <button onClick={toggleTheme}>Theme is {theme}</button>;
  }
  render(<ThemeProvider><Probe /></ThemeProvider>);
  await user.click(screen.getByRole("button", { name: "Theme is light" }));
  expect(screen.getByRole("button", { name: "Theme is dark" })).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { createContext, useContext, useState } from "react";

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return (
    <button onClick={toggleTheme} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600">
      {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    </button>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
      <b>ShopVerse</b>
      <ThemeToggle />
    </header>
  );
}

export function Page() {
  const { theme } = useContext(ThemeContext);
  return (
    <main className={(theme === "dark" ? "dark bg-slate-900 text-white" : "bg-white text-slate-900") + " min-h-screen"}>
      <Header />
      <p className="p-4">Today's deals are waiting for you.</p>
    </main>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

type Theme = "light" | "dark";
type ThemeValue = { theme: Theme; toggleTheme: () => void };

export const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

function useThemeValue(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("Missing <ThemeProvider>");
  return ctx;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useThemeValue();
  return (
    <button onClick={toggleTheme} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600">
      {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    </button>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
      <b>ShopVerse</b>
      <ThemeToggle />
    </header>
  );
}

export function Page() {
  const { theme } = useThemeValue();
  return (
    <main className={(theme === "dark" ? "dark bg-slate-900 text-white" : "bg-white text-slate-900") + " min-h-screen"}>
      <Header />
      <p className="p-4">Today's deals are waiting for you.</p>
    </main>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  );
}
`,
          },
          note: "The state lives in the provider; the context just carries it down together with the function that changes it. Adding the <code>dark</code> class also turns on every Tailwind <code>dark:</code> utility inside <code>&lt;main&gt;</code>.",
        },
        {
          label: "a one-line reducer",
          files: {
            "App.jsx": `import { createContext, useContext, useReducer } from "react";

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, toggleTheme] = useReducer((t) => (t === "light" ? "dark" : "light"), "light");
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return (
    <button onClick={() => toggleTheme()} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600">
      {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    </button>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
      <b>ShopVerse</b>
      <ThemeToggle />
    </header>
  );
}

export function Page() {
  const { theme } = useContext(ThemeContext);
  return (
    <main className={(theme === "dark" ? "dark bg-slate-900 text-white" : "bg-white text-slate-900") + " min-h-screen"}>
      <Header />
      <p className="p-4">Today's deals are waiting for you.</p>
    </main>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  );
}
`,
          },
          note: "A reducer that ignores its action is a neat toggle: <code>dispatch()</code> flips the value. As a bonus, <code>dispatch</code> is stable across renders.",
        },
      ],
    },
    {
      id: "w8-04",
      title: "Fail loudly outside the provider",
      difficulty: 2,
      prompt: `<p><code>useTheme()</code> is the hook every component uses to read the theme. Used outside a <code>&lt;ThemeProvider&gt;</code>, it returns <code>null</code> and the app crashes later with a confusing <i>"Cannot read properties of null"</i>.</p>
<p>Make <code>useTheme</code> throw an <code>Error</code> with exactly this message when there's no provider: <b>useTheme must be used inside &lt;ThemeProvider&gt;</b>. Inside a provider it keeps returning <code>{ theme, setTheme }</code>.</p>`,
      hint: "<code>const ctx = useContext(ThemeContext); if (!ctx) throw new Error(\"…\"); return ctx;</code>",
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  // TODO: throw a helpful error when there's no ThemeProvider above
  return useContext(ThemeContext);
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">Theme: {theme}</span>;
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <ThemeBadge />
      </div>
    </ThemeProvider>
  );
}
`,
      },
      tests: `
test("works inside the provider", () => {
  render(<App />);
  expect(screen.getByText("Theme: light")).toBeInTheDocument();
});
test("outside a provider it throws the helpful error", () => {
  let error = null;
  try { render(<mod.ThemeBadge />); } catch (e) { error = e; }
  expect(error && error.message).toBe("useTheme must be used inside <ThemeProvider>");
});
test("setTheme from the hook still works", async () => {
  const { ThemeProvider, useTheme, ThemeBadge } = mod;
  function Dark() {
    const { setTheme } = useTheme();
    return <button onClick={() => setTheme("dark")}>Go dark</button>;
  }
  render(<ThemeProvider><ThemeBadge /><Dark /></ThemeProvider>);
  await user.click(screen.getByRole("button", { name: "Go dark" }));
  expect(screen.getByText("Theme: dark")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">Theme: {theme}</span>;
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <ThemeBadge />
      </div>
    </ThemeProvider>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { createContext, useContext, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

type Theme = "light" | "dark";
type ThemeValue = { theme: Theme; setTheme: Dispatch<SetStateAction<Theme>> };

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx; // TypeScript now knows ctx is not null
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">Theme: {theme}</span>;
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <ThemeBadge />
      </div>
    </ThemeProvider>
  );
}
`,
          },
          note: "In TypeScript this pattern also removes <code>null</code> from the type, so callers never need <code>?.</code>. <code>Dispatch&lt;SetStateAction&lt;Theme&gt;&gt;</code> is the exact type of a <code>useState</code> setter.",
        },
        {
          label: "use() inside the hook",
          files: {
            "App.jsx": `import { createContext, use, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  const ctx = use(ThemeContext);
  if (ctx === null) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return ctx;
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">Theme: {theme}</span>;
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <ThemeBadge />
      </div>
    </ThemeProvider>
  );
}
`,
          },
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  return useContext(ThemeContext) ?? { theme: "light", setTheme() {} };
}

export function ThemeBadge() {
  const { theme } = useTheme();
  return <span>Theme: {theme}</span>;
}

export default function App() {
  return <ThemeProvider><ThemeBadge /></ThemeProvider>;
}
`,
          },
        },
      ],
      explain: "Quietly returning a fake value (the trap) hides the bug: the theme simply never changes and nobody knows why. A thrown error points straight at the component that's in the wrong place.",
    },
    {
      id: "w8-05",
      title: "Stock counter with a reducer",
      difficulty: 2,
      prompt: `<p>The warehouse screen already uses <code>useReducer(stockReducer, { qty: 10 })</code>, but <code>stockReducer</code> ignores every action. Implement it:</p>
<ul>
<li><code>{ type: "increment" }</code> adds 1.</li>
<li><code>{ type: "decrement" }</code> subtracts 1, but never goes below <b>0</b>.</li>
<li><code>{ type: "set", qty }</code> sets the quantity.</li>
<li>Any other type throws <code>new Error("Unknown action: " + action.type)</code>.</li>
</ul>
<p>Always return a <b>new</b> object and never change the old one.</p>`,
      hint: ["Use <code>switch (action.type) { case \"increment\": return { ...state, qty: state.qty + 1 }; … }</code>.", "Never below zero: <code>Math.max(0, state.qty - 1)</code>."],
      files: {
        "App.jsx": `import { useReducer } from "react";

export function stockReducer(state, action) {
  // TODO: handle "increment", "decrement" (never below 0) and "set" ({ type: "set", qty })
  // Unknown action types should throw new Error("Unknown action: " + action.type)
  return state;
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });

  return (
    <div className="flex items-center gap-3 p-6">
      <button
        aria-label="Decrease stock"
        onClick={() => dispatch({ type: "decrement" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        -
      </button>
      <p className="w-28 text-center font-semibold">In stock: {state.qty}</p>
      <button
        aria-label="Increase stock"
        onClick={() => dispatch({ type: "increment" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        +
      </button>
      <button
        onClick={() => dispatch({ type: "set", qty: 0 })}
        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white"
      >
        Mark sold out
      </button>
    </div>
  );
}
`,
      },
      tests: `
const reduce = (...a) => mod.stockReducer(...a);
test("increment returns a new object with qty + 1", () => {
  const before = Object.freeze({ qty: 10 });
  const after = reduce(before, { type: "increment" });
  expect(after).toEqual({ qty: 11 });
  expect(after === before).toBe(false);
});
test("decrement never goes below 0", () => {
  expect(reduce(Object.freeze({ qty: 1 }), { type: "decrement" })).toEqual({ qty: 0 });
  expect(reduce(Object.freeze({ qty: 0 }), { type: "decrement" })).toEqual({ qty: 0 });
});
test("set replaces the quantity", () => {
  expect(reduce(Object.freeze({ qty: 10 }), { type: "set", qty: 4 })).toEqual({ qty: 4 });
});
test("unknown actions throw", () => {
  let error = null;
  try { reduce({ qty: 1 }, { type: "explode" }); } catch (e) { error = e; }
  expect(error && error.message).toBe("Unknown action: explode");
});
test("the buttons update the screen", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Increase stock" }));
  await user.click(screen.getByRole("button", { name: "Increase stock" }));
  expect(screen.getByText("In stock: 12")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Mark sold out" }));
  expect(screen.getByText("In stock: 0")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Decrease stock" }));
  expect(screen.getByText("In stock: 0")).toBeInTheDocument();
});`,
      solutions: [
        {
          label: "switch",
          files: {
            "App.jsx": `import { useReducer } from "react";

export function stockReducer(state, action) {
  switch (action.type) {
    case "increment":
      return { ...state, qty: state.qty + 1 };
    case "decrement":
      return { ...state, qty: Math.max(0, state.qty - 1) };
    case "set":
      return { ...state, qty: action.qty };
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });

  return (
    <div className="flex items-center gap-3 p-6">
      <button
        aria-label="Decrease stock"
        onClick={() => dispatch({ type: "decrement" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        -
      </button>
      <p className="w-28 text-center font-semibold">In stock: {state.qty}</p>
      <button
        aria-label="Increase stock"
        onClick={() => dispatch({ type: "increment" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        +
      </button>
      <button
        onClick={() => dispatch({ type: "set", qty: 0 })}
        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white"
      >
        Mark sold out
      </button>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useReducer } from "react";

type StockState = { qty: number };
type StockAction =
  | { type: "increment" }
  | { type: "decrement" }
  | { type: "set"; qty: number };

export function stockReducer(state: StockState, action: StockAction): StockState {
  switch (action.type) {
    case "increment":
      return { ...state, qty: state.qty + 1 };
    case "decrement":
      return { ...state, qty: Math.max(0, state.qty - 1) };
    case "set":
      return { ...state, qty: action.qty }; // TypeScript knows "set" actions have qty
    default:
      throw new Error("Unknown action: " + (action as { type: string }).type);
  }
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });

  return (
    <div className="flex items-center gap-3 p-6">
      <button
        aria-label="Decrease stock"
        onClick={() => dispatch({ type: "decrement" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        -
      </button>
      <p className="w-28 text-center font-semibold">In stock: {state.qty}</p>
      <button
        aria-label="Increase stock"
        onClick={() => dispatch({ type: "increment" })}
        className="h-9 w-9 rounded-lg border border-slate-300"
      >
        +
      </button>
      <button
        onClick={() => dispatch({ type: "set", qty: 0 })}
        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white"
      >
        Mark sold out
      </button>
    </div>
  );
}
`,
          },
          note: "Spreading <code>...state</code> first keeps any other fields when more are added later. The discriminated union lets TypeScript check every <code>dispatch</code> call.",
        },
        {
          label: "a lookup table of handlers",
          files: {
            "App.jsx": `import { useReducer } from "react";

const handlers = {
  increment: (state) => ({ ...state, qty: state.qty + 1 }),
  decrement: (state) => ({ ...state, qty: Math.max(0, state.qty - 1) }),
  set: (state, action) => ({ ...state, qty: action.qty }),
};

export function stockReducer(state, action) {
  const handle = handlers[action.type];
  if (!handle) throw new Error("Unknown action: " + action.type);
  return handle(state, action);
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });

  return (
    <div className="flex items-center gap-3 p-6">
      <button aria-label="Decrease stock" onClick={() => dispatch({ type: "decrement" })} className="h-9 w-9 rounded-lg border border-slate-300">-</button>
      <p className="w-28 text-center font-semibold">In stock: {state.qty}</p>
      <button aria-label="Increase stock" onClick={() => dispatch({ type: "increment" })} className="h-9 w-9 rounded-lg border border-slate-300">+</button>
      <button onClick={() => dispatch({ type: "set", qty: 0 })} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white">
        Mark sold out
      </button>
    </div>
  );
}
`,
          },
          note: "An object of small functions instead of a <code>switch</code>. Same behaviour; some teams find it easier to scan.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useReducer } from "react";

export function stockReducer(state, action) {
  if (action.type === "increment") state.qty += 1;
  else if (action.type === "decrement") state.qty = Math.max(0, state.qty - 1);
  else if (action.type === "set") state.qty = action.qty;
  else throw new Error("Unknown action: " + action.type);
  return state;
}

export default function App() {
  const [state, dispatch] = useReducer(stockReducer, { qty: 10 });
  return (
    <div>
      <button aria-label="Decrease stock" onClick={() => dispatch({ type: "decrement" })}>-</button>
      <p>In stock: {state.qty}</p>
      <button aria-label="Increase stock" onClick={() => dispatch({ type: "increment" })}>+</button>
      <button onClick={() => dispatch({ type: "set", qty: 0 })}>Mark sold out</button>
    </div>
  );
}
`,
          },
        },
      ],
      explain: "The trap mutates <code>state</code> and returns the same object. React compares old and new state with <code>Object.is</code>: same object means \"nothing changed\", so the screen never updates.",
    },
    {
      id: "w8-06",
      title: "Wishlist reducer",
      difficulty: 2,
      prompt: `<p>The wishlist UI is finished and dispatches four actions. Implement <code>wishlistReducer(items, action)</code>, where <code>items</code> is an array of <code>{ id, name, bought }</code>:</p>
<ul>
<li><code>{ type: "added", product }</code>: append <code>{ id, name, bought: false }</code> from the product, unless an item with that <code>id</code> is already there (then return the items unchanged).</li>
<li><code>{ type: "removed", id }</code>: remove that item.</li>
<li><code>{ type: "toggled", id }</code>: flip that item's <code>bought</code>.</li>
<li><code>{ type: "cleared" }</code>: empty the list.</li>
<li>Anything else: throw <code>new Error("Unknown action: " + action.type)</code>.</li>
</ul>
<p>Never mutate the array or the items: the tests freeze them.</p>`,
      hint: [
        "Add: <code>[...items, { id: action.product.id, name: action.product.name, bought: false }]</code>",
        "Remove: <code>filter</code>. Toggle: <code>map</code> and copy the matching item: <code>{ ...item, bought: !item.bought }</code>.",
      ],
      files: {
        "App.jsx": `import { useReducer } from "react";
import { products } from "shopverse";

export function wishlistReducer(items, action) {
  // TODO: handle "added", "removed", "toggled" and "cleared"
  return items;
}

export default function App() {
  const [items, dispatch] = useReducer(wishlistReducer, []);

  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2">
      <ul className="space-y-2">
        {products.slice(0, 4).map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            {p.name}
            <button
              aria-label={"Save " + p.name}
              onClick={() => dispatch({ type: "added", product: p })}
              className="rounded-lg border border-slate-300 px-3 py-1 text-sm"
            >
              Save
            </button>
          </li>
        ))}
      </ul>

      <section className="space-y-2">
        <h2 className="font-semibold">Wishlist ({items.length})</h2>
        {items.length === 0 && <p className="text-sm text-slate-500">Nothing saved yet</p>}
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.bought}
                  onChange={() => dispatch({ type: "toggled", id: item.id })}
                />
                <span className={item.bought ? "line-through text-slate-400" : ""}>{item.name}</span>
              </label>
              <button
                aria-label={"Remove " + item.name}
                onClick={() => dispatch({ type: "removed", id: item.id })}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {items.length > 0 && (
          <button onClick={() => dispatch({ type: "cleared" })} className="text-sm text-slate-500 underline">
            Clear wishlist
          </button>
        )}
      </section>
    </div>
  );
}
`,
      },
      tests: `
const deepFreeze = (list) => Object.freeze(list.map((i) => Object.freeze({ ...i })));
const r = (...a) => mod.wishlistReducer(...a);
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const laptop = { id: 4, name: "AeroBook 14", price: 1199 };
test("added appends a new item without mutating", () => {
  const before = deepFreeze([]);
  const after = r(before, { type: "added", product: phone });
  expect(after).toEqual([{ id: 1, name: "Nova X1 Smartphone", bought: false }]);
  expect(after === before).toBe(false);
});
test("adding the same product twice keeps one copy", () => {
  const before = deepFreeze([{ id: 1, name: "Nova X1 Smartphone", bought: false }]);
  expect(r(before, { type: "added", product: phone })).toHaveLength(1);
});
test("toggled flips only that item", () => {
  const before = deepFreeze([{ id: 1, name: "A", bought: false }, { id: 4, name: "B", bought: false }]);
  const after = r(before, { type: "toggled", id: 4 });
  expect(after).toEqual([{ id: 1, name: "A", bought: false }, { id: 4, name: "B", bought: true }]);
  expect(before[1].bought).toBe(false);
});
test("removed and cleared", () => {
  const before = deepFreeze([{ id: 1, name: "A", bought: false }, { id: 4, name: "B", bought: true }]);
  expect(r(before, { type: "removed", id: 1 })).toEqual([{ id: 4, name: "B", bought: true }]);
  expect(r(before, { type: "cleared" })).toEqual([]);
});
test("unknown actions throw", () => {
  let error = null;
  try { r([], { type: "shuffled" }); } catch (e) { error = e; }
  expect(error && error.message).toBe("Unknown action: shuffled");
});
test("the wishlist screen works end to end", async () => {
  render(<App />);
  expect(screen.getByText("Nothing saved yet")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Smartphone" }));
  await user.click(screen.getByRole("button", { name: "Save AeroBook 14" }));
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Smartphone" }));
  expect(screen.getByRole("heading", { name: "Wishlist (2)" })).toBeInTheDocument();
  await user.click(screen.getByRole("checkbox", { name: "AeroBook 14" }));
  expect(screen.getByRole("checkbox", { name: "AeroBook 14" })).toBeChecked();
  await user.click(screen.getByRole("button", { name: "Remove Nova X1 Smartphone" }));
  expect(screen.getByRole("heading", { name: "Wishlist (1)" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Clear wishlist" }));
  expect(screen.getByText("Nothing saved yet")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useReducer } from "react";
import { products } from "shopverse";

export function wishlistReducer(items, action) {
  switch (action.type) {
    case "added": {
      const { id, name } = action.product;
      if (items.some((i) => i.id === id)) return items;
      return [...items, { id, name, bought: false }];
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "toggled":
      return items.map((i) => (i.id === action.id ? { ...i, bought: !i.bought } : i));
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

export default function App() {
  const [items, dispatch] = useReducer(wishlistReducer, []);

  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2">
      <ul className="space-y-2">
        {products.slice(0, 4).map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            {p.name}
            <button
              aria-label={"Save " + p.name}
              onClick={() => dispatch({ type: "added", product: p })}
              className="rounded-lg border border-slate-300 px-3 py-1 text-sm"
            >
              Save
            </button>
          </li>
        ))}
      </ul>

      <section className="space-y-2">
        <h2 className="font-semibold">Wishlist ({items.length})</h2>
        {items.length === 0 && <p className="text-sm text-slate-500">Nothing saved yet</p>}
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.bought}
                  onChange={() => dispatch({ type: "toggled", id: item.id })}
                />
                <span className={item.bought ? "line-through text-slate-400" : ""}>{item.name}</span>
              </label>
              <button
                aria-label={"Remove " + item.name}
                onClick={() => dispatch({ type: "removed", id: item.id })}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {items.length > 0 && (
          <button onClick={() => dispatch({ type: "cleared" })} className="text-sm text-slate-500 underline">
            Clear wishlist
          </button>
        )}
      </section>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useReducer } from "react";
import { products } from "shopverse";

type WishItem = { id: number; name: string; bought: boolean };
type WishAction =
  | { type: "added"; product: { id: number; name: string } }
  | { type: "removed"; id: number }
  | { type: "toggled"; id: number }
  | { type: "cleared" };

export function wishlistReducer(items: WishItem[], action: WishAction): WishItem[] {
  switch (action.type) {
    case "added": {
      const { id, name } = action.product;
      if (items.some((i) => i.id === id)) return items;
      return [...items, { id, name, bought: false }];
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "toggled":
      return items.map((i) => (i.id === action.id ? { ...i, bought: !i.bought } : i));
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + (action as { type: string }).type);
  }
}

export default function App() {
  const [items, dispatch] = useReducer(wishlistReducer, []);

  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2">
      <ul className="space-y-2">
        {products.slice(0, 4).map((p: { id: number; name: string }) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            {p.name}
            <button
              aria-label={"Save " + p.name}
              onClick={() => dispatch({ type: "added", product: p })}
              className="rounded-lg border border-slate-300 px-3 py-1 text-sm"
            >
              Save
            </button>
          </li>
        ))}
      </ul>

      <section className="space-y-2">
        <h2 className="font-semibold">Wishlist ({items.length})</h2>
        {items.length === 0 && <p className="text-sm text-slate-500">Nothing saved yet</p>}
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.bought}
                  onChange={() => dispatch({ type: "toggled", id: item.id })}
                />
                <span className={item.bought ? "line-through text-slate-400" : ""}>{item.name}</span>
              </label>
              <button
                aria-label={"Remove " + item.name}
                onClick={() => dispatch({ type: "removed", id: item.id })}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {items.length > 0 && (
          <button onClick={() => dispatch({ type: "cleared" })} className="text-sm text-slate-500 underline">
            Clear wishlist
          </button>
        )}
      </section>
    </div>
  );
}
`,
          },
          note: "Each case uses an array method that returns a new array: spread to add, <code>filter</code> to remove, <code>map</code> to update one item. Unchanged items are reused as they are; only the toggled item is copied.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useReducer } from "react";

export function wishlistReducer(items, action) {
  switch (action.type) {
    case "added":
      if (!items.some((i) => i.id === action.product.id)) items.push({ id: action.product.id, name: action.product.name, bought: false });
      return [...items];
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "toggled":
      return items.map((i) => { if (i.id === action.id) i.bought = !i.bought; return i; });
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

export default function App() {
  const [items] = useReducer(wishlistReducer, []);
  return <p>Wishlist ({items.length})</p>;
}
`,
          },
        },
      ],
    },
    {
      id: "w8-07",
      title: "Sign in once, use everywhere",
      difficulty: 3,
      prompt: `<p>The screens in <code>App.jsx</code> are done and read everything through <code>useAuth()</code>. Finish <code>AuthProvider</code> in <code>auth.jsx</code> so it provides <code>{ user, error, login, logout }</code>:</p>
<ul>
<li><code>login(email, password)</code> calls <code>login</code> from <code>"shopverse"</code> (imported as <code>loginRequest</code>). On success, store the returned user (<code>{ id, name, email }</code>) and clear any error. On failure, store the error's message (for example <b>Wrong email or password</b>).</li>
<li><code>logout()</code> forgets the user.</li>
</ul>
<p>The header then shows <b>Hi, Aarav Sharma</b> after signing in with <code>aarav@example.com</code> and the password <code>secret</code>, and <b>Hi, guest</b> otherwise.</p>`,
      hint: [
        "Two pieces of state: <code>const [user, setUser] = useState(null)</code> and <code>const [error, setError] = useState(null)</code>.",
        "<code>async function login(email, password) { try { setUser(await loginRequest(email, password)); setError(null); } catch (e) { setError(e.message); } }</code>",
      ],
      files: {
        "App.jsx": `import { useState } from "react";
import { AuthProvider, useAuth } from "./auth";

function Header() {
  const { user } = useAuth();
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <b>ShopVerse</b>
      <span className="text-sm">{user ? "Hi, " + user.name : "Hi, guest"}</span>
    </header>
  );
}

function LoginForm() {
  const { login, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        login(email, password);
      }}
      className="max-w-sm space-y-3 p-4"
    >
      <label className="block text-sm font-medium">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white">Sign in</button>
    </form>
  );
}

function Account() {
  const { user, logout } = useAuth();
  return (
    <div className="space-y-2 p-4">
      <p>Signed in as {user.email}</p>
      <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5">Sign out</button>
    </div>
  );
}

function Main() {
  const { user } = useAuth();
  return user ? <Account /> : <LoginForm />;
}

export default function App() {
  return (
    <AuthProvider>
      <Header />
      <Main />
    </AuthProvider>
  );
}
`,
        "auth.jsx": `import { createContext, useContext } from "react";
import { login as loginRequest } from "shopverse";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // TODO: keep the signed-in user and the last error message in state.
  // login(email, password) calls loginRequest(email, password).
  // logout() forgets the user.
  const value = { user: null, error: null, login: async () => {}, logout: () => {} };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
`,
      },
      tests: `
async function signIn(email, password) {
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}
test("starts signed out", () => {
  render(<App />);
  expect(screen.getByText("Hi, guest")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
});
test("signing in shows the customer everywhere", async () => {
  render(<App />);
  await signIn("aarav@example.com", "secret");
  expect(await screen.findByText("Hi, Aarav Sharma")).toBeInTheDocument();
  expect(screen.getByText("Signed in as aarav@example.com")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
});
test("the store's login function is used", async () => {
  render(<App />);
  await signIn("aarav@example.com", "secret");
  await screen.findByText("Hi, Aarav Sharma");
  expect(api.calls("login")).toHaveLength(1);
  expect(api.calls("login")[0].args).toEqual(["aarav@example.com"]);
});
test("a wrong password shows the error", async () => {
  render(<App />);
  await signIn("aarav@example.com", "wrong");
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password");
  expect(screen.getByText("Hi, guest")).toBeInTheDocument();
});
test("signing out goes back to guest", async () => {
  render(<App />);
  await signIn("emma@example.com", "secret");
  await screen.findByText("Hi, Emma Johansson");
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(screen.getByText("Hi, guest")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
});
test("a successful sign-in clears an earlier error", async () => {
  render(<App />);
  await signIn("aarav@example.com", "nope");
  await screen.findByRole("alert");
  await user.clear(screen.getByLabelText("Password"));
  await user.type(screen.getByLabelText("Password"), "secret");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  await screen.findByText("Hi, Aarav Sharma");
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(screen.queryByRole("alert")).toBeNull();
});`,
      solutions: [
        {
          label: "useState",
          files: {
            "auth.jsx": `import { createContext, useContext, useState } from "react";
import { login as loginRequest } from "shopverse";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  async function login(email, password) {
    try {
      const signedIn = await loginRequest(email, password);
      setUser(signedIn);
      setError(null);
    } catch (e) {
      setError(e.message);
    }
  }

  function logout() {
    setUser(null);
  }

  return <AuthContext value={{ user, error, login, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
`,
          },
          ts: {
            "auth.tsx": `import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { login as loginRequest } from "shopverse";

export type User = { id: number; name: string; email: string };

type AuthValue = {
  user: User | null;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function login(email: string, password: string) {
    try {
      const signedIn: User = await loginRequest(email, password);
      setUser(signedIn);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed");
    }
  }

  function logout() {
    setUser(null);
  }

  return <AuthContext value={{ user, error, login, logout }}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
`,
          },
          note: "In TypeScript, a caught error is <code>unknown</code>, so check <code>e instanceof Error</code> before reading <code>.message</code>.",
        },
        {
          label: "useReducer",
          files: {
            "auth.jsx": `import { createContext, useContext, useReducer } from "react";
import { login as loginRequest } from "shopverse";

function authReducer(state, action) {
  switch (action.type) {
    case "signedIn":
      return { user: action.user, error: null };
    case "failed":
      return { ...state, error: action.message };
    case "signedOut":
      return { user: null, error: null };
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, { user: null, error: null });

  async function login(email, password) {
    try {
      dispatch({ type: "signedIn", user: await loginRequest(email, password) });
    } catch (e) {
      dispatch({ type: "failed", message: e.message });
    }
  }

  const value = { ...state, login, logout: () => dispatch({ type: "signedOut" }) };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
`,
          },
          note: "<code>user</code> and <code>error</code> always change together, which makes them a natural fit for one reducer: it's impossible to forget to clear the error on success.",
        },
      ],
    },
    {
      id: "w8-08",
      title: "The shopping cart store",
      difficulty: 3,
      prompt: `<p>Build the cart as a <b>context + reducer</b> store in <code>cart.jsx</code>. <code>App.jsx</code> is finished and uses <code>useCart()</code>.</p>
<p><b>1. <code>cartReducer(items, action)</code></b> (exported). Items look like <code>{ id, name, price, qty }</code>.</p>
<ul>
<li><code>{ type: "added", product }</code>: add the product with <code>qty: 1</code>, or raise <code>qty</code> by 1 if it's already in the cart.</li>
<li><code>{ type: "removed", id }</code> and <code>{ type: "cleared" }</code>.</li>
</ul>
<p><b>2. <code>CartProvider</code></b> uses the reducer and provides <code>{ items, count, add(product), remove(id), clear() }</code>, where <code>count</code> is the total quantity.</p>
<p>The header shows <b>Cart (3)</b>, the cart lists lines like <b>Nova X1 Smartphone × 2</b>, and an empty cart shows <b>Your cart is empty</b>.</p>`,
      hint: [
        "In the reducer, use <code>items.find</code> to check whether the product is already there, then <code>map</code> (to raise qty) or spread (to add).",
        "In the provider: <code>const [items, dispatch] = useReducer(cartReducer, []);</code>",
        "<code>count: items.reduce((n, i) =&gt; n + i.qty, 0)</code> and <code>add: (product) =&gt; dispatch({ type: \"added\", product })</code>.",
      ],
      files: {
        "App.jsx": `import { products } from "shopverse";
import { CartProvider, useCart } from "./cart";

function Header() {
  const { count } = useCart();
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <b>ShopVerse</b>
      <span className="rounded-full bg-blue-600 px-3 py-1 text-sm font-medium text-white">Cart ({count})</span>
    </header>
  );
}

function ProductList() {
  const { add } = useCart();
  return (
    <ul className="space-y-2">
      {products.slice(0, 3).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
          {p.name}
          <button
            aria-label={"Add " + p.name + " to cart"}
            onClick={() => add(p)}
            className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white"
          >
            Add to cart
          </button>
        </li>
      ))}
    </ul>
  );
}

function CartPanel() {
  const { items, remove, clear } = useCart();
  if (items.length === 0) return <p className="text-slate-500">Your cart is empty</p>;
  return (
    <section className="space-y-2">
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between">
            <span>{item.name} × {item.qty}</span>
            <button aria-label={"Remove " + item.name} onClick={() => remove(item.id)} className="text-sm text-red-600">
              Remove
            </button>
          </li>
        ))}
      </ul>
      <button onClick={clear} className="text-sm text-slate-500 underline">Clear cart</button>
    </section>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-4 sm:grid-cols-2">
        <ProductList />
        <CartPanel />
      </main>
    </CartProvider>
  );
}
`,
        "cart.jsx": `import { createContext, useContext } from "react";

export function cartReducer(items, action) {
  // items: [{ id, name, price, qty }]
  // TODO: "added" ({ product }), "removed" ({ id }) and "cleared"
  return items;
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // TODO: useReducer(cartReducer, []) and provide { items, count, add, remove, clear }
  const value = { items: [], count: 0, add: () => {}, remove: () => {}, clear: () => {} };
  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
      },
      tests: `
import { cartReducer } from "./cart";
const freeze = (list) => Object.freeze(list.map((i) => Object.freeze({ ...i })));
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
test("cartReducer: added adds with qty 1", () => {
  expect(cartReducer(freeze([]), { type: "added", product: phone })).toEqual([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 }]);
});
test("cartReducer: adding again raises qty without mutating", () => {
  const before = freeze([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 }]);
  const after = cartReducer(before, { type: "added", product: phone });
  expect(after).toEqual([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 2 }]);
  expect(before[0].qty).toBe(1);
});
test("cartReducer: removed and cleared", () => {
  const before = freeze([{ id: 1, name: "A", price: 1, qty: 1 }, { id: 2, name: "B", price: 2, qty: 3 }]);
  expect(cartReducer(before, { type: "removed", id: 1 })).toEqual([{ id: 2, name: "B", price: 2, qty: 3 }]);
  expect(cartReducer(before, { type: "cleared" })).toEqual([]);
});
test("the header count follows the cart", async () => {
  render(<App />);
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Pixelite 8");
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(screen.getByText("Nova X1 Smartphone × 2")).toBeInTheDocument();
  expect(screen.getByText("Pixelite 8 × 1")).toBeInTheDocument();
});
test("remove and clear", async () => {
  render(<App />);
  await add("Nova X1 Smartphone");
  await add("Nova X1 Pro");
  await user.click(screen.getByRole("button", { name: "Remove Nova X1 Smartphone" }));
  expect(screen.getByText("Cart (1)")).toBeInTheDocument();
  expect(screen.queryByText("Nova X1 Smartphone × 1")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Clear cart" }));
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "cart.jsx": `import { createContext, useContext, useReducer } from "react";

export function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const { id, name, price } = action.product;
      const existing = items.find((i) => i.id === id);
      if (existing) {
        return items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...items, { id, name, price, qty: 1 }];
    }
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

  const value = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
          },
          ts: {
            "cart.tsx": `import { createContext, useContext, useReducer } from "react";
import type { ReactNode } from "react";

type Product = { id: number; name: string; price: number };
export type CartItem = Product & { qty: number };
type CartAction =
  | { type: "added"; product: Product }
  | { type: "removed"; id: number }
  | { type: "cleared" };

export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "added": {
      const { id, name, price } = action.product;
      const existing = items.find((i) => i.id === id);
      if (existing) {
        return items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...items, { id, name, price, qty: 1 }];
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + (action as { type: string }).type);
  }
}

type CartValue = {
  items: CartItem[];
  count: number;
  add: (product: Product) => void;
  remove: (id: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const value: CartValue = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
          },
          note: "<code>count</code> is <b>derived</b> from <code>items</code> on every render instead of being stored separately, so the two can never disagree.",
        },
        {
          label: "memoised value",
          files: {
            "cart.jsx": `import { createContext, useContext, useMemo, useReducer } from "react";

export function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const found = items.some((i) => i.id === action.product.id);
      return found
        ? items.map((i) => (i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i))
        : [...items, { id: action.product.id, name: action.product.name, price: action.product.price, qty: 1 }];
    }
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

  const value = useMemo(() => ({
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
  }), [items]);

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
          },
          note: "<code>useMemo</code> keeps the same value object until <code>items</code> changes, so consumers don't re-render when the provider re-renders for an unrelated reason. World 10 covers this in depth.",
        },
      ],
    },
    {
      id: "w8-09",
      title: "Buttons that don't re-render",
      difficulty: 3,
      prompt: `<p>The wishlist store puts <code>{ ids, add }</code> in a single context. Every <code>SaveButton</code> re-renders whenever the wishlist changes, even though the buttons only <i>change</i> the list and never show it. With hundreds of products that gets slow.</p>
<p>Restructure the store so that:</p>
<ul>
<li><code>useWishlistIds()</code> returns the array of saved ids, and <code>useWishlistActions()</code> returns <code>{ add }</code>.</li>
<li>Clicking a <code>SaveButton</code> updates <code>WishlistCount</code> (<b>Saved: 2</b>) but does <b>not</b> re-render any <code>SaveButton</code>.</li>
<li>Saving the same id twice keeps one copy.</li>
</ul>
<p>Keep the <code>onRender?.()</code> line in <code>SaveButton</code>: the tests use it to count renders.</p>`,
      hint: [
        "Use two contexts: one for the ids (which change), one for the actions (which shouldn't).",
        "The actions value must be the <b>same object</b> on every render: build it with <code>useMemo(() =&gt; ({ add }), [])</code>, using <code>setIds((list) =&gt; …)</code> inside <code>add</code> so it never needs the current list.",
        "Alternatively, put a reducer's <code>dispatch</code> in the actions context: it never changes.",
      ],
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState([]);
  const add = (id) => setIds((list) => (list.includes(id) ? list : [...list, id]));
  return <WishlistContext value={{ ids, add }}>{children}</WishlistContext>;
}

export function useWishlistIds() {
  return useContext(WishlistContext).ids;
}

export function useWishlistActions() {
  return { add: useContext(WishlistContext).add };
}

export function SaveButton({ id, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const { add } = useWishlistActions();
  return (
    <button onClick={() => add(id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
      Save item {id}
    </button>
  );
}

export function WishlistCount() {
  const ids = useWishlistIds();
  return <p className="font-semibold">Saved: {ids.length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <div className="space-y-3 p-6">
        <div className="flex gap-2">
          <SaveButton id={1} />
          <SaveButton id={2} />
          <SaveButton id={3} />
        </div>
        <WishlistCount />
      </div>
    </WishlistProvider>
  );
}
`,
      },
      tests: `
test("saving updates the count", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Save item 1" }));
  await user.click(screen.getByRole("button", { name: "Save item 3" }));
  expect(screen.getByText("Saved: 2")).toBeInTheDocument();
});
test("saving the same id twice keeps one copy", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Save item 2" }));
  await user.click(screen.getByRole("button", { name: "Save item 2" }));
  expect(screen.getByText("Saved: 1")).toBeInTheDocument();
});
test("save buttons do not re-render when the list changes", async () => {
  const { WishlistProvider, SaveButton, WishlistCount } = mod;
  const renders1 = fn();
  const renders2 = fn();
  render(
    <WishlistProvider>
      <SaveButton id={1} onRender={renders1} />
      <SaveButton id={2} onRender={renders2} />
      <WishlistCount />
    </WishlistProvider>
  );
  await user.click(screen.getByRole("button", { name: "Save item 1" }));
  await user.click(screen.getByRole("button", { name: "Save item 2" }));
  expect(screen.getByText("Saved: 2")).toBeInTheDocument();
  expect(renders1).toHaveBeenCalledTimes(1);
  expect(renders2).toHaveBeenCalledTimes(1);
});
test("the hooks return what they promise", async () => {
  const { WishlistProvider, useWishlistIds, useWishlistActions } = mod;
  function Probe() {
    const ids = useWishlistIds();
    const { add } = useWishlistActions();
    return <button onClick={() => add(7)}>{"ids:" + ids.join(",")}</button>;
  }
  render(<WishlistProvider><Probe /></WishlistProvider>);
  await user.click(screen.getByRole("button", { name: "ids:" }));
  expect(screen.getByRole("button", { name: "ids:7" })).toBeInTheDocument();
});`,
      solutions: [
        {
          label: "two contexts + a memoised actions object",
          files: {
            "App.jsx": `import { createContext, useContext, useMemo, useState } from "react";

const IdsContext = createContext(null);
const ActionsContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState([]);

  // Created once: add() uses the updater form, so it never needs the current ids
  const actions = useMemo(() => ({
    add: (id) => setIds((list) => (list.includes(id) ? list : [...list, id])),
  }), []);

  return (
    <IdsContext value={ids}>
      <ActionsContext value={actions}>{children}</ActionsContext>
    </IdsContext>
  );
}

export function useWishlistIds() {
  return useContext(IdsContext);
}

export function useWishlistActions() {
  return useContext(ActionsContext);
}

export function SaveButton({ id, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const { add } = useWishlistActions();
  return (
    <button onClick={() => add(id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
      Save item {id}
    </button>
  );
}

export function WishlistCount() {
  const ids = useWishlistIds();
  return <p className="font-semibold">Saved: {ids.length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <div className="space-y-3 p-6">
        <div className="flex gap-2">
          <SaveButton id={1} />
          <SaveButton id={2} />
          <SaveButton id={3} />
        </div>
        <WishlistCount />
      </div>
    </WishlistProvider>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

type WishlistActions = { add: (id: number) => void };

const IdsContext = createContext<number[] | null>(null);
const ActionsContext = createContext<WishlistActions | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);

  const actions = useMemo<WishlistActions>(() => ({
    add: (id) => setIds((list) => (list.includes(id) ? list : [...list, id])),
  }), []);

  return (
    <IdsContext value={ids}>
      <ActionsContext value={actions}>{children}</ActionsContext>
    </IdsContext>
  );
}

export function useWishlistIds(): number[] {
  const ids = useContext(IdsContext);
  if (!ids) throw new Error("useWishlistIds must be used inside <WishlistProvider>");
  return ids;
}

export function useWishlistActions(): WishlistActions {
  const actions = useContext(ActionsContext);
  if (!actions) throw new Error("useWishlistActions must be used inside <WishlistProvider>");
  return actions;
}

export function SaveButton({ id, onRender }: { id: number; onRender?: () => void }) {
  onRender?.(); // keep this line: the tests count renders with it
  const { add } = useWishlistActions();
  return (
    <button onClick={() => add(id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
      Save item {id}
    </button>
  );
}

export function WishlistCount() {
  const ids = useWishlistIds();
  return <p className="font-semibold">Saved: {ids.length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <div className="space-y-3 p-6">
        <div className="flex gap-2">
          <SaveButton id={1} />
          <SaveButton id={2} />
          <SaveButton id={3} />
        </div>
        <WishlistCount />
      </div>
    </WishlistProvider>
  );
}
`,
          },
          note: "Splitting alone isn't enough: if <code>{ add }</code> were a new object on every render, the actions context would change too, and every button would still re-render. <code>useMemo</code> with <code>[]</code> creates it once.",
        },
        {
          label: "a reducer's dispatch (always stable)",
          files: {
            "App.jsx": `import { createContext, useContext, useReducer } from "react";

function idsReducer(ids, action) {
  if (action.type === "added") return ids.includes(action.id) ? ids : [...ids, action.id];
  throw new Error("Unknown action: " + action.type);
}

const IdsContext = createContext(null);
const DispatchContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, dispatch] = useReducer(idsReducer, []);
  return (
    <IdsContext value={ids}>
      <DispatchContext value={dispatch}>{children}</DispatchContext>
    </IdsContext>
  );
}

export function useWishlistIds() {
  return useContext(IdsContext);
}

export function useWishlistActions() {
  const dispatch = useContext(DispatchContext);
  return { add: (id) => dispatch({ type: "added", id }) };
}

export function SaveButton({ id, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const { add } = useWishlistActions();
  return (
    <button onClick={() => add(id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
      Save item {id}
    </button>
  );
}

export function WishlistCount() {
  const ids = useWishlistIds();
  return <p className="font-semibold">Saved: {ids.length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <div className="space-y-3 p-6">
        <div className="flex gap-2">
          <SaveButton id={1} />
          <SaveButton id={2} />
          <SaveButton id={3} />
        </div>
        <WishlistCount />
      </div>
    </WishlistProvider>
  );
}
`,
          },
          note: "React guarantees <code>dispatch</code> never changes, so the dispatch context never triggers a re-render. The hook builds a fresh <code>add</code> each time it runs, but that only happens when the button renders for its own reasons.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { createContext, useContext, useState } from "react";

const IdsContext = createContext(null);
const ActionsContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState([]);
  const actions = { add: (id) => setIds((list) => (list.includes(id) ? list : [...list, id])) };
  return (
    <IdsContext value={ids}>
      <ActionsContext value={actions}>{children}</ActionsContext>
    </IdsContext>
  );
}

export function useWishlistIds() { return useContext(IdsContext); }
export function useWishlistActions() { return useContext(ActionsContext); }

export function SaveButton({ id, onRender }) {
  onRender?.();
  const { add } = useWishlistActions();
  return <button onClick={() => add(id)}>Save item {id}</button>;
}

export function WishlistCount() {
  return <p>Saved: {useWishlistIds().length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <SaveButton id={1} />
      <SaveButton id={2} />
      <WishlistCount />
    </WishlistProvider>
  );
}
`,
          },
        },
      ],
      explain: "The trap splits the contexts but builds a new <code>actions</code> object on every render. Context compares values with <code>Object.is</code>, so a new object counts as a change and the buttons re-render anyway.",
    },
    {
      id: "w8-10",
      title: "BOSS: Cart with quantities and checkout",
      difficulty: 4,
      prompt: `<p>Time for the real cart. <code>App.jsx</code> is finished; implement <code>cart.jsx</code>.</p>
<p><b>1. <code>cartReducer(items, action)</code></b> (exported), items <code>{ id, name, price, qty }</code>, never mutating:</p>
<ul>
<li><code>"added"</code> (<code>product</code>): add with qty 1, or raise qty by 1.</li>
<li><code>"increased"</code> / <code>"decreased"</code> (<code>id</code>): change qty by 1. Decreasing to <b>0</b> removes the item.</li>
<li><code>"removed"</code> (<code>id</code>) and <code>"cleared"</code>.</li>
</ul>
<p><b>2. <code>CartProvider</code></b> provides <code>{ items, count, subtotal, add, increase, decrease, remove, clear, checkout, status, orderId, error }</code>:</p>
<ul>
<li><code>count</code> is the total quantity and <code>subtotal</code> the sum of <code>price × qty</code>.</li>
<li><code>checkout()</code> calls <code>placeOrder(items.map(i =&gt; ({ id: i.id, qty: i.qty })))</code> from <code>"shopverse"</code>. While it runs, <code>status</code> is <code>"placing"</code>. On success, store <code>orderId</code>, set <code>status</code> to <code>"done"</code> and empty the cart. On failure, set <code>status</code> to <code>"error"</code>, store the error message in <code>error</code>, and keep the cart.</li>
</ul>
<p>The screen then shows <b>Cart (3)</b>, <b>Subtotal: $1,947.00</b>, a disabled <b>Placing order…</b> button while placing, and <b>Order #2001 placed</b> afterwards.</p>`,
      hint: [
        "\"decreased\": <code>items.map(…qty - 1…).filter((i) =&gt; i.qty &gt; 0)</code>.",
        "Keep <code>status</code>, <code>orderId</code> and <code>error</code> in <code>useState</code> next to the reducer.",
        "<code>async function checkout() { setStatus(\"placing\"); try { const { orderId } = await placeOrder(…); … } catch (e) { … } }</code>",
      ],
      files: {
        "App.jsx": `import { products, formatPrice } from "shopverse";
import { CartProvider, useCart } from "./cart";

function Header() {
  const { count } = useCart();
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <b>ShopVerse</b>
      <span className="rounded-full bg-blue-600 px-3 py-1 text-sm font-medium text-white">Cart ({count})</span>
    </header>
  );
}

function ProductList() {
  const { add } = useCart();
  return (
    <ul className="space-y-2">
      {products.slice(0, 3).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
          <span>{p.name} <span className="text-slate-500">{formatPrice(p.price)}</span></span>
          <button
            aria-label={"Add " + p.name + " to cart"}
            onClick={() => add(p)}
            className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white"
          >
            Add to cart
          </button>
        </li>
      ))}
    </ul>
  );
}

function CartPanel() {
  const { items, subtotal, increase, decrease, remove, checkout, status, orderId, error } = useCart();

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

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-4 sm:grid-cols-2">
        <ProductList />
        <CartPanel />
      </main>
    </CartProvider>
  );
}
`,
        "cart.jsx": `import { createContext, useContext } from "react";
import { placeOrder } from "shopverse";

export function cartReducer(items, action) {
  // TODO: "added", "increased", "decreased" (0 removes), "removed", "cleared"
  return items;
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // TODO: reducer for the items, state for status / orderId / error, and checkout()
  const value = {
    items: [], count: 0, subtotal: 0,
    add() {}, increase() {}, decrease() {}, remove() {}, clear() {},
    checkout() {}, status: "idle", orderId: null, error: null,
  };
  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
      },
      tests: `
import { cartReducer } from "./cart";
const freeze = (list) => Object.freeze(list.map((i) => Object.freeze({ ...i })));
const btn = (name) => screen.getByRole("button", { name });
const add = (name) => user.click(btn("Add " + name + " to cart"));
async function fillCart() {
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  await add("Pixelite 8");
}
test("cartReducer handles every action without mutating", () => {
  const two = freeze([{ id: 1, name: "A", price: 10, qty: 1 }, { id: 2, name: "B", price: 5, qty: 2 }]);
  expect(cartReducer(two, { type: "increased", id: 1 })[0].qty).toBe(2);
  expect(cartReducer(two, { type: "decreased", id: 2 })[1].qty).toBe(1);
  expect(cartReducer(two, { type: "decreased", id: 1 })).toEqual([{ id: 2, name: "B", price: 5, qty: 2 }]);
  expect(cartReducer(two, { type: "added", product: { id: 2, name: "B", price: 5 } })[1].qty).toBe(3);
  expect(cartReducer(two, { type: "removed", id: 2 })).toHaveLength(1);
  expect(cartReducer(two, { type: "cleared" })).toEqual([]);
  expect(two[0].qty).toBe(1);
});
test("count and subtotal", async () => {
  render(<App />);
  await fillCart();
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(screen.getByText("Subtotal: $1,947.00")).toBeInTheDocument();
});
test("plus and minus change the quantity; 0 removes the line", async () => {
  render(<App />);
  await fillCart();
  await user.click(btn("Increase Pixelite 8"));
  expect(screen.getByLabelText("Quantity of Pixelite 8")).toHaveTextContent("2");
  expect(screen.getByText("Cart (4)")).toBeInTheDocument();
  await user.click(btn("Decrease Pixelite 8"));
  await user.click(btn("Decrease Pixelite 8"));
  expect(screen.queryByLabelText("Quantity of Pixelite 8")).toBeNull();
  expect(screen.getByText("Subtotal: $1,398.00")).toBeInTheDocument();
});
test("checkout places the order and empties the cart", async () => {
  render(<App />);
  await fillCart();
  api.setDelay(300);
  await user.click(btn("Checkout"));
  expect(btn("Placing order…")).toBeDisabled();
  expect(await screen.findByRole("status", {}, { timeout: 3000 })).toHaveTextContent(/Order #[0-9]+ placed/);
  expect(screen.getByText("Cart (0)")).toBeInTheDocument();
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 2 }, { id: 3, qty: 1 }]);
});
test("a failed checkout keeps the cart and shows the error", async () => {
  render(<App />);
  await fillCart();
  api.failNext("Payment declined");
  await user.click(btn("Checkout"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByText("Cart (3)")).toBeInTheDocument();
  expect(btn("Checkout")).toBeEnabled();
});`,
      solutions: [
        {
          files: {
            "cart.jsx": `import { createContext, useContext, useReducer, useState } from "react";
import { placeOrder } from "shopverse";

export function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const { id, name, price } = action.product;
      if (items.some((i) => i.id === id)) {
        return items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...items, { id, name, price, qty: 1 }];
    }
    case "increased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decreased":
      return items
        .map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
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
  const [status, setStatus] = useState("idle"); // idle | placing | done | error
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
    clear: () => dispatch({ type: "cleared" }),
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
`,
          },
          ts: {
            "cart.tsx": `import { createContext, useContext, useReducer, useState } from "react";
import type { ReactNode } from "react";
import { placeOrder } from "shopverse";

type Product = { id: number; name: string; price: number };
export type CartItem = Product & { qty: number };
type CartAction =
  | { type: "added"; product: Product }
  | { type: "increased"; id: number }
  | { type: "decreased"; id: number }
  | { type: "removed"; id: number }
  | { type: "cleared" };
type Status = "idle" | "placing" | "done" | "error";

export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "added": {
      const { id, name, price } = action.product;
      if (items.some((i) => i.id === id)) {
        return items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...items, { id, name, price, qty: 1 }];
    }
    case "increased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decreased":
      return items
        .map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + (action as { type: string }).type);
  }
}

type CartValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (product: Product) => void;
  increase: (id: number) => void;
  decrease: (id: number) => void;
  remove: (id: number) => void;
  clear: () => void;
  checkout: () => Promise<void>;
  status: Status;
  orderId: number | null;
  error: string | null;
};

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const [status, setStatus] = useState<Status>("idle");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setStatus("placing");
    setError(null);
    try {
      const order: { orderId: number } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      setOrderId(order.orderId);
      setStatus("done");
      dispatch({ type: "cleared" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
      setStatus("error");
    }
  }

  const value: CartValue = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    increase: (id) => dispatch({ type: "increased", id }),
    decrease: (id) => dispatch({ type: "decreased", id }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
    checkout,
    status,
    orderId,
    error,
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
          },
          note: "The reducer handles the cart; plain state handles the request's progress. <code>status</code> is one value with four options instead of separate <code>isLoading</code> / <code>isDone</code> / <code>isError</code> booleans, so impossible combinations (loading <i>and</i> done) can't happen.",
        },
        {
          label: "checkout state in the reducer too",
          files: {
            "cart.jsx": `import { createContext, useContext, useReducer } from "react";
import { placeOrder } from "shopverse";

function updateItems(items, action) {
  switch (action.type) {
    case "added": {
      const p = action.product;
      return items.some((i) => i.id === p.id)
        ? items.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
        : [...items, { id: p.id, name: p.name, price: p.price, qty: 1 }];
    }
    case "increased":
    case "decreased": {
      const delta = action.type === "increased" ? 1 : -1;
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0);
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

// The exported reducer works on the items array (what the tests call)
export const cartReducer = updateItems;

function storeReducer(state, action) {
  switch (action.type) {
    case "checkoutStarted":
      return { ...state, status: "placing", error: null };
    case "checkoutSucceeded":
      return { items: [], status: "done", orderId: action.orderId, error: null };
    case "checkoutFailed":
      return { ...state, status: "error", error: action.message };
    default:
      return { ...state, items: updateItems(state.items, action) };
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(storeReducer, { items: [], status: "idle", orderId: null, error: null });
  const { items } = state;

  async function checkout() {
    dispatch({ type: "checkoutStarted" });
    try {
      const { orderId } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      dispatch({ type: "checkoutSucceeded", orderId });
    } catch (e) {
      dispatch({ type: "checkoutFailed", message: e.message });
    }
  }

  const value = {
    ...state,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    add: (product) => dispatch({ type: "added", product }),
    increase: (id) => dispatch({ type: "increased", id }),
    decrease: (id) => dispatch({ type: "decreased", id }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
    checkout,
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
`,
          },
          note: "Everything lives in one reducer, so \"order succeeded\" empties the cart and records the id in a single, atomic update. The async work stays outside the reducer, in <code>checkout</code>: reducers must be pure.",
        },
      ],
      traps: [
        {
          files: {
            "cart.jsx": `import { createContext, useContext, useReducer, useState } from "react";
import { placeOrder } from "shopverse";

export function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const found = items.find((i) => i.id === action.product.id);
      if (found) { found.qty += 1; return [...items]; }
      return [...items, { ...action.product, qty: 1 }];
    }
    case "increased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decreased":
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i));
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
  const value = {
    items, count: items.length, subtotal: 0,
    add: (product) => dispatch({ type: "added", product }),
    increase: (id) => dispatch({ type: "increased", id }),
    decrease: (id) => dispatch({ type: "decreased", id }),
    remove: (id) => dispatch({ type: "removed", id }),
    clear: () => dispatch({ type: "cleared" }),
    checkout: async () => { const o = await placeOrder(items); setOrderId(o.orderId); setStatus("done"); },
    status, orderId, error: null,
  };
  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  return useContext(CartContext);
}
`,
          },
        },
      ],
    },
  ],
});
