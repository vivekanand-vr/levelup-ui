import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w0-06",
  title: "BOSS: A static product card",
  difficulty: 4,
  prompt: `<p>Build the first ShopVerse product card from the <code>product</code> object in the starter. Export a component <code>ProductCard</code> that takes a <code>product</code> prop (you'll learn props properly in World 2) and renders:</p>
<ul>
<li>an <code>&lt;article&gt;</code> wrapping everything</li>
<li>an <code>&lt;h2&gt;</code> with the product name</li>
<li>the brand in a <code>&lt;p&gt;</code>, written as <b>by Nova</b></li>
<li>the price with two decimals, for example <b>$699.00</b> (use <code>price.toFixed(2)</code>)</li>
<li>a button labelled <b>Add to cart</b></li>
</ul>
<p>Style it with any classes you like. <code>App</code> should render <code>&lt;ProductCard product={product} /&gt;</code>.</p>`,
  hint: ["Read props with <code>function ProductCard({ product })</code>.", "Price: <code>${product.price.toFixed(2)}</code>."],
  files: {
    "App.jsx": `export const product = { id: 1, name: "Nova X1 Smartphone", brand: "Nova", price: 699 };

export function ProductCard({ product }) {
  return <article>TODO</article>;
}

export default function App() {
  return <ProductCard product={product} />;
}
`,
  },
  tests: `
const other = { id: 9, name: "StudioMax Speakers", brand: "SoundWave", price: 329.5 };
test("wraps the card in an article", () => {
  render(<App />);
  expect(screen.getByRole("article")).toBeInTheDocument();
});
test("shows the name as an h2", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Nova X1 Smartphone");
});
test("shows 'by <brand>'", () => {
  render(<App />);
  expect(screen.getByText("by Nova")).toBeInTheDocument();
});
test("shows the price with two decimals", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveTextContent("$699.00");
});
test("has an Add to cart button", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Add to cart" })).toBeInTheDocument();
});
test("works for any product passed in", () => {
  render(<mod.ProductCard product={other} />);
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("StudioMax Speakers");
  expect(screen.getByText("by SoundWave")).toBeInTheDocument();
  expect(screen.getByRole("article")).toHaveTextContent("$329.50");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export const product = { id: 1, name: "Nova X1 Smartphone", brand: "Nova", price: 699 };

export function ProductCard({ product }) {
  return (
    <article className="max-w-xs rounded-xl border border-slate-200 p-5 shadow-sm">
      <h2 className="text-lg font-semibold">{product.name}</h2>
      <p className="text-sm text-slate-500">by {product.brand}</p>
      <p className="mt-3 text-2xl font-bold">\${product.price.toFixed(2)}</p>
      <button className="mt-4 w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700">
        Add to cart
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductCard product={product} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `type Product = { id: number; name: string; brand: string; price: number };

export const product: Product = { id: 1, name: "Nova X1 Smartphone", brand: "Nova", price: 699 };

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="max-w-xs rounded-xl border border-slate-200 p-5 shadow-sm">
      <h2 className="text-lg font-semibold">{product.name}</h2>
      <p className="text-sm text-slate-500">by {product.brand}</p>
      <p className="mt-3 text-2xl font-bold">\${product.price.toFixed(2)}</p>
      <button className="mt-4 w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700">
        Add to cart
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductCard product={product} />
    </div>
  );
}
`,
      },
      note: "In TypeScript, a <code>type Product</code> describes the object's shape, and <code>{ product }: { product: Product }</code> types the props.",
    },
    {
      label: "destructure the product",
      files: {
        "App.jsx": `export const product = { id: 1, name: "Nova X1 Smartphone", brand: "Nova", price: 699 };

export function ProductCard({ product }) {
  const { name, brand, price } = product;
  return (
    <article>
      <h2>{name}</h2>
      <p>by {brand}</p>
      <p>\${price.toFixed(2)}</p>
      <button>Add to cart</button>
    </article>
  );
}

export default function App() {
  return <ProductCard product={product} />;
}
`,
      },
      note: "Pulling the fields out first keeps the JSX short.",
    },
  ],
};
