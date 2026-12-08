import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w1-09",
  title: "BOSS: Responsive product card",
  difficulty: 4,
  prompt: `<p>Build the exported <code>ProductCard</code> (it receives <code>{ product }</code>) for the shop listing. Required classes:</p>
<ul>
<li><code>&lt;article&gt;</code>: <code>group</code>, <code>flex</code>, <code>flex-col</code>, <code>sm:flex-row</code>, <code>gap-4</code>, <code>rounded-xl</code>, <code>border</code>, <code>p-4</code> (stacked on phones, side by side from <code>sm</code>).</li>
<li>An image placeholder <code>&lt;div&gt;</code> with <code>data-testid="image"</code> and <code>aspect-square</code>, <code>w-full</code>, <code>sm:w-32</code>, <code>rounded-lg</code>, <code>bg-slate-100</code>.</li>
<li>An <code>&lt;h3&gt;</code> with the name and <code>font-semibold</code> plus <code>group-hover:text-blue-600</code> (the title turns blue when the whole card is hovered).</li>
<li>The price as <b>$99.00</b> in a <code>&lt;p&gt;</code> with <code>text-lg</code> and <code>font-bold</code>.</li>
<li>A button <b>Add to cart</b> with <code>w-full</code> and <code>sm:w-auto</code>.</li>
</ul>`,
  hint: [
    "Wrap the name, price and button in their own <code>&lt;div&gt;</code> next to the image.",
    "Price: <code>${product.price.toFixed(2)}</code>.",
  ],
  files: {
    "App.jsx": `export const product = { id: 8, name: "AirBuds Wireless", price: 99 };

export function ProductCard({ product }) {
  return (
    <article>
      <h3>{product.name}</h3>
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
  tests: `
import { ProductCard } from "./App";
const p = { id: 4, name: "AeroBook 14", price: 1199.5 };
test("the card is a group that stacks on phones and sits in a row from sm", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByRole("article")).toHaveClass("group", "flex", "flex-col", "sm:flex-row", "gap-4", "rounded-xl", "border", "p-4");
});
test("square image placeholder", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByTestId("image")).toHaveClass("aspect-square", "w-full", "sm:w-32", "rounded-lg", "bg-slate-100");
});
test("title turns blue when the card is hovered", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByRole("heading", { level: 3, name: "AeroBook 14" })).toHaveClass("font-semibold", "group-hover:text-blue-600");
});
test("bold price with two decimals", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByText("$1199.50")).toHaveClass("text-lg", "font-bold");
});
test("full-width button on phones", () => {
  render(<ProductCard product={p} />);
  expect(screen.getByRole("button", { name: "Add to cart" })).toHaveClass("w-full", "sm:w-auto");
});
test("App shows the AirBuds card", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "AirBuds Wireless" })).toBeInTheDocument();
  expect(screen.getByText("$99.00")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export const product = { id: 8, name: "AirBuds Wireless", price: 99 };

export function ProductCard({ product }) {
  return (
    <article className="group flex max-w-xl flex-col gap-4 rounded-xl border border-slate-200 p-4 hover:shadow-md sm:flex-row">
      <div data-testid="image" className="aspect-square w-full rounded-lg bg-slate-100 sm:w-32" />
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="font-semibold group-hover:text-blue-600">{product.name}</h3>
        <p className="text-lg font-bold">\${product.price.toFixed(2)}</p>
        <button className="mt-auto w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 sm:w-auto sm:self-start">
          Add to cart
        </button>
      </div>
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
      note: "<code>mt-auto</code> pushes the button to the bottom of its column, and <code>sm:self-start</code> stops it stretching once the layout becomes a row.",
    },
  ],
};
