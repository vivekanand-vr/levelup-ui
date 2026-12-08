import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-10",
  title: "BOSS: A reusable ProductCard",
  difficulty: 4,
  prompt: `<p>Build the exported <code>ProductCard</code> used across the store. Props:</p>
<ul>
<li><code>product</code>: <code>{ id, name, price, stock, description }</code></li>
<li><code>onAdd</code>: called with the product id when the button is clicked</li>
<li><code>compact</code>: boolean, default <code>false</code></li>
<li><code>badge</code>: optional JSX shown at the top of the card</li>
</ul>
<p>It renders an <code>&lt;article&gt;</code> with:</p>
<ul>
<li>the <code>badge</code> if one was given</li>
<li>an <code>&lt;h3&gt;</code> with the name</li>
<li>the price as <b>$1,199.00</b>: use <code>formatPrice</code> from <code>"shopverse"</code></li>
<li>the description in a paragraph, but <b>not</b> when <code>compact</code> is true</li>
<li>a button <b>Add to cart</b> that calls <code>onAdd(product.id)</code>; when <code>stock</code> is 0 the button says <b>Sold out</b> and is disabled</li>
</ul>`,
  hint: [
    "Show something conditionally with <code>{!compact &amp;&amp; &lt;p&gt;…&lt;/p&gt;}</code> (World 3 explains <code>&amp;&amp;</code> in depth).",
    '<code>const soldOut = product.stock === 0;</code> then <code>disabled={soldOut}</code> and <code>{soldOut ? "Sold out" : "Add to cart"}</code>.',
    '<code>import { formatPrice } from "shopverse";</code>',
  ],
  files: {
    "App.jsx": `import { products } from "shopverse";

export function ProductCard({ product }) {
  return (
    <article>
      <h3>{product.name}</h3>
    </article>
  );
}

export default function App() {
  return (
    <div className="grid max-w-2xl grid-cols-2 gap-4 p-6">
      <ProductCard product={products[3]} onAdd={(id) => console.log("add", id)} />
      <ProductCard product={products[2]} onAdd={(id) => console.log("add", id)} compact />
    </div>
  );
}
`,
  },
  tests: `
import { ProductCard } from "./App";
const laptop = { id: 4, name: "AeroBook 14", price: 1199, stock: 9, description: "Light and fast." };
const phone = { id: 3, name: "Pixelite 8", price: 549, stock: 0, description: "Great camera." };
test("shows the name and the formatted price", () => {
  render(<ProductCard product={laptop} onAdd={fn()} />);
  expect(screen.getByRole("heading", { level: 3, name: "AeroBook 14" })).toBeInTheDocument();
  expect(screen.getByRole("article")).toHaveTextContent("$1,199.00");
});
test("shows the description unless compact", () => {
  const { unmount } = render(<ProductCard product={laptop} onAdd={fn()} />);
  expect(screen.getByText("Light and fast.")).toBeInTheDocument();
  unmount();
  render(<ProductCard product={laptop} onAdd={fn()} compact />);
  expect(screen.queryByText("Light and fast.")).toBeNull();
});
test("Add to cart calls onAdd with the id", async () => {
  const onAdd = fn();
  render(<ProductCard product={laptop} onAdd={onAdd} />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(onAdd).toHaveBeenCalledWith(4);
});
test("sold-out products have a disabled Sold out button", async () => {
  const onAdd = fn();
  render(<ProductCard product={phone} onAdd={onAdd} />);
  const b = screen.getByRole("button", { name: "Sold out" });
  expect(b).toBeDisabled();
  await user.click(b);
  expect(onAdd).not.toHaveBeenCalled();
});
test("renders the badge slot when given", () => {
  render(<ProductCard product={laptop} onAdd={fn()} badge={<span>Best seller</span>} />);
  expect(within(screen.getByRole("article")).getByText("Best seller")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { products, formatPrice } from "shopverse";

export function ProductCard({ product, onAdd, compact = false, badge }) {
  const soldOut = product.stock === 0;
  return (
    <article className="flex flex-col gap-2 rounded-xl border border-slate-200 p-4">
      {badge}
      <h3 className="font-semibold">{product.name}</h3>
      <p className="text-lg font-bold">{formatPrice(product.price)}</p>
      {!compact && <p className="text-sm text-slate-500">{product.description}</p>}
      <button
        onClick={() => onAdd(product.id)}
        disabled={soldOut}
        className="mt-auto rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {soldOut ? "Sold out" : "Add to cart"}
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="grid max-w-2xl grid-cols-2 gap-4 p-6">
      <ProductCard
        product={products[3]}
        onAdd={(id) => console.log("add", id)}
        badge={<span className="w-fit rounded-full bg-blue-100 px-2 text-xs text-blue-700">New</span>}
      />
      <ProductCard product={products[2]} onAdd={(id) => console.log("add", id)} compact />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { products, formatPrice } from "shopverse";

type Product = { id: number; name: string; price: number; stock: number; description: string };

type ProductCardProps = {
  product: Product;
  onAdd: (id: number) => void;
  compact?: boolean;
  badge?: React.ReactNode;
};

export function ProductCard({ product, onAdd, compact = false, badge }: ProductCardProps) {
  const soldOut = product.stock === 0;
  return (
    <article className="flex flex-col gap-2 rounded-xl border border-slate-200 p-4">
      {badge}
      <h3 className="font-semibold">{product.name}</h3>
      <p className="text-lg font-bold">{formatPrice(product.price)}</p>
      {!compact && <p className="text-sm text-slate-500">{product.description}</p>}
      <button
        onClick={() => onAdd(product.id)}
        disabled={soldOut}
        className="mt-auto rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {soldOut ? "Sold out" : "Add to cart"}
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="grid max-w-2xl grid-cols-2 gap-4 p-6">
      <ProductCard
        product={products[3]}
        onAdd={(id) => console.log("add", id)}
        badge={<span className="w-fit rounded-full bg-blue-100 px-2 text-xs text-blue-700">New</span>}
      />
      <ProductCard product={products[2]} onAdd={(id) => console.log("add", id)} compact />
    </div>
  );
}
`,
      },
      note: "A missing <code>badge</code> is <code>undefined</code>, and React renders nothing for <code>undefined</code>, so <code>{badge}</code> needs no check.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { formatPrice } from "shopverse";\nexport function ProductCard({ product, onAdd, compact, badge }) {\n  return (\n    <article>\n      {badge}\n      <h3>{product.name}</h3>\n      <p>{formatPrice(product.price)}</p>\n      {!compact && <p>{product.description}</p>}\n      <button onClick={() => onAdd(product.id)}>{product.stock === 0 ? "Sold out" : "Add to cart"}</button>\n    </article>\n  );\n}\nexport default function App() {\n  return null;\n}\n`,
      },
    },
  ],
};
