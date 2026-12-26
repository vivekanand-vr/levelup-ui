import type { Challenge } from "../../types";
import { grader } from "../shared";

const card = (parts: { badge?: string; price?: string; button?: string } = {}) => `import { formatPrice } from "shopverse";

export default function ProductCard({ product }) {
  const soldOut = product.stock === 0;
  return (
    <article className="max-w-xs space-y-2 rounded-xl border border-slate-200 p-4">
      <h2 className="font-semibold">{product.name}</h2>
      <p>${parts.price ?? "{formatPrice(product.price)}"}</p>
      ${parts.badge ?? `{soldOut && <p role="status">Sold out</p>}`}
      ${parts.button ?? `<button disabled={soldOut} className="rounded bg-blue-600 px-3 py-1 text-white disabled:opacity-40">Add to cart</button>`}
    </article>
  );
}
`;

export const challenge: Challenge = {
  id: "w25-02",
  title: "Find it like a user",
  difficulty: 2,
  prompt: `<p>Test <code>ProductCard</code> in <code>ProductCard.test.jsx</code>. It shows a product's name as a heading, its price, and an <b>Add to cart</b> button. A product with <code>stock: 0</code> also shows a status, <b>Sold out</b>, and its button is disabled.</p>
<p>Your tests must notice when:</p>
<ul>
<li>the price is wrong (<code>$699.00</code> for a price of <code>699</code>);</li>
<li><b>Sold out</b> is missing on a sold-out product;</li>
<li><b>Sold out</b> is shown on a product that <b>is</b> in stock;</li>
<li>a sold-out product can still be added.</li>
</ul>`,
  hint: [
    "<code>render(&lt;ProductCard product={phone} /&gt;)</code>, then ask for elements by role: <code>screen.getByRole(\"heading\", { name: \"Nova X1\" })</code>.",
    "\"Is not there\" needs <code>queryBy…</code>: <code>expect(screen.queryByText(\"Sold out\")).toBeNull()</code>.",
    "Useful matchers: <code>toBeInTheDocument()</code>, <code>toBeDisabled()</code>, <code>toBeEnabled()</code>, <code>toHaveTextContent(…)</code>.",
  ],
  files: {
    "ProductCard.test.jsx": `import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import ProductCard from "./ProductCard";

const phone = { id: 1, name: "Nova X1", price: 699, stock: 5 };

test("shows the product", () => {
  render(<ProductCard product={phone} />);
  expect(screen.getByRole("heading", { name: "Nova X1" })).toBeInTheDocument();
  // TODO: the price, and the button
});

// TODO: a product that is sold out
`,
    "ProductCard.jsx": card(),
    "App.jsx": `import ProductCard from "./ProductCard";

export default function App() {
  return (
    <div className="flex gap-4 p-4">
      <ProductCard product={{ id: 1, name: "Nova X1", price: 699, stock: 5 }} />
      <ProductCard product={{ id: 3, name: "Pixelite 8", price: 549, stock: 0 }} />
    </div>
  );
}
`,
  },
  entry: "App.jsx",
  tests: `${grader("ProductCard.test.jsx")}
test("your tests pass with the correct component", async () => passes(await suite()));
test("they notice a wrong price", () => catches({ "ProductCard.jsx": ${JSON.stringify(card({ price: "{product.price}" }))} }, "the price is not formatted"));
test("they notice a missing Sold out", () => catches({ "ProductCard.jsx": ${JSON.stringify(card({ badge: "" }))} }, "a sold-out product does not say so"));
test("they notice Sold out on everything", () => catches({ "ProductCard.jsx": ${JSON.stringify(card({ badge: `<p role="status">Sold out</p>` }))} }, "a product in stock says Sold out"));
test("they notice an enabled button on a sold-out product", () => catches({ "ProductCard.jsx": ${JSON.stringify(card({ button: "<button>Add to cart</button>" }))} }, "a sold-out product can be added to the cart"));`,
  solutions: [
    {
      label: "by role and text",
      files: {
        "ProductCard.test.jsx": `import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import ProductCard from "./ProductCard";

const phone = { id: 1, name: "Nova X1", price: 699, stock: 5 };

test("shows the name, the price and an enabled button", () => {
  render(<ProductCard product={phone} />);
  expect(screen.getByRole("heading", { name: "Nova X1" })).toBeInTheDocument();
  expect(screen.getByText("$699.00")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled();
  expect(screen.queryByText("Sold out")).toBeNull();
});

test("a sold-out product says so and cannot be added", () => {
  render(<ProductCard product={{ ...phone, stock: 0 }} />);
  expect(screen.getByRole("status")).toHaveTextContent("Sold out");
  expect(screen.getByRole("button", { name: "Add to cart" })).toBeDisabled();
});
`,
      },
      note: "<code>{ ...phone, stock: 0 }</code> shows at a glance what is special about this case. Keep one good default object per test file and override what matters.",
    },
  ],
  traps: [
    {
      label: "never checking that something is absent",
      files: {
        "ProductCard.test.jsx": `import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import ProductCard from "./ProductCard";
test("card", () => {
  render(<ProductCard product={{ id: 1, name: "Nova X1", price: 699, stock: 0 }} />);
  expect(screen.getByText("$699.00")).toBeInTheDocument();
  expect(screen.getByText("Sold out")).toBeInTheDocument();
  expect(screen.getByRole("button")).toBeDisabled();
});
`,
      },
    },
  ],
};
