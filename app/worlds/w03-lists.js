RQ.world({
  id: 3,
  title: "Lists & Conditional Rendering",
  icon: "list",
  tagline: "Turn arrays into UI with map and key, and show the right thing for every situation.",
  keywords: ["map", "key", "filter", "sort", "? :", "&&", "null", "early return", "<Fragment key>"],
  lesson: `
<p>A store is mostly lists: products, reviews, cart lines, orders. And most of the UI depends on conditions: is it in stock, is the cart empty, is the order shipped?
This world covers both.</p>

<h2>1. Rendering a list with map</h2>
<p>JSX can render an <b>array of elements</b>. The usual way to get one is <code>array.map()</code>: turn each data item into a piece of JSX.</p>
<div data-example="basic"></div>
<ul>
<li><code>products.map((p) =&gt; &lt;li key={p.id}&gt;{p.name}&lt;/li&gt;)</code> returns a new array of <code>&lt;li&gt;</code> elements, and React renders them in order.</li>
<li>Use parentheses after the arrow, <code>(p) =&gt; ( … )</code>, to return JSX that spans several lines. With curly braces you need an explicit <code>return</code>.</li>
</ul>
<div class="warn">A very common slip: <code>items.map((p) =&gt; { &lt;li&gt;{p.name}&lt;/li&gt; })</code> renders nothing, because curly braces start a function body and nothing is returned.</div>

<h2>2. Keys</h2>
<p>Every element in a list needs a <code>key</code> prop. React uses keys to match items between renders: which one is new, which moved, which was removed.
Without keys, React prints a warning in the console: <i>Each child in a list should have a unique "key" prop.</i></p>
<div data-example="missingKey"></div>
<table>
<tr><th>Rule</th><th>Why</th></tr>
<tr><td>Unique among siblings</td><td>Two items with the same key confuse React. Keys only need to be unique inside one list, not in the whole app.</td></tr>
<tr><td>Stable: the same item keeps the same key</td><td>Take it from your data: <code>product.id</code>, an email, a SKU.</td></tr>
<tr><td>Not <code>Math.random()</code></td><td>A new key on every render makes React destroy and recreate every item, losing their state (and focus).</td></tr>
<tr><td>Array index only for lists that never reorder</td><td>If items are inserted, removed or sorted, index keys attach state to the wrong item.</td></tr>
<tr><td>The key goes on the outermost element returned by <code>map</code></td><td>Not on an element inside it.</td></tr>
</table>
<p>Here is the index-key bug in action. Type a note next to the first product in both lists, then press <b>Reverse</b>. On the left the note jumps to another product, because React matched items by position:</p>
<div data-example="keyBug"></div>
<div class="info">The example uses <code>useState</code> to remember the order and <code>onClick</code> to change it. Both are covered properly in World 4.</div>

<h2>3. Filter, sort and slice before you render</h2>
<p>Prepare the data with normal array methods, then map over the result. React doesn't need special syntax for this.</p>
<div data-example="filterSort"></div>
<div class="warn"><b>Don't mutate props.</b> <code>items.sort()</code> sorts the array <i>in place</i>, changing data that belongs to someone else (and throwing an error if it's frozen).
Copy first: <code>[...items].sort(…)</code>, <code>items.slice().sort(…)</code>, or the newer <code>items.toSorted(…)</code>. <code>filter</code>, <code>map</code> and <code>slice</code> already return new arrays.</div>

<h2>4. Conditional rendering</h2>
<p>There's no <code>v-if</code> or <code>*ngIf</code>: you use JavaScript. Pick the tool that reads best:</p>
<table>
<tr><th>Pattern</th><th>Use it when</th><th>Example</th></tr>
<tr><td><code>if</code> + early <code>return</code></td><td>Whole different output (loading, empty, error)</td><td><code>if (!items.length) return &lt;p&gt;Empty&lt;/p&gt;;</code></td></tr>
<tr><td>Ternary <code>? :</code></td><td>Either A or B, inline</td><td><code>{inStock ? "In stock" : "Sold out"}</code></td></tr>
<tr><td><code>&amp;&amp;</code></td><td>Show something or nothing</td><td><code>{onSale &amp;&amp; &lt;Badge /&gt;}</code></td></tr>
<tr><td><code>return null</code></td><td>The component should render nothing at all</td><td><code>if (!visible) return null;</code></td></tr>
<tr><td>Object map / <code>switch</code></td><td>Many variants (status, size, type)</td><td><code>const styles = { shipped: "…", delivered: "…" }</code></td></tr>
</table>
<div data-example="conditional"></div>

<h3>The 0 &amp;&amp; trap</h3>
<p><code>&amp;&amp;</code> returns its left side when that side is falsy. React skips <code>false</code>, <code>null</code> and <code>undefined</code>, but it <b>renders numbers</b>, including <code>0</code>.
So <code>{count &amp;&amp; &lt;Badge /&gt;}</code> shows a stray <b>0</b> when the count is zero.</p>
<div data-example="zeroTrap"></div>
<div class="tip">Make the left side a real boolean: <code>{count &gt; 0 &amp;&amp; …}</code>, or use a ternary: <code>{count ? … : null}</code>.</div>

<h3>Variant maps</h3>
<p>When a value can be one of several cases, a lookup object is often clearer than a chain of ternaries:</p>
<div data-example="variants"></div>

<h2>5. Nested lists and keyed fragments</h2>
<p>Lists can contain lists: group the data first, then map twice. When one item renders several siblings without a wrapper, use <code>&lt;Fragment key={…}&gt;</code>: the short <code>&lt;&gt;</code> syntax can't take a key.</p>
<div data-example="nested"></div>

<div class="ts-note"><p>Describe your data once and reuse the type: <code>type Product = { id: number; name: string; price: number }</code>, then type list props as <code>{ items: Product[] }</code>.
For variant maps, a union plus <code>Record</code> makes TypeScript check you covered every case: <code>type Status = "shipped" | "delivered"; const labels: Record&lt;Status, string&gt; = { … }</code>.</p></div>
<div data-example="typed"></div>
`,
  examples: {
    basic: `import { products } from "shopverse";

export default function App() {
  return (
    <ul className="m-6 divide-y divide-slate-200 rounded-xl border border-slate-200">
      {products.slice(0, 5).map((p) => (
        <li key={p.id} className="flex justify-between px-4 py-2">
          <span>{p.name}</span>
          <span className="text-slate-500">\${p.price}</span>
        </li>
      ))}
    </ul>
  );
}`,
    missingKey: {
      warns: true,
      code: `const brands = ["Nova", "Aero", "SoundWave"];

// No key: open the Console tab after running to see React's warning.
export default function App() {
  return (
    <ul className="p-6 list-disc pl-10">
      {brands.map((b) => <li>{b}</li>)}
    </ul>
  );
}`,
    },
    keyBug: `import { useState } from "react";

const start = [
  { id: 1, name: "Nova X1" },
  { id: 2, name: "AeroBook 14" },
  { id: 3, name: "AirBuds" },
];

function NoteList({ title, useIndex }) {
  const [items, setItems] = useState(start);
  return (
    <div className="flex-1 rounded-xl border border-slate-200 p-4">
      <div className="mb-2 flex items-center justify-between">
        <b>{title}</b>
        <button
          onClick={() => setItems([...items].reverse())}
          className="rounded bg-blue-600 px-2 py-1 text-sm text-white"
        >
          Reverse
        </button>
      </div>
      {items.map((p, i) => (
        <label key={useIndex ? i : p.id} className="mb-1 flex items-center gap-2">
          <span className="w-24 text-sm">{p.name}</span>
          <input className="flex-1 rounded border px-2 py-1 text-sm" placeholder="note" />
        </label>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <NoteList title="key={index}" useIndex />
      <NoteList title="key={p.id}" />
    </div>
  );
}`,
    filterSort: `import { products } from "shopverse";

export default function App() {
  const cheapAudio = products
    .filter((p) => p.category === "Audio")
    .filter((p) => p.price < 200);
  const byPrice = [...cheapAudio].sort((a, b) => a.price - b.price);

  return (
    <div className="p-6">
      <h2 className="mb-2 font-semibold">Audio under $200, cheapest first</h2>
      <ol className="list-decimal pl-6">
        {byPrice.map((p) => (
          <li key={p.id}>{p.name} (\${p.price})</li>
        ))}
      </ol>
    </div>
  );
}`,
    conditional: `import { products } from "shopverse";

function Availability({ stock }) {
  if (stock === 0) return <span className="text-red-600">Sold out</span>;
  return <span className="text-green-600">{stock < 10 ? "Almost gone" : "In stock"}</span>;
}

export default function App() {
  return (
    <ul className="space-y-1 p-6">
      {products.slice(0, 6).map((p) => (
        <li key={p.id} className="flex gap-3">
          <span className="w-44">{p.name}</span>
          <Availability stock={p.stock} />
          {p.rating >= 4.5 && <span className="rounded bg-blue-100 px-2 text-xs text-blue-700">Top rated</span>}
        </li>
      ))}
    </ul>
  );
}`,
    zeroTrap: `const count = 0;

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <p>Wrong: {count && <b>{count} items in cart</b>}</p>
      <p>Right: {count > 0 && <b>{count} items in cart</b>}</p>
    </div>
  );
}`,
    variants: `const STYLES = {
  delivered: "bg-green-100 text-green-700",
  shipped: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-700",
};

function Pill({ status }) {
  const style = STYLES[status] || "bg-slate-100 text-slate-700";
  return <span className={"rounded-full px-3 py-1 text-sm " + style}>{status}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      {["delivered", "shipped", "cancelled", "lost"].map((s) => <Pill key={s} status={s} />)}
    </div>
  );
}`,
    nested: `import { Fragment } from "react";
import { products } from "shopverse";

export default function App() {
  const groups = {};
  for (const p of products.slice(0, 9)) {
    (groups[p.category] ||= []).push(p);
  }
  return (
    <dl className="p-6">
      {Object.entries(groups).map(([category, items]) => (
        <Fragment key={category}>
          <dt className="mt-3 font-semibold">{category}</dt>
          {items.map((p) => (
            <dd key={p.id} className="ml-4 text-slate-600">{p.name}</dd>
          ))}
        </Fragment>
      ))}
    </dl>
  );
}`,
    typed: {
      ts: true,
      code: `type Status = "delivered" | "shipped" | "cancelled";
type Order = { id: number; status: Status; total: number };

const LABELS: Record<Status, string> = {
  delivered: "Delivered",
  shipped: "On its way",
  cancelled: "Cancelled",
};

const orders: Order[] = [
  { id: 1001, status: "delivered", total: 798 },
  { id: 1002, status: "shipped", total: 149 },
];

export default function App() {
  return (
    <ul className="p-6">
      {orders.map((o) => (
        <li key={o.id}>
          #{o.id}: {LABELS[o.status]} (\${o.total})
        </li>
      ))}
    </ul>
  );
}`,
    },
  },
  challenges: [
    {
      id: "w3-01",
      title: "The product list",
      difficulty: 1,
      prompt: `<p>Finish <code>ProductList</code>: render a <code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> per item in the <code>items</code> prop, showing the item's <code>name</code>.</p>
<p>Give every <code>&lt;li&gt;</code> a proper <code>key</code> (each item has a unique <code>id</code>). <code>App</code> passes all 24 ShopVerse products.</p>`,
      hint: ["<code>{items.map((p) =&gt; &lt;li key={p.id}&gt;{p.name}&lt;/li&gt;)}</code> inside the <code>&lt;ul&gt;</code>."],
      files: {
        "App.jsx": `import { products } from "shopverse";

export function ProductList({ items }) {
  // One <li> per item, showing item.name
  return (
    <ul>
      <li>{items[0].name}</li>
    </ul>
  );
}

export default function App() {
  return <ProductList items={products} />;
}
`,
      },
      tests: `
const sample = [{ id: 7, name: "Alpha" }, { id: 8, name: "Beta" }, { id: 9, name: "Gamma" }];
test("shows one list item per product", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem")).toHaveLength(24);
});
test("works for any list of items", () => {
  render(<mod.ProductList items={sample} />);
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(3);
  expect(items[0]).toHaveTextContent("Alpha");
  expect(items[2]).toHaveTextContent("Gamma");
});
test("every item has a key (no warning in the console)", () => {
  render(<mod.ProductList items={sample} />);
  expect(logs.some((l) => /unique "key"/.test(l.text))).toBe(false);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { products } from "shopverse";

export function ProductList({ items }) {
  return (
    <ul className="divide-y divide-slate-200">
      {items.map((p) => (
        <li key={p.id} className="px-4 py-2">{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <ProductList items={products} />;
}
`,
          },
          ts: {
            "App.tsx": `import { products } from "shopverse";

type Item = { id: number; name: string };

export function ProductList({ items }: { items: Item[] }) {
  return (
    <ul className="divide-y divide-slate-200">
      {items.map((p) => (
        <li key={p.id} className="px-4 py-2">{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <ProductList items={products} />;
}
`,
          },
          note: "The key comes from the data (<code>p.id</code>), so it stays the same for the same product whatever the order.",
        },
        {
          label: "build the rows first",
          files: {
            "App.jsx": `import { products } from "shopverse";

export function ProductList({ items }) {
  const rows = items.map((p) => <li key={p.id}>{p.name}</li>);
  return <ul>{rows}</ul>;
}

export default function App() {
  return <ProductList items={products} />;
}
`,
          },
          note: "An array of elements is a normal value: store it in a variable and render it later.",
        },
      ],
    },
    {
      id: "w3-02",
      title: "Only one category",
      difficulty: 1,
      prompt: `<p><code>CategoryList</code> receives <code>items</code> and a <code>category</code>. Render a <code>&lt;ul&gt;</code> with an <code>&lt;li&gt;</code> (the product name) for the items <b>in that category only</b>.</p>
<p><code>App</code> shows the <b>Audio</b> products.</p>`,
      hint: "Call <code>items.filter((p) =&gt; p.category === category)</code> before mapping.",
      files: {
        "App.jsx": `import { products } from "shopverse";

export function CategoryList({ items, category }) {
  return (
    <ul>
      {items.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <CategoryList items={products} category="Audio" />;
}
`,
      },
      tests: `
const sample = [
  { id: 1, name: "Red pen", category: "Office" },
  { id: 2, name: "Desk lamp", category: "Home" },
  { id: 3, name: "Blue pen", category: "Office" },
];
test("App shows the 4 Audio products", () => {
  render(<App />);
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(4);
  expect(items[0]).toHaveTextContent("BassPro Headphones");
});
test("filters by the category prop", () => {
  render(<mod.CategoryList items={sample} category="Office" />);
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(items[1]).toHaveTextContent("Blue pen");
  expect(screen.queryByText("Desk lamp")).toBeNull();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { products } from "shopverse";

export function CategoryList({ items, category }) {
  const visible = items.filter((p) => p.category === category);
  return (
    <ul className="list-disc pl-6">
      {visible.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <CategoryList items={products} category="Audio" />;
}
`,
          },
          ts: {
            "App.tsx": `import { products } from "shopverse";

type Item = { id: number; name: string; category: string };

export function CategoryList({ items, category }: { items: Item[]; category: string }) {
  const visible = items.filter((p) => p.category === category);
  return (
    <ul className="list-disc pl-6">
      {visible.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <CategoryList items={products} category="Audio" />;
}
`,
          },
        },
        {
          label: "chained inline",
          files: {
            "App.jsx": `import { products } from "shopverse";

export function CategoryList({ items, category }) {
  return (
    <ul>
      {items
        .filter((p) => p.category === category)
        .map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
    </ul>
  );
}

export default function App() {
  return <CategoryList items={products} category="Audio" />;
}
`,
          },
          note: "Chaining inside the JSX is fine for short pipelines. A named variable reads better once there are several steps.",
        },
      ],
    },
    {
      id: "w3-03",
      title: "Cheapest first, without mutating",
      difficulty: 2,
      prompt: `<p><code>CheapestFirst</code> renders an <code>&lt;ol&gt;</code> of product names sorted by <code>price</code>, cheapest first. When two prices are equal, the smaller <code>id</code> comes first.</p>
<p>The starter sorts the <code>items</code> prop in place. That changes data the component doesn't own, and the tests pass a <b>frozen</b> array, where an in-place sort throws an error. Sort a copy instead.</p>`,
      hint: ["<code>[...items].sort(…)</code> sorts a copy.", "Comparator: <code>(a, b) =&gt; a.price - b.price || a.id - b.id</code>"],
      files: {
        "App.jsx": `import { products } from "shopverse";

export function CheapestFirst({ items }) {
  const sorted = items.sort((a, b) => a.price - b.price);
  return (
    <ol>
      {sorted.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ol>
  );
}

export default function App() {
  return <CheapestFirst items={[...products]} />;
}
`,
      },
      tests: `
const sample = Object.freeze([
  Object.freeze({ id: 3, name: "Lamp", price: 40 }),
  Object.freeze({ id: 1, name: "Pen", price: 2 }),
  Object.freeze({ id: 4, name: "Mug", price: 12 }),
  Object.freeze({ id: 2, name: "Pad", price: 12 }),
]);
test("sorts by price, cheapest first", () => {
  render(<mod.CheapestFirst items={sample} />);
  const names = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(names[0]).toBe("Pen");
  expect(names[3]).toBe("Lamp");
});
test("equal prices: smaller id first", () => {
  render(<mod.CheapestFirst items={sample} />);
  const names = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(names).toEqual(["Pen", "Pad", "Mug", "Lamp"]);
});
test("leaves the original array untouched", () => {
  const original = [{ id: 1, name: "B", price: 5 }, { id: 2, name: "A", price: 1 }];
  render(<mod.CheapestFirst items={original} />);
  expect(original.map((p) => p.name)).toEqual(["B", "A"]);
});
test("App starts with the cheapest ShopVerse product", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("SQL for Beginners");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { products } from "shopverse";

export function CheapestFirst({ items }) {
  const sorted = [...items].sort((a, b) => a.price - b.price || a.id - b.id);
  return (
    <ol className="list-decimal pl-6">
      {sorted.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ol>
  );
}

export default function App() {
  return <CheapestFirst items={products} />;
}
`,
          },
          ts: {
            "App.tsx": `import { products } from "shopverse";

type Item = { id: number; name: string; price: number };

export function CheapestFirst({ items }: { items: readonly Item[] }) {
  const sorted = [...items].sort((a, b) => a.price - b.price || a.id - b.id);
  return (
    <ol className="list-decimal pl-6">
      {sorted.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ol>
  );
}

export default function App() {
  return <CheapestFirst items={products} />;
}
`,
          },
          note: "<code>a.price - b.price || a.id - b.id</code>: when the prices are equal the first part is 0 (falsy), so the id comparison decides. In TypeScript, <code>readonly Item[]</code> even forbids calling <code>sort</code> on the prop directly.",
        },
        {
          label: "toSorted()",
          files: {
            "App.jsx": `import { products } from "shopverse";

export function CheapestFirst({ items }) {
  const sorted = items.toSorted((a, b) => a.price - b.price || a.id - b.id);
  return (
    <ol>
      {sorted.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ol>
  );
}

export default function App() {
  return <CheapestFirst items={products} />;
}
`,
          },
          note: "<code>toSorted</code> (ES2023) returns a sorted copy. It's supported in all current browsers.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `export function CheapestFirst({ items }) {
  const sorted = items.sort((a, b) => a.price - b.price || a.id - b.id);
  return <ol>{sorted.map((p) => <li key={p.id}>{p.name}</li>)}</ol>;
}
export default function App() {
  return <CheapestFirst items={[]} />;
}
`,
          },
        },
      ],
    },
    {
      id: "w3-04",
      title: "Nothing found",
      difficulty: 1,
      prompt: `<p><code>SearchResults</code> gets a <code>results</code> array. If it's empty, render only a paragraph <b>No products found.</b> (no list).
