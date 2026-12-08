import type { Challenge } from "../../types";

export const challenge: Challenge = {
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
  hint: [
    "Work in steps: <code>let list = items;</code> then filter, filter, then sort a copy.",
    "Search: <code>p.name.toLowerCase().includes(search.trim().toLowerCase())</code>.",
    'Count text: <code>{list.length} {list.length === 1 ? "product" : "products"}</code>.',
  ],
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
};
