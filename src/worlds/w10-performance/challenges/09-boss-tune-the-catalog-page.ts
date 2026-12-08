import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 9
export const challenge: Challenge = {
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
};
