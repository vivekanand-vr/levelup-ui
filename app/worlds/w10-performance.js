RQ.world({
  id: 10,
  title: "Rendering & Performance",
  icon: "gauge",
  tagline: "Understand when components re-render, and the tools to stop unnecessary work.",
  keywords: ["re-render", "key reset", "React.memo", "useMemo", "useCallback", "children", "split context", "Profiler"],
  lesson: `
<p>ShopVerse's catalog now has thousands of products, and some screens feel sluggish. Before reaching for optimisation tools, you need a clear picture of <b>what React does when something changes</b>.</p>

<h2>1. What a "render" is</h2>
<p>Updating the screen happens in two phases:</p>
<ol>
<li><b>Render:</b> React calls your component functions to find out what the UI <i>should</i> look like. This is just running JavaScript.</li>
<li><b>Commit:</b> React compares the result with the previous one and touches the real DOM <b>only where something changed</b>.</li>
</ol>
<p>So a re-render is not automatically slow: if the output is the same, the DOM isn't touched. It only becomes a problem when a component does expensive work while rendering, or when thousands of components re-render on every keystroke.</p>

<h3>What triggers a re-render?</h3>
<ul>
<li>The component's own <b>state</b> changes (<code>setState</code> with a new value).</li>
<li>Its <b>parent re-renders</b>. By default, when a component renders, <b>all its children render too</b>, whether or not their props changed.</li>
<li>A <b>context</b> it reads with <code>useContext</code> gets a new value.</li>
</ul>
<p>Props changing is <i>not</i> a separate trigger: props only change because the parent rendered.</p>
<div data-example="cascade"></div>
<div class="info">Open the <b>Console</b> tab under the preview and click the button: every child logs, even though none of them uses <code>count</code>.
In the preview, React's <b>StrictMode</b> renders components twice in development to help you find bugs, so you may see each log twice. Production renders once, and so do the tests.</div>

<h2>2. Identity: position and key</h2>
<p>React keeps a component's state as long as the <b>same component</b> is rendered <b>at the same position</b> in the tree. Two consequences:</p>
<ul>
<li><code>{isA ? &lt;Scoreboard player="A" /&gt; : &lt;Scoreboard player="B" /&gt;}</code> is the <i>same position and same type</i>, so B inherits A's state.</li>
<li>Give an element a different <code>key</code> and React treats it as a brand-new component: state is thrown away and created fresh.</li>
</ul>
<div data-example="keyReset"></div>
<div class="tip"><code>key</code> isn't only for lists. <code>&lt;ReviewForm key={productId} /&gt;</code> is the cleanest way to say "reset this form whenever the product changes", with no effect needed.</div>

<h2>3. Fix the structure first</h2>
<p>The cheapest optimisation is to make fewer components re-render in the first place. Two structural tricks need no new APIs at all.</p>
<h3>Move state down</h3>
<p>If only a small part of the page uses some state, move that state into a smaller component. Then typing in a search box re-renders the search box, not the whole page.</p>
<h3>Lift content up: pass children</h3>
<p>A component that owns state re-renders everything it <i>creates</i>. Elements it receives as <code>children</code> were created by its parent, so they're the same objects as last time and React skips them:</p>
<div data-example="children"></div>

<h2>4. React.memo: skip a render when props are the same</h2>
<p><code>memo(Component)</code> returns a version of the component that skips re-rendering when its parent re-renders <b>with the same props</b> (compared with <code>Object.is</code>, one prop at a time).</p>
<div data-example="memo"></div>
<div class="warn">memo compares props by <b>identity</b>. <code>{{ }}</code> objects, <code>[ ]</code> arrays and <code>() =&gt; …</code> functions written inline in JSX are <b>new every render</b>, so a memoized child that receives them re-renders anyway. That's what <code>useMemo</code> and <code>useCallback</code> are for.</div>

<h2>5. useMemo: remember a calculated value</h2>
<p><code>const sorted = useMemo(() =&gt; sortProducts(products, sortBy), [products, sortBy]);</code></p>
<ul>
<li>React runs the function on the first render and <b>caches the result</b>.</li>
<li>On later renders it returns the cached result unless something in the <b>dependency array</b> changed.</li>
<li>Use it for expensive calculations (sorting or filtering big lists), and to keep an object or array prop stable for a memoized child.</li>
</ul>

<h2>6. useCallback: remember a function</h2>
<p><code>useCallback(fn, deps)</code> is <code>useMemo(() =&gt; fn, deps)</code>: it returns the <b>same function object</b> between renders until a dependency changes.</p>
<div data-example="callback"></div>
<ul>
<li>It only helps when the function goes to a <b>memoized</b> child or into another hook's dependency array. On a plain <code>&lt;button&gt;</code> it does nothing useful.</li>
<li>Use <b>functional updates</b> (<code>setFavorites((f) =&gt; …)</code>) so the callback doesn't need the state as a dependency. Otherwise it changes every time the state does.</li>
</ul>

<h2>7. When memoization is pointless</h2>
<ul>
<li>The component is cheap to render (most are). Memo adds a props comparison on every render, which costs something too.</li>
<li>The props change on every render anyway.</li>
<li>You memoize the child but pass it <code>children</code> JSX: children elements are new objects every render.</li>
<li><b>Measure first.</b> The <b>React DevTools Profiler</b> records which components rendered, why, and how long each took. A <code>console.log</code> in a component body or a render counter is a quick substitute.</li>
</ul>
<div class="info"><b>React Compiler</b> (stable since 2025) analyses your components at build time and inserts the equivalent of <code>memo</code>, <code>useMemo</code> and <code>useCallback</code> automatically. Projects using it rarely write these by hand, but you still need the concepts to understand what it does and why some code can't be optimised.</div>

<h2>8. Context and re-renders</h2>
<p>Every component that reads a context re-renders when the provider's <code>value</code> changes, and <code>memo</code> can't stop that. Two consequences:</p>
<ul>
<li>A provider value written inline, <code>value={{ theme, cart }}</code>, is a new object on every provider render, so <b>every consumer re-renders</b> every time.</li>
<li>Putting unrelated things in one context couples them: adding to the cart re-renders the theme badge. <b>Split contexts</b> by how often they change (theme rarely, cart often), and memoize each value.</li>
</ul>

<h2>9. Long lists: virtualization</h2>
<p>Rendering 10,000 rows is slow no matter how well they're memoized. <b>Virtualization</b> (or "windowing") renders only the rows currently visible in a scrolling container, plus a few spare. Libraries such as <code>@tanstack/react-virtual</code> and <code>react-window</code> do this. The idea in miniature:</p>
<div data-example="virtual"></div>

<div class="ts-note"><p>Memoized components keep their prop types: <code>const Row = memo(function Row({ product }: { product: Product }) { … })</code>.
<code>useMemo</code> infers its type from the function's return value, and <code>useCallback</code> from the function itself, so you usually only annotate the parameters: <code>useCallback((id: number) =&gt; …, [])</code>.</p></div>
`,
  examples: {
    cascade: `import { useState } from "react";

function Header() {
  console.log("render Header");
  return <h1 className="text-xl font-bold">ShopVerse</h1>;
}
function Footer() {
  console.log("render Footer");
  return <p className="text-sm text-slate-500">Free returns within 30 days</p>;
}

export default function App() {
  const [count, setCount] = useState(0);
  console.log("render App");
  return (
    <div className="space-y-3 p-6">
      <Header />
      <button onClick={() => setCount(count + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Clicked {count} times
      </button>
      <Footer />
    </div>
  );
}`,
    keyReset: `import { useState } from "react";

function Counter({ label }) {
  const [n, setN] = useState(0);
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <p className="font-medium">{label}: {n}</p>
      <button onClick={() => setN(n + 1)} className="text-sm text-blue-600 underline">Add one</button>
    </div>
  );
}

export default function App() {
  const [isA, setIsA] = useState(true);
  return (
    <div className="grid grid-cols-2 gap-6 p-6">
      <div className="space-y-2">
        <p className="text-sm text-slate-500">Same position: state is shared</p>
        {isA ? <Counter label="Aarav" /> : <Counter label="Emma" />}
      </div>
      <div className="space-y-2">
        <p className="text-sm text-slate-500">With a key: state resets</p>
        {isA ? <Counter key="a" label="Aarav" /> : <Counter key="e" label="Emma" />}
      </div>
      <button onClick={() => setIsA(!isA)} className="col-span-2 rounded-lg bg-blue-600 px-4 py-2 text-white">
        Switch player
      </button>
    </div>
  );
}`,
    children: `import { useState } from "react";

function SlowCatalog() {
  console.log("render SlowCatalog");
  return <p className="text-slate-600">Imagine 500 product cards here.</p>;
}

function Collapsible({ children }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="rounded-lg border border-slate-200 p-4">
      <button onClick={() => setOpen(!open)} className="font-medium text-blue-700">
        {open ? "Collapse" : "Expand"}
      </button>
      <div className={open ? "mt-3" : "hidden"}>{children}</div>
    </section>
  );
}

export default function App() {
  // SlowCatalog is created here, so Collapsible's state changes don't re-render it.
  return (
    <div className="p-6">
      <Collapsible>
        <SlowCatalog />
      </Collapsible>
    </div>
  );
}`,
    memo: `import { useState, memo } from "react";
import { products } from "shopverse";

const ProductRow = memo(function ProductRow({ product }) {
  console.log("render row " + product.id);
  return <li className="py-1">{product.name}</li>;
});

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div className="space-y-3 p-6">
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart ({cart})
      </button>
      <ul className="divide-y divide-slate-100">
        {products.slice(0, 4).map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}`,
    callback: `import { useState, useCallback, memo } from "react";

const AddButton = memo(function AddButton({ onAdd }) {
  console.log("render AddButton");
  return (
    <button onClick={onAdd} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
      Add to cart
    </button>
  );
});

export default function App() {
  const [cart, setCart] = useState(0);
  const [note, setNote] = useState("");

  // Same function on every render, because it uses a functional update.
  const add = useCallback(() => setCart((c) => c + 1), []);

  return (
    <div className="space-y-3 p-6">
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Gift note"
        className="w-full rounded-lg border border-slate-300 px-3 py-2" />
      <p>Cart: {cart}</p>
      <AddButton onAdd={add} />
    </div>
  );
}`,
    virtual: `import { useState } from "react";

const ROW = 32;
const rows = Array.from({ length: 10000 }, (_, i) => "Order #" + (100000 + i));

export default function App() {
  const [scrollTop, setScrollTop] = useState(0);
  const height = 192;
  const first = Math.floor(scrollTop / ROW);
  const visible = rows.slice(first, first + Math.ceil(height / ROW) + 1);

  return (
    <div className="p-6">
      <p className="mb-2 text-sm text-slate-500">10,000 rows, but only about 7 are in the DOM.</p>
      <div
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        style={{ height, overflowY: "auto" }}
        className="rounded-lg border border-slate-200"
      >
        <div style={{ height: rows.length * ROW, position: "relative" }}>
          {visible.map((r, i) => (
            <div key={first + i} style={{ position: "absolute", top: (first + i) * ROW, height: ROW }}
              className="w-full border-b border-slate-100 px-3 leading-8">
              {r}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`,
  },
  challenges: [
    // ------------------------------------------------------------------ 1
    {
      id: "w10-01",
      title: "Reset with a key",
      difficulty: 2,
      prompt: `<p>On the review page, a shopper typed a review for the Nova X1, switched to the AirBuds, and their half-written text was still there. Reviews must <b>start empty for every product</b>.</p>
<p>Fix it so that switching product (buttons <b>Nova X1</b> and <b>AirBuds</b>) gives a fresh, empty <b>Your review</b> box and <b>Characters: 0</b>. Typing must still work normally.</p>`,
      hint: ["React keeps <code>ReviewForm</code>'s state because it's the same component at the same position.", "Give it a key that changes with the product: <code>&lt;ReviewForm key={selectedId} … /&gt;</code>."],
      files: {
        "App.jsx": `import { useState } from "react";

const PRODUCTS = [{ id: 1, name: "Nova X1" }, { id: 8, name: "AirBuds" }];

function ReviewForm({ productName }) {
  const [draft, setDraft] = useState("");
  return (
    <div className="space-y-2">
      <textarea
        aria-label="Your review"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="h-24 w-full rounded-lg border border-slate-300 p-2"
        placeholder={"What do you think of the " + productName + "?"}
      />
      <p className="text-sm text-slate-500">Characters: {draft.length}</p>
    </div>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = PRODUCTS.find((p) => p.id === selectedId);
  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex gap-2">
        {PRODUCTS.map((p) => (
          <button key={p.id} onClick={() => setSelectedId(p.id)}
            className={"rounded-md px-3 py-1 " + (p.id === selectedId ? "bg-blue-600 text-white" : "bg-slate-100")}>
            {p.name}
          </button>
        ))}
      </div>
      <h2 className="text-lg font-semibold">Review: {product.name}</h2>
      <ReviewForm productName={product.name} />
    </div>
  );
}
`,
      },
      tests: `
const box = () => screen.getByLabelText("Your review");
test("typing works and counts characters", async () => {
  render(<App />);
  await user.type(box(), "Great");
  expect(box()).toHaveValue("Great");
  expect(screen.getByText("Characters: 5")).toBeInTheDocument();
});
test("switching product clears the review", async () => {
  render(<App />);
  await user.type(box(), "Great phone");
  await user.click(screen.getByRole("button", { name: "AirBuds" }));
  expect(screen.getByRole("heading", { name: "Review: AirBuds" })).toBeInTheDocument();
  expect(box()).toHaveValue("");
  expect(screen.getByText("Characters: 0")).toBeInTheDocument();
});
test("switching back also starts empty", async () => {
  render(<App />);
  await user.type(box(), "Great phone");
  await user.click(screen.getByRole("button", { name: "AirBuds" }));
  await user.type(box(), "Nice");
  await user.click(screen.getByRole("button", { name: "Nova X1" }));
  expect(box()).toHaveValue("");
});`,
      solutions: [
        {
          label: "a key",
          files: {
            "App.jsx": `import { useState } from "react";

const PRODUCTS = [{ id: 1, name: "Nova X1" }, { id: 8, name: "AirBuds" }];

function ReviewForm({ productName }) {
  const [draft, setDraft] = useState("");
  return (
    <div className="space-y-2">
      <textarea
        aria-label="Your review"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="h-24 w-full rounded-lg border border-slate-300 p-2"
        placeholder={"What do you think of the " + productName + "?"}
      />
      <p className="text-sm text-slate-500">Characters: {draft.length}</p>
    </div>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = PRODUCTS.find((p) => p.id === selectedId);
  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex gap-2">
        {PRODUCTS.map((p) => (
          <button key={p.id} onClick={() => setSelectedId(p.id)}
            className={"rounded-md px-3 py-1 " + (p.id === selectedId ? "bg-blue-600 text-white" : "bg-slate-100")}>
            {p.name}
          </button>
        ))}
      </div>
      <h2 className="text-lg font-semibold">Review: {product.name}</h2>
      <ReviewForm key={selectedId} productName={product.name} />
    </div>
  );
}
`,
          },
          note: "A new key means a new component instance: React unmounts the old form (and its state) and mounts a fresh one. One attribute, no extra logic.",
        },
        {
          label: "reset in an effect (works, but worse)",
          files: {
            "App.jsx": `import { useState, useEffect } from "react";

const PRODUCTS = [{ id: 1, name: "Nova X1" }, { id: 8, name: "AirBuds" }];

function ReviewForm({ productName }) {
  const [draft, setDraft] = useState("");
  useEffect(() => {
    setDraft("");
  }, [productName]);
  return (
    <div className="space-y-2">
      <textarea
        aria-label="Your review"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="h-24 w-full rounded-lg border border-slate-300 p-2"
        placeholder={"What do you think of the " + productName + "?"}
      />
      <p className="text-sm text-slate-500">Characters: {draft.length}</p>
    </div>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = PRODUCTS.find((p) => p.id === selectedId);
  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex gap-2">
        {PRODUCTS.map((p) => (
          <button key={p.id} onClick={() => setSelectedId(p.id)}
            className={"rounded-md px-3 py-1 " + (p.id === selectedId ? "bg-blue-600 text-white" : "bg-slate-100")}>
            {p.name}
          </button>
        ))}
      </div>
      <h2 className="text-lg font-semibold">Review: {product.name}</h2>
      <ReviewForm productName={product.name} />
    </div>
  );
}
`,
          },
          note: "This first renders the new product with the <i>old</i> text, then the effect clears it and renders again: an extra render and a brief flash of stale content. It also has to reset every piece of state by hand. Prefer the key.",
        },
      ],
    },
    // ------------------------------------------------------------------ 2
    {
      id: "w10-02",
      title: "Move state down",
      difficulty: 2,
      prompt: `<p>Typing in the search box re-renders the whole product grid on every keystroke (open the Console tab and type to see <code>render ProductGrid</code> pile up).</p>
<p>Restructure the code so that typing in the <b>Search</b> box no longer re-renders <code>ProductGrid</code>. The box must still show <b>Searching for: …</b> with what was typed, and the grid must still be on the page. Keep the <code>console.log("render ProductGrid")</code> line.</p>`,
      hint: ["Only the input and the \"Searching for\" text use <code>query</code>.", "Move <code>query</code>, the input and that text into a new <code>SearchBox</code> component, and render <code>&lt;SearchBox /&gt;</code> next to <code>&lt;ProductGrid /&gt;</code>."],
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function ProductGrid() {
  console.log("render ProductGrid");
  return (
    <ul className="grid grid-cols-2 gap-2">
      {products.slice(0, 6).map((p) => (
        <li key={p.id} className="rounded-lg border border-slate-200 p-3">{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  return (
    <div className="space-y-4 p-6">
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      <p className="text-sm text-slate-500">Searching for: {query}</p>
      <ProductGrid />
    </div>
  );
}
`,
      },
      tests: `
const gridRenders = () => logs.filter((l) => l.text === "render ProductGrid").length;
test("the search box still works", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search"), "air");
  expect(screen.getByText("Searching for: air")).toBeInTheDocument();
});
test("the grid is still shown", () => {
  render(<App />);
  expect(screen.getByText("Nova X1 Smartphone")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(6);
});
test("typing does not re-render ProductGrid", async () => {
  render(<App />);
  expect(gridRenders()).toBe(1);
  await user.type(screen.getByLabelText("Search"), "air");
  expect(gridRenders()).toBe(1);
});`,
      solutions: [
        {
          label: "move state down",
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function ProductGrid() {
  console.log("render ProductGrid");
  return (
    <ul className="grid grid-cols-2 gap-2">
      {products.slice(0, 6).map((p) => (
        <li key={p.id} className="rounded-lg border border-slate-200 p-3">{p.name}</li>
      ))}
    </ul>
  );
}

function SearchBox() {
  const [query, setQuery] = useState("");
  return (
    <>
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      <p className="text-sm text-slate-500">Searching for: {query}</p>
    </>
  );
}

export default function App() {
  return (
    <div className="space-y-4 p-6">
      <SearchBox />
      <ProductGrid />
    </div>
  );
}
`,
          },
          note: "Now the state lives in <code>SearchBox</code>, so a keystroke re-renders only <code>SearchBox</code>. <code>App</code> has no state and never re-renders. No memo needed.",
        },
        {
          label: "React.memo",
          files: {
            "App.jsx": `import { useState, memo } from "react";
import { products } from "shopverse";

export const ProductGrid = memo(function ProductGrid() {
  console.log("render ProductGrid");
  return (
    <ul className="grid grid-cols-2 gap-2">
      {products.slice(0, 6).map((p) => (
        <li key={p.id} className="rounded-lg border border-slate-200 p-3">{p.name}</li>
      ))}
    </ul>
  );
});

export default function App() {
  const [query, setQuery] = useState("");
  return (
    <div className="space-y-4 p-6">
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      <p className="text-sm text-slate-500">Searching for: {query}</p>
      <ProductGrid />
    </div>
  );
}
`,
          },
          note: "Also passes: the grid has no props, so memo always skips it. It works, but the structural fix is simpler and keeps working if someone later passes an inline prop.",
        },
      ],
    },
    // ------------------------------------------------------------------ 3
    {
      id: "w10-03",
      title: "Pass children instead",
      difficulty: 2,
      prompt: `<p><code>Highlight</code> draws a ring around a section when you click <b>Toggle highlight</b>, but every toggle also re-renders the expensive <code>FeaturedProducts</code> inside it.</p>
<ul>
<li>Change <code>Highlight</code> to accept a <code>children</code> prop and render it inside the section (after the button).</li>
<li>In <code>App</code>, render <code>&lt;Highlight&gt;&lt;FeaturedProducts /&gt;&lt;/Highlight&gt;</code>.</li>
<li>Toggling must not re-render <code>FeaturedProducts</code>. The section (<code>data-testid="box"</code>) must still get the classes <code>ring-2 ring-blue-500</code> when highlighted.</li>
</ul>`,
      hint: "Elements passed as <code>children</code> are created by <code>App</code>, which doesn't re-render when <code>Highlight</code>'s state changes, so React reuses them.",
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function FeaturedProducts() {
  console.log("render FeaturedProducts");
  return (
    <div>
      <h3 className="font-semibold">Featured products</h3>
      <ul className="text-slate-600">
        {products.slice(0, 3).map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}

export function Highlight() {
  const [on, setOn] = useState(false);
  return (
    <section data-testid="box" className={"space-y-3 rounded-xl p-4 " + (on ? "ring-2 ring-blue-500" : "")}>
      <button onClick={() => setOn(!on)} className="rounded-md bg-slate-100 px-3 py-1">
        Toggle highlight
      </button>
      <FeaturedProducts />
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Highlight />
    </div>
  );
}
`,
      },
      tests: `
const featuredRenders = () => logs.filter((l) => l.text === "render FeaturedProducts").length;
test("Highlight renders its children", () => {
  render(<mod.Highlight><p>Hello child</p></mod.Highlight>);
  expect(screen.getByText("Hello child")).toBeInTheDocument();
});
test("App still shows the featured products", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Featured products" })).toBeInTheDocument();
});
test("toggling adds and removes the ring", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Toggle highlight" }));
  expect(screen.getByTestId("box")).toHaveClass("ring-2", "ring-blue-500");
  await user.click(screen.getByRole("button", { name: "Toggle highlight" }));
  expect(screen.getByTestId("box")).not.toHaveClass("ring-2");
});
test("toggling does not re-render FeaturedProducts", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Toggle highlight" }));
  await user.click(screen.getByRole("button", { name: "Toggle highlight" }));
  expect(featuredRenders()).toBe(1);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function FeaturedProducts() {
  console.log("render FeaturedProducts");
  return (
    <div>
      <h3 className="font-semibold">Featured products</h3>
      <ul className="text-slate-600">
        {products.slice(0, 3).map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}

export function Highlight({ children }) {
  const [on, setOn] = useState(false);
  return (
    <section data-testid="box" className={"space-y-3 rounded-xl p-4 " + (on ? "ring-2 ring-blue-500" : "")}>
      <button onClick={() => setOn(!on)} className="rounded-md bg-slate-100 px-3 py-1">
        Toggle highlight
      </button>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Highlight>
        <FeaturedProducts />
      </Highlight>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState, type ReactNode } from "react";
import { products } from "shopverse";

export function FeaturedProducts() {
  console.log("render FeaturedProducts");
  return (
    <div>
      <h3 className="font-semibold">Featured products</h3>
      <ul className="text-slate-600">
        {products.slice(0, 3).map((p: { id: number; name: string }) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}

export function Highlight({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  return (
    <section data-testid="box" className={"space-y-3 rounded-xl p-4 " + (on ? "ring-2 ring-blue-500" : "")}>
      <button onClick={() => setOn(!on)} className="rounded-md bg-slate-100 px-3 py-1">
        Toggle highlight
      </button>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Highlight>
        <FeaturedProducts />
      </Highlight>
    </div>
  );
}
`,
          },
          note: "This pattern is everywhere: layouts, modals, cards, providers. A wrapper with state can't slow down content it merely receives.",
        },
      ],
    },
    // ------------------------------------------------------------------ 4
    {
      id: "w10-04",
      title: "React.memo",
      difficulty: 2,
      prompt: `<p>Every click on <b>Add to cart</b> re-renders all three <code>ProductRow</code>s, even though their products never change.</p>
<p>Make clicking <b>Add to cart</b> update <b>Cart items: N</b> without re-rendering any <code>ProductRow</code>. Keep the <code>console.log("render row " + product.id)</code> line, and keep the rows on the page.</p>`,
      hint: ["Wrap the component: <code>export const ProductRow = memo(function ProductRow({ product }) { … })</code>.", "Make sure each row keeps receiving the <i>same</i> product object (no <code>{ ...p }</code> copies)."],
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

const featured = products.slice(0, 3);

export function ProductRow({ product }) {
  console.log("render row " + product.id);
  return (
    <li className="flex justify-between py-2">
      <span>{product.name}</span>
      <span className="text-slate-500">\${product.price}</span>
    </li>
  );
}

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div className="max-w-md space-y-3 p-6">
      <p className="font-medium">Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
      <ul className="divide-y divide-slate-100">
        {featured.map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}
`,
      },
      tests: `
const rowRenders = () => logs.filter((l) => l.text.startsWith("render row")).length;
test("shows the three rows", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getByText("Nova X1 Smartphone")).toBeInTheDocument();
});
test("Add to cart still counts", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(screen.getByText("Cart items: 2")).toBeInTheDocument();
});
test("rows do not re-render when the cart changes", async () => {
  render(<App />);
  expect(rowRenders()).toBe(3);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(rowRenders()).toBe(3);
});`,
      solutions: [
        {
          label: "React.memo",
          files: {
            "App.jsx": `import { useState, memo } from "react";
import { products } from "shopverse";

const featured = products.slice(0, 3);

export const ProductRow = memo(function ProductRow({ product }) {
  console.log("render row " + product.id);
  return (
    <li className="flex justify-between py-2">
      <span>{product.name}</span>
      <span className="text-slate-500">\${product.price}</span>
    </li>
  );
});

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div className="max-w-md space-y-3 p-6">
      <p className="font-medium">Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
      <ul className="divide-y divide-slate-100">
        {featured.map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState, memo } from "react";
import { products } from "shopverse";

type Product = { id: number; name: string; price: number };
const featured: Product[] = products.slice(0, 3);

export const ProductRow = memo(function ProductRow({ product }: { product: Product }) {
  console.log("render row " + product.id);
  return (
    <li className="flex justify-between py-2">
      <span>{product.name}</span>
      <span className="text-slate-500">\${product.price}</span>
    </li>
  );
});

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div className="max-w-md space-y-3 p-6">
      <p className="font-medium">Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
      <ul className="divide-y divide-slate-100">
        {featured.map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}
`,
          },
          note: "Naming the inner function (<code>function ProductRow</code>) keeps a readable name in error messages and React DevTools.",
        },
        {
          label: "move the cart state down",
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

const featured = products.slice(0, 3);

export function ProductRow({ product }) {
  console.log("render row " + product.id);
  return (
    <li className="flex justify-between py-2">
      <span>{product.name}</span>
      <span className="text-slate-500">\${product.price}</span>
    </li>
  );
}

function CartButton() {
  const [cart, setCart] = useState(0);
  return (
    <>
      <p className="font-medium">Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </>
  );
}

export default function App() {
  return (
    <div className="max-w-md space-y-3 p-6">
      <CartButton />
      <ul className="divide-y divide-slate-100">
        {featured.map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}
`,
          },
          note: "Structure before memo: if the cart count doesn't need to live in <code>App</code>, moving it into its own component solves the problem without any comparison cost.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState, memo } from "react";
import { products } from "shopverse";

const featured = products.slice(0, 3);

export const ProductRow = memo(function ProductRow({ product }) {
  console.log("render row " + product.id);
  return <li className="flex justify-between py-2"><span>{product.name}</span></li>;
});

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div>
      <p>Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)}>Add to cart</button>
      <ul>{featured.map((p) => <ProductRow key={p.id} product={{ ...p }} />)}</ul>
    </div>
  );
}
`,
          },
        },
      ],
    },
    // ------------------------------------------------------------------ 5
    {
      id: "w10-05",
      title: "useCallback for memoized children",
      difficulty: 3,
      prompt: `<p><code>FavoriteButton</code> is already wrapped in <code>memo</code>, yet clicking <b>Refresh</b> re-renders all four buttons. Fix <code>App</code> so that:</p>
<ul>
<li>Clicking <b>Refresh</b> (which updates <b>Refreshed N times</b>) re-renders <b>no</b> <code>FavoriteButton</code>.</li>
<li>Saving a product re-renders <b>only that product's</b> button. Its label changes from <b>Save &lt;name&gt;</b> to <b>Saved &lt;name&gt;</b>.</li>
<li>Saving two products one after the other keeps <b>both</b> saved.</li>
</ul>
<p>Don't change <code>FavoriteButton</code> or its log line.</p>`,
      hint: ["<code>toggleFavorite</code> is a new function on every render, which defeats <code>memo</code>.", "Wrap it in <code>useCallback(…, [])</code>, and use a functional update <code>setFavorites((f) =&gt; …)</code> so it doesn't need <code>favorites</code> as a dependency."],
      files: {
        "App.jsx": `import { useState, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return (
    <button
      aria-pressed={isFavorite}
      onClick={() => onToggle(id)}
      className={"w-full rounded-lg border px-3 py-2 text-left " + (isFavorite ? "border-blue-500 bg-blue-50" : "border-slate-200")}
    >
      {isFavorite ? "Saved" : "Save"} {name}
    </button>
  );
});

export default function App() {
  const [favorites, setFavorites] = useState([]);
  const [refreshes, setRefreshes] = useState(0);

  function toggleFavorite(id) {
    setFavorites(favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id]);
  }

  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setRefreshes(refreshes + 1)} className="rounded-md bg-slate-100 px-3 py-1">Refresh</button>
        <p className="text-sm text-slate-500">Refreshed {refreshes} times</p>
      </div>
      {items.map((p) => (
        <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />
      ))}
    </div>
  );
}
`,
      },
      tests: `
const favRenders = () => logs.filter((l) => l.text.startsWith("render FavoriteButton"));
test("Refresh does not re-render the buttons", async () => {
  render(<App />);
  expect(favRenders()).toHaveLength(4);
  await user.click(screen.getByRole("button", { name: "Refresh" }));
  await user.click(screen.getByRole("button", { name: "Refresh" }));
  expect(screen.getByText("Refreshed 2 times")).toBeInTheDocument();
  expect(favRenders()).toHaveLength(4);
});
test("saving re-renders only that product's button", async () => {
  render(<App />);
  const before = logs.length;
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Pro" }));
  const after = logs.slice(before).filter((l) => l.text.startsWith("render FavoriteButton")).map((l) => l.text);
  expect(after).toEqual(["render FavoriteButton 2"]);
  expect(screen.getByRole("button", { name: "Saved Nova X1 Pro" })).toHaveAttribute("aria-pressed", "true");
});
test("two saves in a row both stick", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Smartphone" }));
  await user.click(screen.getByRole("button", { name: "Save Pixelite 8" }));
  expect(screen.getByRole("button", { name: "Saved Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Saved Pixelite 8" })).toBeInTheDocument();
});
test("clicking a saved product un-saves it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Smartphone" }));
  await user.click(screen.getByRole("button", { name: "Saved Nova X1 Smartphone" }));
  expect(screen.getByRole("button", { name: "Save Nova X1 Smartphone" })).toHaveAttribute("aria-pressed", "false");
});`,
      solutions: [
        {
          label: "useCallback + functional update",
          files: {
            "App.jsx": `import { useState, useCallback, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return (
    <button
      aria-pressed={isFavorite}
      onClick={() => onToggle(id)}
      className={"w-full rounded-lg border px-3 py-2 text-left " + (isFavorite ? "border-blue-500 bg-blue-50" : "border-slate-200")}
    >
      {isFavorite ? "Saved" : "Save"} {name}
    </button>
  );
});

export default function App() {
  const [favorites, setFavorites] = useState([]);
  const [refreshes, setRefreshes] = useState(0);

  const toggleFavorite = useCallback((id) => {
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }, []);

  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setRefreshes(refreshes + 1)} className="rounded-md bg-slate-100 px-3 py-1">Refresh</button>
        <p className="text-sm text-slate-500">Refreshed {refreshes} times</p>
      </div>
      {items.map((p) => (
        <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />
      ))}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState, useCallback, memo } from "react";
import { products } from "shopverse";

type Item = { id: number; name: string };
const items: Item[] = products.slice(0, 4);

type FavoriteButtonProps = { id: number; name: string; isFavorite: boolean; onToggle: (id: number) => void };

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }: FavoriteButtonProps) {
  console.log("render FavoriteButton " + id);
  return (
    <button
      aria-pressed={isFavorite}
      onClick={() => onToggle(id)}
      className={"w-full rounded-lg border px-3 py-2 text-left " + (isFavorite ? "border-blue-500 bg-blue-50" : "border-slate-200")}
    >
      {isFavorite ? "Saved" : "Save"} {name}
    </button>
  );
});

export default function App() {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [refreshes, setRefreshes] = useState(0);

  const toggleFavorite = useCallback((id: number) => {
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }, []);

  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setRefreshes(refreshes + 1)} className="rounded-md bg-slate-100 px-3 py-1">Refresh</button>
        <p className="text-sm text-slate-500">Refreshed {refreshes} times</p>
      </div>
      {items.map((p) => (
        <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />
      ))}
    </div>
  );
}
`,
          },
          note: "The empty dependency array keeps one function forever. That's only safe because the functional update reads the latest <code>favorites</code> from React instead of from the closure.",
        },
        {
          label: "useReducer's stable dispatch",
          files: {
            "App.jsx": `import { useState, useReducer, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return (
    <button
      aria-pressed={isFavorite}
      onClick={() => onToggle(id)}
      className={"w-full rounded-lg border px-3 py-2 text-left " + (isFavorite ? "border-blue-500 bg-blue-50" : "border-slate-200")}
    >
      {isFavorite ? "Saved" : "Save"} {name}
    </button>
  );
});

function favoritesReducer(favorites, id) {
  return favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
}

export default function App() {
  const [favorites, toggleFavorite] = useReducer(favoritesReducer, []);
  const [refreshes, setRefreshes] = useState(0);

  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setRefreshes(refreshes + 1)} className="rounded-md bg-slate-100 px-3 py-1">Refresh</button>
        <p className="text-sm text-slate-500">Refreshed {refreshes} times</p>
      </div>
      {items.map((p) => (
        <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />
      ))}
    </div>
  );
}
`,
          },
          note: "React guarantees <code>dispatch</code> never changes, so it can be passed straight to memoized children. Here the \"action\" is simply the product id.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState, useCallback, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return <button aria-pressed={isFavorite} onClick={() => onToggle(id)}>{isFavorite ? "Saved" : "Save"} {name}</button>;
});

export default function App() {
  const [favorites, setFavorites] = useState([]);
  const [refreshes, setRefreshes] = useState(0);
  const toggleFavorite = useCallback((id) => {
    setFavorites(favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id]);
  }, [favorites]);
  return (
    <div>
      <button onClick={() => setRefreshes(refreshes + 1)}>Refresh</button>
      <p>Refreshed {refreshes} times</p>
      {items.map((p) => <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />)}
    </div>
  );
}
`,
          },
        },
        {
          files: {
            "App.jsx": `import { useState, useCallback, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return <button aria-pressed={isFavorite} onClick={() => onToggle(id)}>{isFavorite ? "Saved" : "Save"} {name}</button>;
});

export default function App() {
  const [favorites, setFavorites] = useState([]);
  const [refreshes, setRefreshes] = useState(0);
  const toggleFavorite = useCallback((id) => {
    setFavorites(favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id]);
  }, []);
  return (
    <div>
      <button onClick={() => setRefreshes(refreshes + 1)}>Refresh</button>
      <p>Refreshed {refreshes} times</p>
      {items.map((p) => <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />)}
    </div>
  );
}
`,
          },
        },
      ],
    },
    // ------------------------------------------------------------------ 6
    {
      id: "w10-06",
      title: "useMemo for an expensive sort",
      difficulty: 2,
      prompt: `<p>Sorting the catalog is expensive (imagine 50,000 products). Right now <code>sortProducts</code> runs on every render, even when you only click <b>Toggle dark</b>.</p>
<p>Make sure toggling dark mode doesn't sort again, while changing <b>Sort by</b> (<b>Name</b> or <b>Price</b>) still re-sorts. Keep <code>sortProducts</code> and its <code>console.log("sorting")</code> line. The wrapper (<code>data-testid="page"</code>) must still get the class <code>dark</code> when dark mode is on.</p>`,
      hint: "<code>const sorted = useMemo(() =&gt; sortProducts(products, sortBy), [sortBy]);</code>",
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function sortProducts(list, sortBy) {
  console.log("sorting");
  return [...list].sort((a, b) =>
    sortBy === "price" ? a.price - b.price || a.id - b.id : a.name.localeCompare(b.name)
  );
}

export default function App() {
  const [sortBy, setSortBy] = useState("name");
  const [dark, setDark] = useState(false);
  const sorted = sortProducts(products, sortBy);

  return (
    <div data-testid="page" className={"space-y-3 p-6 " + (dark ? "dark bg-slate-900 text-white" : "")}>
      <div className="flex gap-3">
        <button onClick={() => setDark(!dark)} className="rounded-md border border-slate-300 px-3 py-1">Toggle dark</button>
        <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1 text-slate-900">
          <option value="name">Name</option>
          <option value="price">Price</option>
        </select>
      </div>
      <ol className="list-decimal pl-6">
        {sorted.slice(0, 5).map((p) => <li key={p.id}>{p.name}</li>)}
      </ol>
    </div>
  );
}
`,
      },
      tests: `
import { products } from "shopverse";
const sorts = () => logs.filter((l) => l.text === "sorting").length;
const firstItem = () => screen.getAllByRole("listitem")[0].textContent;

test("sorts by name at first", () => {
  render(<App />);
  const expected = [...products].sort((a, b) => a.name.localeCompare(b.name))[0].name;
  expect(firstItem()).toBe(expected);
});
test("toggling dark mode does not sort again", async () => {
  render(<App />);
  const before = sorts();
  await user.click(screen.getByRole("button", { name: "Toggle dark" }));
  await user.click(screen.getByRole("button", { name: "Toggle dark" }));
  await user.click(screen.getByRole("button", { name: "Toggle dark" }));
  expect(screen.getByTestId("page")).toHaveClass("dark");
  expect(sorts()).toBe(before);
});
test("changing Sort by re-sorts", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Sort by"), "price");
  expect(firstItem()).toBe("SQL for Beginners");
});`,
      solutions: [
        {
          label: "useMemo",
          files: {
            "App.jsx": `import { useState, useMemo } from "react";
import { products } from "shopverse";

export function sortProducts(list, sortBy) {
  console.log("sorting");
  return [...list].sort((a, b) =>
    sortBy === "price" ? a.price - b.price || a.id - b.id : a.name.localeCompare(b.name)
  );
}

export default function App() {
  const [sortBy, setSortBy] = useState("name");
  const [dark, setDark] = useState(false);
  const sorted = useMemo(() => sortProducts(products, sortBy), [sortBy]);

  return (
    <div data-testid="page" className={"space-y-3 p-6 " + (dark ? "dark bg-slate-900 text-white" : "")}>
      <div className="flex gap-3">
        <button onClick={() => setDark(!dark)} className="rounded-md border border-slate-300 px-3 py-1">Toggle dark</button>
        <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1 text-slate-900">
          <option value="name">Name</option>
          <option value="price">Price</option>
        </select>
      </div>
      <ol className="list-decimal pl-6">
        {sorted.slice(0, 5).map((p) => <li key={p.id}>{p.name}</li>)}
      </ol>
    </div>
  );
}
`,
          },
          note: "<code>products</code> is a module-level constant, so only <code>sortBy</code> needs to be a dependency. If the list came from props or state, it would belong in the array too.",
        },
        {
          label: "lift the theme into a wrapper",
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function sortProducts(list, sortBy) {
  console.log("sorting");
  return [...list].sort((a, b) =>
    sortBy === "price" ? a.price - b.price || a.id - b.id : a.name.localeCompare(b.name)
  );
}

function ThemeShell({ children }) {
  const [dark, setDark] = useState(false);
  return (
    <div data-testid="page" className={"space-y-3 p-6 " + (dark ? "dark bg-slate-900 text-white" : "")}>
      <button onClick={() => setDark(!dark)} className="rounded-md border border-slate-300 px-3 py-1">Toggle dark</button>
      {children}
    </div>
  );
}

function Catalog() {
  const [sortBy, setSortBy] = useState("name");
  const sorted = sortProducts(products, sortBy);
  return (
    <>
      <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}
        className="rounded-md border border-slate-300 px-2 py-1 text-slate-900">
        <option value="name">Name</option>
        <option value="price">Price</option>
      </select>
      <ol className="list-decimal pl-6">
        {sorted.slice(0, 5).map((p) => <li key={p.id}>{p.name}</li>)}
      </ol>
    </>
  );
}

export default function App() {
  return (
    <ThemeShell>
      <Catalog />
    </ThemeShell>
  );
}
`,
          },
          note: "No memoization at all: the theme state moved into a wrapper that receives the catalog as <code>children</code>, so toggling it never re-renders <code>Catalog</code>.",
        },
      ],
    },
    // ------------------------------------------------------------------ 7
    {
      id: "w10-07",
      title: "Same position, same state",
      difficulty: 2,
      prompt: `<p>In the quiz game, two players take turns. Aarav scores 2 points, you click <b>Next player</b>, and Emma starts with 2 points too.</p>
<p>Fix it so that each turn starts with <b>Score: 0</b> for the new player. The heading shows the player's name (<b>Aarav</b> or <b>Emma</b>) and <b>Add point</b> adds one.</p>`,
      hint: ["Both branches render a <code>Scoreboard</code> in the same spot, so React treats them as the same component.", "Give each a different <code>key</code>, or render them in different positions."],
      files: {
        "App.jsx": `import { useState } from "react";

function Scoreboard({ player }) {
  const [score, setScore] = useState(0);
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-4">
      <h3 className="text-lg font-semibold">{player}</h3>
      <p>Score: {score}</p>
      <button onClick={() => setScore(score + 1)} className="rounded-md bg-blue-600 px-3 py-1 text-white">
        Add point
      </button>
    </div>
  );
}

export default function App() {
  const [isAarav, setIsAarav] = useState(true);
  return (
    <div className="max-w-xs space-y-3 p-6">
      {isAarav ? <Scoreboard player="Aarav" /> : <Scoreboard player="Emma" />}
      <button onClick={() => setIsAarav(!isAarav)} className="text-sm text-blue-700 underline">
        Next player
      </button>
    </div>
  );
}
`,
      },
      tests: `
test("Add point counts", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add point" }));
  await user.click(screen.getByRole("button", { name: "Add point" }));
  expect(screen.getByText("Score: 2")).toBeInTheDocument();
});
test("the next player starts at 0", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add point" }));
  await user.click(screen.getByRole("button", { name: "Add point" }));
  await user.click(screen.getByRole("button", { name: "Next player" }));
  expect(screen.getByRole("heading", { name: "Emma" })).toBeInTheDocument();
  expect(screen.getByText("Score: 0")).toBeInTheDocument();
});`,
      solutions: [
        {
          label: "different keys",
          files: {
            "App.jsx": `import { useState } from "react";

function Scoreboard({ player }) {
  const [score, setScore] = useState(0);
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-4">
      <h3 className="text-lg font-semibold">{player}</h3>
      <p>Score: {score}</p>
      <button onClick={() => setScore(score + 1)} className="rounded-md bg-blue-600 px-3 py-1 text-white">
        Add point
      </button>
    </div>
  );
}

export default function App() {
  const [isAarav, setIsAarav] = useState(true);
  return (
    <div className="max-w-xs space-y-3 p-6">
      {isAarav ? <Scoreboard key="Aarav" player="Aarav" /> : <Scoreboard key="Emma" player="Emma" />}
      <button onClick={() => setIsAarav(!isAarav)} className="text-sm text-blue-700 underline">
        Next player
      </button>
    </div>
  );
}
`,
          },
          note: "Different keys make them different components to React, so switching unmounts one and mounts the other with fresh state.",
        },
        {
          label: "different positions",
          files: {
            "App.jsx": `import { useState } from "react";

function Scoreboard({ player }) {
  const [score, setScore] = useState(0);
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-4">
      <h3 className="text-lg font-semibold">{player}</h3>
      <p>Score: {score}</p>
      <button onClick={() => setScore(score + 1)} className="rounded-md bg-blue-600 px-3 py-1 text-white">
        Add point
      </button>
    </div>
  );
}

export default function App() {
  const [isAarav, setIsAarav] = useState(true);
  return (
    <div className="max-w-xs space-y-3 p-6">
      {isAarav && <Scoreboard player="Aarav" />}
      {!isAarav && <Scoreboard player="Emma" />}
      <button onClick={() => setIsAarav(!isAarav)} className="text-sm text-blue-700 underline">
        Next player
      </button>
    </div>
  );
}
`,
          },
          note: "Two separate <code>{… &amp;&amp; …}</code> slots are two positions in the tree (the <code>false</code> one is an empty slot), so each player has their own spot.",
        },
      ],
    },
    // ------------------------------------------------------------------ 8
    {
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
    },
    // ------------------------------------------------------------------ 9
    {
      id: "w10-09",
      title: "BOSS: Tune the catalog page",
      difficulty: 4,
      prompt: `<p>The full catalog page is slow. It has a <b>Category</b> select (<b>All</b> plus each category), a <b>Cart: N</b> counter, a <b>Gift note</b> input, and a grid of <code>ProductCard</code>s with an <b>Add &lt;product name&gt;</b> button each.</p>
<p>Optimise it so that:</p>
<ul>
<li>Clicking an <b>Add …</b> button updates <b>Cart: N</b> and re-renders <b>no</b> cards. Adding two different products counts 2.</li>
<li>Typing in <b>Gift note</b> re-renders no cards and doesn't filter again.</li>
<li>Choosing a category shows only that category's products and filters <b>exactly once</b>.</li>
</ul>
<p>Keep <code>filterProducts</code> and both log lines (<code>"render card " + id</code> and <code>"filtering"</code>). Keep all 24 products visible under <b>All</b>.</p>`,
      hint: [
        "Three tools, one per problem: <code>memo</code> for <code>ProductCard</code>, <code>useCallback</code> for the add handler, <code>useMemo</code> for the filtered list.",
        "The add handler needs a functional update, <code>setCart((c) =&gt; [...c, id])</code>, so its dependency array can stay empty.",
        "Alternatively, move the gift note into its own component: then typing doesn't re-render the page at all.",
      ],
      files: {
        "App.jsx": `import { useState } from "react";
import { products, categories } from "shopverse";

export function filterProducts(list, category) {
  console.log("filtering");
  return category === "All" ? list : list.filter((p) => p.category === category);
}

export function ProductCard({ product, onAdd }) {
  console.log("render card " + product.id);
  return (
    <li className="space-y-2 rounded-xl border border-slate-200 p-3">
      <h3 className="font-medium">{product.name}</h3>
      <p className="text-sm text-slate-500">\${product.price}</p>
      <button onClick={() => onAdd(product.id)} className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white">
        Add {product.name}
      </button>
    </li>
  );
}

export default function App() {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [note, setNote] = useState("");

  const visible = filterProducts(products, category);
  function addToCart(id) {
    setCart([...cart, id]);
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <p className="font-medium">Cart: {cart.length}</p>
        <input aria-label="Gift note" value={note} onChange={(e) => setNote(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1" />
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {visible.map((p) => <ProductCard key={p.id} product={p} onAdd={addToCart} />)}
      </ul>
    </div>
  );
}
`,
      },
      tests: `
const cardRenders = () => logs.filter((l) => l.text.startsWith("render card")).length;
const filters = () => logs.filter((l) => l.text === "filtering").length;

test("shows all 24 products under All", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem")).toHaveLength(24);
});
test("adding to the cart re-renders no cards", async () => {
  render(<App />);
  const before = cardRenders();
  await user.click(screen.getByRole("button", { name: "Add AirBuds Wireless" }));
  await user.click(screen.getByRole("button", { name: "Add Yoga Mat" }));
  expect(screen.getByText("Cart: 2")).toBeInTheDocument();
  expect(cardRenders()).toBe(before);
});
test("typing a gift note re-renders no cards and does not filter", async () => {
  render(<App />);
  const cards = cardRenders(), filtered = filters();
  await user.type(screen.getByLabelText("Gift note"), "hello");
  expect(screen.getByLabelText("Gift note")).toHaveValue("hello");
  expect(cardRenders()).toBe(cards);
  expect(filters()).toBe(filtered);
});
test("choosing a category filters exactly once", async () => {
  render(<App />);
  const filtered = filters();
  await user.selectOptions(screen.getByLabelText("Category"), "Audio");
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  expect(screen.getByText("BassPro Headphones")).toBeInTheDocument();
  expect(filters()).toBe(filtered + 1);
});`,
      solutions: [
        {
          label: "memo + useCallback + useMemo",
          files: {
            "App.jsx": `import { useState, useMemo, useCallback, memo } from "react";
import { products, categories } from "shopverse";

export function filterProducts(list, category) {
  console.log("filtering");
  return category === "All" ? list : list.filter((p) => p.category === category);
}

export const ProductCard = memo(function ProductCard({ product, onAdd }) {
  console.log("render card " + product.id);
  return (
    <li className="space-y-2 rounded-xl border border-slate-200 p-3">
      <h3 className="font-medium">{product.name}</h3>
      <p className="text-sm text-slate-500">\${product.price}</p>
      <button onClick={() => onAdd(product.id)} className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white">
        Add {product.name}
      </button>
    </li>
  );
});

export default function App() {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [note, setNote] = useState("");

  const visible = useMemo(() => filterProducts(products, category), [category]);
  const addToCart = useCallback((id) => setCart((c) => [...c, id]), []);

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <p className="font-medium">Cart: {cart.length}</p>
        <input aria-label="Gift note" value={note} onChange={(e) => setNote(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1" />
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {visible.map((p) => <ProductCard key={p.id} product={p} onAdd={addToCart} />)}
      </ul>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState, useMemo, useCallback, memo } from "react";
import { products, categories } from "shopverse";

type Product = { id: number; name: string; price: number; category: string };

export function filterProducts(list: Product[], category: string): Product[] {
  console.log("filtering");
  return category === "All" ? list : list.filter((p) => p.category === category);
}

type CardProps = { product: Product; onAdd: (id: number) => void };

export const ProductCard = memo(function ProductCard({ product, onAdd }: CardProps) {
  console.log("render card " + product.id);
  return (
    <li className="space-y-2 rounded-xl border border-slate-200 p-3">
      <h3 className="font-medium">{product.name}</h3>
      <p className="text-sm text-slate-500">\${product.price}</p>
      <button onClick={() => onAdd(product.id)} className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white">
        Add {product.name}
      </button>
    </li>
  );
});

export default function App() {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<number[]>([]);
  const [note, setNote] = useState("");

  const visible = useMemo(() => filterProducts(products, category), [category]);
  const addToCart = useCallback((id: number) => setCart((c) => [...c, id]), []);

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1">
          <option>All</option>
          {categories.map((c: string) => <option key={c}>{c}</option>)}
        </select>
        <p className="font-medium">Cart: {cart.length}</p>
        <input aria-label="Gift note" value={note} onChange={(e) => setNote(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1" />
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {visible.map((p) => <ProductCard key={p.id} product={p} onAdd={addToCart} />)}
      </ul>
    </div>
  );
}
`,
          },
          note: "Each tool fixes one leak: <code>useMemo</code> keeps <code>visible</code> (and each <code>product</code> object) the same, <code>useCallback</code> keeps <code>onAdd</code> the same, and <code>memo</code> lets cards skip when both are unchanged. Remove any one and some test fails.",
        },
        {
          label: "structure + reducer",
          files: {
            "App.jsx": `import { useState, useMemo, useReducer, memo } from "react";
import { products, categories } from "shopverse";

export function filterProducts(list, category) {
  console.log("filtering");
  return category === "All" ? list : list.filter((p) => p.category === category);
}

export const ProductCard = memo(function ProductCard({ product, onAdd }) {
  console.log("render card " + product.id);
  return (
    <li className="space-y-2 rounded-xl border border-slate-200 p-3">
      <h3 className="font-medium">{product.name}</h3>
      <p className="text-sm text-slate-500">\${product.price}</p>
      <button onClick={() => onAdd(product.id)} className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white">
        Add {product.name}
      </button>
    </li>
  );
});

// The note has its own state, so typing never re-renders the page.
function GiftNote() {
  const [note, setNote] = useState("");
  return (
    <input aria-label="Gift note" value={note} onChange={(e) => setNote(e.target.value)}
      className="rounded-md border border-slate-300 px-2 py-1" />
  );
}

export default function App() {
  const [category, setCategory] = useState("All");
  const [cart, addToCart] = useReducer((items, id) => [...items, id], []); // dispatch is stable

  const visible = useMemo(() => filterProducts(products, category), [category]);

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <p className="font-medium">Cart: {cart.length}</p>
        <GiftNote />
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {visible.map((p) => <ProductCard key={p.id} product={p} onAdd={addToCart} />)}
      </ul>
    </div>
  );
}
`,
          },
          note: "Moving state down removes the note problem without any memoization, and <code>useReducer</code>'s <code>dispatch</code> is a ready-made stable callback. Cards still need <code>memo</code> because the cart count lives in their parent.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState, useMemo, memo } from "react";
import { products, categories } from "shopverse";

export function filterProducts(list, category) {
  console.log("filtering");
  return category === "All" ? list : list.filter((p) => p.category === category);
}

export const ProductCard = memo(function ProductCard({ product, onAdd }) {
  console.log("render card " + product.id);
  return <li><h3>{product.name}</h3><button onClick={() => onAdd(product.id)}>Add {product.name}</button></li>;
});

export default function App() {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [note, setNote] = useState("");
  const visible = useMemo(() => filterProducts(products, category), [category]);
  return (
    <div>
      <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      <p>Cart: {cart.length}</p>
      <input aria-label="Gift note" value={note} onChange={(e) => setNote(e.target.value)} />
      <ul>{visible.map((p) => <ProductCard key={p.id} product={p} onAdd={(id) => setCart((c) => [...c, id])} />)}</ul>
    </div>
  );
}
`,
          },
        },
      ],
    },
  ],
});
