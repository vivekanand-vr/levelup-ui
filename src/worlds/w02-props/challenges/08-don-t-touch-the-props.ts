import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-08",
  title: "Don't touch the props",
  difficulty: 2,
  prompt: `<p>The exported <code>SalePrice</code> shows a product's price after a discount, but it has a bug: it <b>changes the product object</b> it was given. Every time it renders, the original price gets lower, and other components showing the same product show the wrong price.</p>
<p>Fix it so it shows the discounted price (two decimals, for example <b>$103.20</b> for a $129 product with <code>discount={0.2}</code>) <b>without changing</b> <code>product</code>.</p>`,
  hint: "Compute a new variable: <code>const salePrice = product.price * (1 - discount);</code>",
  files: {
    "App.jsx": `export const fryer = { name: "Air Fryer 5L", price: 129 };

export function SalePrice({ product, discount }) {
  product.price = product.price * (1 - discount);
  return <p>Now \${product.price.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <SalePrice product={fryer} discount={0.2} />
    </div>
  );
}
`,
  },
  tests: `
import { SalePrice } from "./App";
test("shows the discounted price", () => {
  render(<SalePrice product={{ name: "Desk", price: 500 }} discount={0.1} />);
  expect(screen.getByText("Now $450.00")).toBeInTheDocument();
});
test("does not change the product it was given", () => {
  const product = { name: "Air Fryer 5L", price: 129 };
  render(<SalePrice product={product} discount={0.2} />);
  expect(product.price).toBe(129);
});
test("renders the same result every time", () => {
  const product = Object.freeze({ name: "Mat", price: 29 });
  const { rerender } = render(<SalePrice product={product} discount={0.5} />);
  rerender(<SalePrice product={product} discount={0.5} />);
  expect(screen.getByText("Now $14.50")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export const fryer = { name: "Air Fryer 5L", price: 129 };

export function SalePrice({ product, discount }) {
  const salePrice = product.price * (1 - discount);
  return <p>Now \${salePrice.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <SalePrice product={fryer} discount={0.2} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `type Product = { name: string; price: number };

export const fryer: Product = { name: "Air Fryer 5L", price: 129 };

export function SalePrice({ product, discount }: { product: Readonly<Product>; discount: number }) {
  const salePrice = product.price * (1 - discount);
  return <p>Now \${salePrice.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <SalePrice product={fryer} discount={0.2} />
    </div>
  );
}
`,
      },
      note: "<code>Readonly&lt;Product&gt;</code> makes TypeScript reject <code>product.price = …</code>, turning this bug into a type error.",
    },
  ],
  explain:
    "React may render a component many times (and in development, Strict Mode deliberately renders twice). A component must be <b>pure</b>: same props in, same output, no changes to anything outside itself.",
};