Otherwise render a <code>&lt;ul&gt;</code> with an <code>&lt;li&gt;</code> per result name.</p>`,
      hint: "Start the component with <code>if (results.length === 0) return &lt;p&gt;No products found.&lt;/p&gt;;</code>",
      files: {
        "App.jsx": `export function SearchResults({ results }) {
  return (
    <ul>
      {results.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <SearchResults results={[]} />;
}
`,
      },
      tests: `
test("shows the empty message when there are no results", () => {
  render(<mod.SearchResults results={[]} />);
  expect(screen.getByText("No products found.")).toBeInTheDocument();
});
test("no list when there are no results", () => {
  render(<mod.SearchResults results={[]} />);
  expect(screen.queryByRole("list")).toBeNull();
});
test("shows the results when there are some", () => {
  render(<mod.SearchResults results={[{ id: 1, name: "Yoga Mat" }, { id: 2, name: "Air Fryer 5L" }]} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.queryByText("No products found.")).toBeNull();
});`,
      solutions: [
        {
          label: "early return",
          files: {
            "App.jsx": `export function SearchResults({ results }) {
  if (results.length === 0) {
    return <p className="text-slate-500">No products found.</p>;
  }
  return (
    <ul>
      {results.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <SearchResults results={[]} />;
}
`,
          },
          ts: {
            "App.tsx": `type Result = { id: number; name: string };

export function SearchResults({ results }: { results: Result[] }) {
  if (results.length === 0) {
    return <p className="text-slate-500">No products found.</p>;
  }
  return (
    <ul>
      {results.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <SearchResults results={[]} />;
}
`,
          },
          note: "Early returns keep the main JSX free of conditions. They're ideal for empty, loading and error states.",
        },
        {
          label: "ternary",
          files: {
            "App.jsx": `export function SearchResults({ results }) {
  return results.length ? (
    <ul>
      {results.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  ) : (
    <p>No products found.</p>
  );
}

export default function App() {
  return <SearchResults results={[]} />;
}
`,
          },
        },
      ],
    },
    {
      id: "w3-05",
      title: "Stock label",
      difficulty: 2,
      prompt: `<p>Build <code>StockLabel</code>, which takes a <code>stock</code> number and renders a <code>&lt;span&gt;</code>:</p>
<table>
<tr><th>stock</th><th>text</th><th>class</th></tr>
<tr><td>0</td><td>Sold out</td><td><code>text-red-600</code></td></tr>
<tr><td>1 to 5</td><td>Only N left (e.g. <b>Only 3 left</b>)</td><td><code>text-amber-600</code></td></tr>
<tr><td>more than 5</td><td>In stock</td><td><code>text-green-600</code></td></tr>
</table>`,
      hint: ["Check the cases from the most specific: 0 first, then 5 or less.", "Watch the boundary: 5 is still \"Only 5 left\"."],
      files: {
        "App.jsx": `export function StockLabel({ stock }) {
  return <span className="text-green-600">In stock</span>;
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <StockLabel stock={0} />
      <StockLabel stock={3} />
      <StockLabel stock={42} />
    </div>
  );
}
`,
      },
      tests: `
const { StockLabel } = mod;
test("0 is Sold out, in red", () => {
  render(<StockLabel stock={0} />);
  expect(screen.getByText("Sold out")).toHaveClass("text-red-600");
});
test("1 to 5 says how many are left, in amber", () => {
  render(<><StockLabel stock={1} /><StockLabel stock={5} /></>);
  expect(screen.getByText("Only 1 left")).toHaveClass("text-amber-600");
  expect(screen.getByText("Only 5 left")).toHaveClass("text-amber-600");
});
test("more than 5 is In stock, in green", () => {
  render(<StockLabel stock={6} />);
  expect(screen.getByText("In stock")).toHaveClass("text-green-600");
});`,
      solutions: [
        {
          label: "if and early returns",
          files: {
            "App.jsx": `export function StockLabel({ stock }) {
  if (stock === 0) return <span className="text-red-600">Sold out</span>;
  if (stock <= 5) return <span className="text-amber-600">Only {stock} left</span>;
  return <span className="text-green-600">In stock</span>;
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <StockLabel stock={0} />
      <StockLabel stock={3} />
      <StockLabel stock={42} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `export function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) return <span className="text-red-600">Sold out</span>;
  if (stock <= 5) return <span className="text-amber-600">Only {stock} left</span>;
  return <span className="text-green-600">In stock</span>;
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <StockLabel stock={0} />
      <StockLabel stock={3} />
      <StockLabel stock={42} />
    </div>
  );
}
`,
          },
        },
        {
          label: "compute text and class",
          files: {
            "App.jsx": `export function StockLabel({ stock }) {
  const text = stock === 0 ? "Sold out" : stock <= 5 ? "Only " + stock + " left" : "In stock";
  const color = stock === 0 ? "text-red-600" : stock <= 5 ? "text-amber-600" : "text-green-600";
  return <span className={"text-sm font-medium " + color}>{text}</span>;
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <StockLabel stock={0} />
      <StockLabel stock={3} />
      <StockLabel stock={42} />
    </div>
  );
}
`,
          },
          note: "One element with computed values avoids repeating the markup. Nested ternaries get hard to read quickly, so keep them short.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `export function StockLabel({ stock }) {
  if (stock === 0) return <span className="text-red-600">Sold out</span>;
  if (stock < 5) return <span className="text-amber-600">Only {stock} left</span>;
  return <span className="text-green-600">In stock</span>;
}
export default function App() { return <StockLabel stock={3} />; }
`,
          },
        },
      ],
    },
    {
      id: "w3-06",
      title: "The stray zero",
      difficulty: 2,
      prompt: `<p><code>CartBadge</code> shows a badge like <b>3 items</b> (or <b>1 item</b> for exactly one). When <code>count</code> is <code>0</code> it must render <b>nothing at all</b>.</p>
<p>The starter uses <code>count &amp;&amp; …</code>. Run it and look at the preview: a lonely <b>0</b> appears. Fix it, and get the singular right.</p>`,
      hint: ["<code>{count &gt; 0 &amp;&amp; …}</code> makes the left side a real boolean.", "Singular: <code>count === 1 ? \"item\" : \"items\"</code>."],
      files: {
        "App.jsx": `export function CartBadge({ count }) {
  return (
    <>
      {count && (
        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-sm text-white">
          {count} items
        </span>
      )}
    </>
  );
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <CartBadge count={0} />
      <CartBadge count={1} />
      <CartBadge count={3} />
    </div>
  );
}
`,
      },
      tests: `
const { CartBadge } = mod;
test("count 0 renders nothing (not even a 0)", () => {
  const { container } = render(<CartBadge count={0} />);
  expect(container.textContent).toBe("");
});
test("count 3 shows 3 items", () => {
  render(<CartBadge count={3} />);
  expect(screen.getByText("3 items")).toBeInTheDocument();
});
test("count 1 shows 1 item (singular)", () => {
  render(<CartBadge count={1} />);
  expect(screen.getByText("1 item")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export function CartBadge({ count }) {
  return (
    <>
      {count > 0 && (
        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-sm text-white">
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </>
  );
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <CartBadge count={0} />
      <CartBadge count={1} />
      <CartBadge count={3} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `export function CartBadge({ count }: { count: number }) {
  return (
    <>
      {count > 0 && (
        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-sm text-white">
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </>
  );
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <CartBadge count={0} />
      <CartBadge count={1} />
      <CartBadge count={3} />
    </div>
  );
}
`,
          },
        },
        {
          label: "return null",
          files: {
            "App.jsx": `export function CartBadge({ count }) {
  if (count === 0) return null;
  return (
    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-sm text-white">
      {count} {count === 1 ? "item" : "items"}
    </span>
  );
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <CartBadge count={0} />
      <CartBadge count={1} />
      <CartBadge count={3} />
    </div>
  );
}
`,
          },
          note: "Returning <code>null</code> is the clearest way to say \"this component renders nothing\".",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `export function CartBadge({ count }) {
  return <>{count && <span>{count} {count === 1 ? "item" : "items"}</span>}</>;
}
export default function App() { return <CartBadge count={0} />; }
`,
          },
        },
      ],
    },
    {
      id: "w3-07",
      title: "Order status pills",
      difficulty: 2,
      prompt: `<p><code>StatusPill</code> takes an order <code>status</code> and renders a <code>&lt;span&gt;</code> with a label and colour classes:</p>
<table>
<tr><th>status</th><th>text</th><th>classes</th></tr>
<tr><td>delivered</td><td>Delivered</td><td><code>bg-green-100 text-green-700</code></td></tr>
<tr><td>shipped</td><td>Shipped</td><td><code>bg-blue-100 text-blue-700</code></td></tr>
<tr><td>processing</td><td>Processing</td><td><code>bg-amber-100 text-amber-700</code></td></tr>
<tr><td>cancelled</td><td>Cancelled</td><td><code>bg-red-100 text-red-700</code></td></tr>
<tr><td>anything else</td><td>Unknown</td><td><code>bg-slate-100 text-slate-700</code></td></tr>
</table>
<p>Other classes (padding, rounding) are up to you.</p>`,
      hint: "A lookup object such as <code>{ delivered: { label: \"Delivered\", cls: \"…\" }, … }</code>, with a fallback when the status isn't in it.",
      files: {
        "App.jsx": `export function StatusPill({ status }) {
  return <span>{status}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      {["delivered", "shipped", "processing", "cancelled", "lost"].map((s) => (
        <StatusPill key={s} status={s} />
      ))}
    </div>
  );
}
`,
      },
      tests: `
const { StatusPill } = mod;
const cases = [
  ["delivered", "Delivered", "bg-green-100 text-green-700"],
  ["shipped", "Shipped", "bg-blue-100 text-blue-700"],
  ["processing", "Processing", "bg-amber-100 text-amber-700"],
  ["cancelled", "Cancelled", "bg-red-100 text-red-700"],
];
test("known statuses get their label and colours", () => {
  for (const [status, label, cls] of cases) {
    render(<StatusPill status={status} />);
    expect(screen.getByText(label)).toHaveClass(cls);
  }
});
test("anything else is Unknown in slate", () => {
  render(<StatusPill status="lost-in-space" />);
  expect(screen.getByText("Unknown")).toHaveClass("bg-slate-100 text-slate-700");
});`,
      solutions: [
        {
          label: "lookup object",
          files: {
            "App.jsx": `const VARIANTS = {
  delivered: { label: "Delivered", cls: "bg-green-100 text-green-700" },
  shipped: { label: "Shipped", cls: "bg-blue-100 text-blue-700" },
  processing: { label: "Processing", cls: "bg-amber-100 text-amber-700" },
  cancelled: { label: "Cancelled", cls: "bg-red-100 text-red-700" },
};
const UNKNOWN = { label: "Unknown", cls: "bg-slate-100 text-slate-700" };

export function StatusPill({ status }) {
  const v = VARIANTS[status] || UNKNOWN;
  return <span className={"rounded-full px-3 py-1 text-sm font-medium " + v.cls}>{v.label}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      {["delivered", "shipped", "processing", "cancelled", "lost"].map((s) => (
        <StatusPill key={s} status={s} />
      ))}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `type Status = "delivered" | "shipped" | "processing" | "cancelled";
type Variant = { label: string; cls: string };

const VARIANTS: Record<Status, Variant> = {
  delivered: { label: "Delivered", cls: "bg-green-100 text-green-700" },
  shipped: { label: "Shipped", cls: "bg-blue-100 text-blue-700" },
  processing: { label: "Processing", cls: "bg-amber-100 text-amber-700" },
  cancelled: { label: "Cancelled", cls: "bg-red-100 text-red-700" },
};
const UNKNOWN: Variant = { label: "Unknown", cls: "bg-slate-100 text-slate-700" };

export function StatusPill({ status }: { status: string }) {
  const v = VARIANTS[status as Status] ?? UNKNOWN;
  return <span className={"rounded-full px-3 py-1 text-sm font-medium " + v.cls}>{v.label}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      {["delivered", "shipped", "processing", "cancelled", "lost"].map((s) => (
        <StatusPill key={s} status={s} />
      ))}
    </div>
  );
}
`,
          },
          note: "Adding a status means adding one line of data, not another branch. With <code>Record&lt;Status, Variant&gt;</code>, TypeScript complains if a status is missing.",
        },
        {
          label: "switch",
          files: {
            "App.jsx": `function variant(status) {
  switch (status) {
    case "delivered":
      return ["Delivered", "bg-green-100 text-green-700"];
    case "shipped":
      return ["Shipped", "bg-blue-100 text-blue-700"];
    case "processing":
      return ["Processing", "bg-amber-100 text-amber-700"];
    case "cancelled":
      return ["Cancelled", "bg-red-100 text-red-700"];
    default:
      return ["Unknown", "bg-slate-100 text-slate-700"];
  }
}

export function StatusPill({ status }) {
  const [label, cls] = variant(status);
  return <span className={"rounded-full px-3 py-1 text-sm " + cls}>{label}</span>;
}

export default function App() {
  return <StatusPill status="shipped" />;
}
`,
          },
          note: "A <code>switch</code> in a helper function works too, and is handy when cases need different logic, not just different data.",
        },
      ],
    },
    {
      id: "w3-08",
      title: "Notes that stick",
      difficulty: 3,
      prompt: `<p>Each product row has a note field, and <b>Reverse</b> flips the order. Try it in the preview: type a note next to <b>Nova X1 Smartphone</b>, then reverse.
The note stays in the first row and ends up next to the wrong product.</p>
<p>Fix the <code>key</code> so every note stays with its product. (The starter already uses <code>useState</code>, which World 4 explains; you only need to change the key.)</p>`,
      hint: ["The key is the array index, so after reversing, row 0 is \"the same item\" to React.", "Use something that belongs to the product: <code>key={p.id}</code>."],
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function NotesList({ items }) {
  const [list, setList] = useState(items);
  return (
    <div className="space-y-2 p-6">
      <button
        onClick={() => setList([...list].reverse())}
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-white"
      >
        Reverse
      </button>
      <ul className="space-y-1">
        {list.map((p, index) => (
          <li key={index} className="flex items-center gap-3">
            <span className="w-48">{p.name}</span>
            <input aria-label={"Note for " + p.name} className="rounded border px-2 py-1" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <NotesList items={products.slice(0, 4)} />;
}
`,
      },
      tests: `
test("reverse flips the order", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Reverse" }));
  expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("AeroBook 14");
});
test("a note stays with its product after reversing", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Note for Nova X1 Smartphone"), "gift");
  await user.click(screen.getByRole("button", { name: "Reverse" }));
  expect(screen.getByLabelText("Note for Nova X1 Smartphone")).toHaveValue("gift");
  expect(screen.getByLabelText("Note for AeroBook 14")).toHaveValue("");
});
test("notes survive several reversals", async () => {
  render(<mod.NotesList items={[{ id: 5, name: "A" }, { id: 6, name: "B" }, { id: 7, name: "C" }]} />);
  await user.type(screen.getByLabelText("Note for C"), "last");
  await user.click(screen.getByRole("button", { name: "Reverse" }));
  expect(screen.getByLabelText("Note for C")).toHaveValue("last");
  await user.click(screen.getByRole("button", { name: "Reverse" }));
  expect(screen.getByLabelText("Note for C")).toHaveValue("last");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function NotesList({ items }) {
  const [list, setList] = useState(items);
  return (
    <div className="space-y-2 p-6">
      <button
        onClick={() => setList([...list].reverse())}
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-white"
      >
        Reverse
      </button>
      <ul className="space-y-1">
        {list.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <span className="w-48">{p.name}</span>
            <input aria-label={"Note for " + p.name} className="rounded border px-2 py-1" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <NotesList items={products.slice(0, 4)} />;
}
`,
          },
          note: "The input keeps what you typed inside the DOM element. With an id key React moves that element along with its product; with an index key it keeps the element in place and only changes the label next to it.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";
export function NotesList({ items }) {
  const [list, setList] = useState(items);
  return (
    <div>
      <button onClick={() => setList([...list].reverse())}>Reverse</button>
      <ul>
        {list.map((p) => (
          <li key={Math.random()}>
            <span>{p.name}</span>
            <input aria-label={"Note for " + p.name} />
          </li>
        ))}
      </ul>
    </div>
  );
}
export default function App() { return <NotesList items={products.slice(0, 4)} />; }
`,
          },
        },
      ],
      explain: "Random keys are just as broken: every render gets new keys, so React throws away every row and all the notes with it.",
    },
    {
      id: "w3-09",
      title: "Grouped by category",
      difficulty: 3,
      prompt: `<p><code>CategoryGroups</code> takes <code>items</code> and shows them grouped by <code>category</code>, in the order each category first appears.
For each category render an <code>&lt;h3&gt;</code> with the category name, <b>immediately followed by</b> a <code>&lt;ul&gt;</code> listing that category's product names.</p>`,
      hint: ["First build the groups: an object like <code>{ Phones: [...], Laptops: [...] }</code> keeps insertion order.", "Then <code>Object.entries(groups).map(([category, list]) =&gt; …)</code>. Use <code>&lt;Fragment key={category}&gt;</code> to return the h3 and the ul together."],
      files: {
        "App.jsx": `import { products } from "shopverse";

export function CategoryGroups({ items }) {
  return (
    <ul>
      {items.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <CategoryGroups items={products.slice(0, 10)} />;
}
`,
      },
      tests: `
const sample = [
  { id: 1, name: "Pen", category: "Office" },
  { id: 2, name: "Lamp", category: "Home" },
  { id: 3, name: "Stapler", category: "Office" },
  { id: 4, name: "Rug", category: "Home" },
  { id: 5, name: "Ball", category: "Sports" },
];
test("one h3 per category, in order of first appearance", () => {
  render(<mod.CategoryGroups items={sample} />);
  const heads = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
  expect(heads).toEqual(["Office", "Home", "Sports"]);
});
test("each heading is followed by a list of its products", () => {
  render(<mod.CategoryGroups items={sample} />);
  const office = screen.getByRole("heading", { name: "Office" });
  const list = office.nextElementSibling;
  expect(list.tagName).toBe("UL");
  expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Pen", "Stapler"]);
});
test("App groups the first 10 ShopVerse products", () => {
  render(<App />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Phones", "Laptops", "Audio"]);
});`,
      solutions: [
        {
          label: "object + keyed fragments",
          files: {
            "App.jsx": `import { Fragment } from "react";
import { products } from "shopverse";

export function CategoryGroups({ items }) {
  const groups = {};
  for (const p of items) {
    if (!groups[p.category]) groups[p.category] = [];
    groups[p.category].push(p);
  }
  return (
    <div className="p-6">
      {Object.entries(groups).map(([category, list]) => (
        <Fragment key={category}>
          <h3 className="mt-4 font-semibold">{category}</h3>
          <ul className="list-disc pl-6">
            {list.map((p) => (
              <li key={p.id}>{p.name}</li>
            ))}
          </ul>
        </Fragment>
      ))}
    </div>
  );
}

export default function App() {
  return <CategoryGroups items={products.slice(0, 10)} />;
}
`,
          },
          ts: {
            "App.tsx": `import { Fragment } from "react";
import { products } from "shopverse";

type Item = { id: number; name: string; category: string };

export function CategoryGroups({ items }: { items: Item[] }) {
  const groups: Record<string, Item[]> = {};
  for (const p of items) {
    if (!groups[p.category]) groups[p.category] = [];
    groups[p.category].push(p);
  }
  return (
    <div className="p-6">
      {Object.entries(groups).map(([category, list]) => (
        <Fragment key={category}>
          <h3 className="mt-4 font-semibold">{category}</h3>
          <ul className="list-disc pl-6">
            {list.map((p) => (
              <li key={p.id}>{p.name}</li>
            ))}
          </ul>
        </Fragment>
      ))}
    </div>
  );
}

export default function App() {
  return <CategoryGroups items={products.slice(0, 10)} />;
}
`,
          },
          note: "The group lives in a local object you just created, so pushing into it is fine: you're not mutating props or state.",
        },
        {
          label: "unique categories, then filter",
          files: {
            "App.jsx": `import { products } from "shopverse";

export function CategoryGroups({ items }) {
  const categories = [...new Set(items.map((p) => p.category))];
  return (
    <div className="p-6">
      {categories.map((category) => (
        <section key={category}>
          <h3 className="font-semibold">{category}</h3>
          <ul>
            {items
              .filter((p) => p.category === category)
              .map((p) => (
                <li key={p.id}>{p.name}</li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function App() {
  return <CategoryGroups items={products.slice(0, 10)} />;
}
`,
          },
          note: "A <code>Set</code> keeps the first occurrence of each category in order. Filtering once per category is simple; for big lists the one-pass grouping above is faster. Here a <code>&lt;section&gt;</code> wraps each group, so no fragment is needed.",
        },
      ],
    },
    {
      id: "w3-10",
      title: "BOSS: The product grid",
      difficulty: 4,
      prompt: `<p>Build <code>ProductGrid</code>, the heart of the store page. Props: <code>items</code>, <code>category</code> (a category name, or <code>null</code> for all), <code>search</code> (text, default <code>""</code>) and <code>sort</code> (default <code>"featured"</code>).</p>
<ul>
<li><b>Filter</b> by category (when it's not <code>null</code>), and by search: the product name contains the search text, ignoring case and surrounding spaces.</li>
<li><b>Sort</b>: <code>"featured"</code> keeps the original order, <code>"price-asc"</code> cheapest first, <code>"price-desc"</code> most expensive first (equal prices: smaller <code>id</code> first), <code>"name"</code> A to Z. Never mutate <code>items</code>.</li>
<li>Show a paragraph with the count: <b>4 products</b>, or <b>1 product</b>.</li>
<li>If nothing matches, show <b>No products match your filters.</b> instead of the cards.</li>
<li>Each product is an <code>&lt;article&gt;</code> with an <code>&lt;h3&gt;</code> name, the price via <code>formatPrice</code> from <code>shopverse</code> (e.g. <b>$1,199.00</b>), and the text <b>Sold out</b> when <code>stock</code> is 0.</li>
</ul>
<p><code>App</code> shows the Audio products, cheapest first.</p>`,
      hint: ["Work in steps: <code>let list = items;</code> then filter, filter, then sort a copy.", "Search: <code>p.name.toLowerCase().includes(search.trim().toLowerCase())</code>.", "Count text: <code>{list.length} {list.length === 1 ? \"product\" : \"products\"}</code>."],
      files: {
        "App.jsx": `import { products, formatPrice } from "shopverse";

export function ProductGrid({ items, category = null, search = "", sort = "featured" }) {
  return (
    <div className="grid grid-cols-2 gap-4 p-6">
      {items.map((p) => (
        <article key={p.id} className="rounded-xl border p-4">
          <h3>{p.name}</h3>
        </article>
      ))}
    </div>
  );
}

export default function App() {
  return <ProductGrid items={products} category="Audio" sort="price-asc" />;
}
`,
      },
      tests: `
const { ProductGrid } = mod;
const sample = Object.freeze([
  { id: 1, name: "Zebra Lamp", category: "Home", price: 40, stock: 3 },
  { id: 2, name: "Apple Peeler", category: "Home", price: 12, stock: 0 },
  { id: 3, name: "Desk Lamp", category: "Office", price: 1250.5, stock: 9 },
  { id: 4, name: "Mango Mug", category: "Home", price: 12, stock: 5 },
].map((p) => Object.freeze(p)));
const names = () => screen.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);
test("App: the 4 Audio products, cheapest first", () => {
  render(<App />);
  expect(screen.getAllByRole("article")).toHaveLength(4);
  expect(names()[0]).toBe("Pocket Speaker");
  expect(screen.getByText("4 products")).toBeInTheDocument();
});
test("featured keeps the original order; category null shows everything", () => {
  render(<ProductGrid items={sample} category={null} />);
  expect(names()).toEqual(["Zebra Lamp", "Apple Peeler", "Desk Lamp", "Mango Mug"]);
});
test("filters by category", () => {
  render(<ProductGrid items={sample} category="Office" />);
  expect(names()).toEqual(["Desk Lamp"]);
  expect(screen.getByText("1 product")).toBeInTheDocument();
});
test("search ignores case and spaces", () => {
  render(<ProductGrid items={sample} category={null} search="  LAMP " />);
  expect(names()).toEqual(["Zebra Lamp", "Desk Lamp"]);
});
test("sorts by price both ways (ties: smaller id first) and by name", () => {
  const { rerender } = render(<ProductGrid items={sample} category={null} sort="price-asc" />);
  expect(names()).toEqual(["Apple Peeler", "Mango Mug", "Zebra Lamp", "Desk Lamp"]);
  rerender(<ProductGrid items={sample} category={null} sort="price-desc" />);
  expect(names()).toEqual(["Desk Lamp", "Zebra Lamp", "Apple Peeler", "Mango Mug"]);
  rerender(<ProductGrid items={sample} category={null} sort="name" />);
  expect(names()).toEqual(["Apple Peeler", "Desk Lamp", "Mango Mug", "Zebra Lamp"]);
});
test("shows formatted prices and Sold out", () => {
  render(<ProductGrid items={sample} category={null} />);
  const desk = screen.getByRole("heading", { name: "Desk Lamp" }).closest("article");
  expect(desk).toHaveTextContent("$1,250.50");
  const peeler = screen.getByRole("heading", { name: "Apple Peeler" }).closest("article");
  expect(peeler).toHaveTextContent("Sold out");
  expect(desk).not.toHaveTextContent("Sold out");
});
test("empty state when nothing matches", () => {
  render(<ProductGrid items={sample} category="Home" search="desk" />);
  expect(screen.getByText("No products match your filters.")).toBeInTheDocument();
  expect(screen.queryAllByRole("article")).toHaveLength(0);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { products, formatPrice } from "shopverse";

const SORTS = {
  "price-asc": (a, b) => a.price - b.price || a.id - b.id,
  "price-desc": (a, b) => b.price - a.price || a.id - b.id,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function ProductGrid({ items, category = null, search = "", sort = "featured" }) {
  const q = search.trim().toLowerCase();
  let list = items;
  if (category) list = list.filter((p) => p.category === category);
  if (q) list = list.filter((p) => p.name.toLowerCase().includes(q));
  if (SORTS[sort]) list = [...list].sort(SORTS[sort]);

  return (
    <div className="space-y-3 p-6">
      <p className="text-sm text-slate-500">
        {list.length} {list.length === 1 ? "product" : "products"}
      </p>
      {list.length === 0 ? (
        <p>No products match your filters.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {list.map((p) => (
            <article key={p.id} className="rounded-xl border border-slate-200 p-4">
              <h3 className="font-semibold">{p.name}</h3>
              <p>{formatPrice(p.price)}</p>
              {p.stock === 0 && <p className="text-sm text-red-600">Sold out</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return <ProductGrid items={products} category="Audio" sort="price-asc" />;
}
`,
          },
          ts: {
            "App.tsx": `import { products, formatPrice } from "shopverse";

type Product = { id: number; name: string; category: string; price: number; stock: number };
type Sort = "featured" | "price-asc" | "price-desc" | "name";
type Props = { items: readonly Product[]; category?: string | null; search?: string; sort?: Sort };

const SORTS: Partial<Record<Sort, (a: Product, b: Product) => number>> = {
  "price-asc": (a, b) => a.price - b.price || a.id - b.id,
  "price-desc": (a, b) => b.price - a.price || a.id - b.id,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function ProductGrid({ items, category = null, search = "", sort = "featured" }: Props) {
  const q = search.trim().toLowerCase();
  let list = items;
  if (category) list = list.filter((p) => p.category === category);
  if (q) list = list.filter((p) => p.name.toLowerCase().includes(q));
  const compare = SORTS[sort];
  if (compare) list = [...list].sort(compare);

  return (
    <div className="space-y-3 p-6">
      <p className="text-sm text-slate-500">
        {list.length} {list.length === 1 ? "product" : "products"}
      </p>
      {list.length === 0 ? (
        <p>No products match your filters.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {list.map((p) => (
            <article key={p.id} className="rounded-xl border border-slate-200 p-4">
              <h3 className="font-semibold">{p.name}</h3>
              <p>{formatPrice(p.price)}</p>
              {p.stock === 0 && <p className="text-sm text-red-600">Sold out</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return <ProductGrid items={products} category="Audio" sort="price-asc" />;
}
`,
          },
          note: "Filtering first and sorting last means the sort works on fewer items. The comparators live in a lookup object, the same variant-map idea as the status pills.",
        },
        {
          label: "split into small components",
          files: {
            "App.jsx": `import { products, formatPrice } from "shopverse";

function visibleProducts(items, { category, search, sort }) {
  const q = search.trim().toLowerCase();
  const list = items.filter(
    (p) => (!category || p.category === category) && (!q || p.name.toLowerCase().includes(q))
  );
  if (sort === "price-asc") return list.sort((a, b) => a.price - b.price || a.id - b.id);
  if (sort === "price-desc") return list.sort((a, b) => b.price - a.price || a.id - b.id);
  if (sort === "name") return list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

function ProductCard({ product }) {
  return (
    <article className="rounded-xl border p-4">
      <h3 className="font-semibold">{product.name}</h3>
      <p>{formatPrice(product.price)}</p>
      {product.stock === 0 ? <p className="text-red-600">Sold out</p> : null}
    </article>
  );
}

export function ProductGrid({ items, category = null, search = "", sort = "featured" }) {
  const list = visibleProducts(items, { category, search, sort });
  if (list.length === 0) {
    return (
      <div className="p-6">
        <p>0 products</p>
        <p>No products match your filters.</p>
      </div>
    );
  }
  return (
    <div className="p-6">
      <p>{list.length} {list.length === 1 ? "product" : "products"}</p>
      <div className="grid grid-cols-2 gap-4">
        {list.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
}

export default function App() {
  return <ProductGrid items={products} category="Audio" sort="price-asc" />;
}
`,
          },
          note: "Here <code>filter</code> always runs first and returns a fresh array, so sorting it in place is safe: the props are never touched. A plain function for the data logic is easy to test on its own.",
        },
      ],
    },
  ],
});
