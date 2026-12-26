import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-18",
  title: "Shopping cart with live totals",
  difficulty: 2,
  companies: ["Swiggy"],
  prompt: `<p>Build a product list with a cart. The products come from <code>products.js</code>: <code>{ id, name, price, stock }</code>, prices in cents.</p>
<ul>
<li>Each product is an <code>&lt;li&gt;</code> in a list named <b>Products</b> with its name, its price (<b>$12.50</b>) and a button <b>Add</b> + its name.</li>
<li>The cart is a list named <b>Cart</b>: one <code>&lt;li&gt;</code> per product with name, quantity and line total, and buttons <b>More</b>, <b>Fewer</b> and <b>Remove</b> + its name. Adding again raises the quantity; going below 1 removes the line.</li>
<li>Nobody can take more than the <code>stock</code>: Add and More are then disabled.</li>
<li>Show <b>Items: 3</b> and <b>Total: $35.00</b>, or <b>Your cart is empty</b>.</li>
</ul>`,
  hint: [`The cart only needs <code>{ [productId]: quantity }</code>. Names, prices and totals come from the products while rendering.`],
  files: {
    "App.jsx": `import { PRODUCTS } from "./products";

export default function App() {
  // TODO
  return <p>{PRODUCTS.length} products</p>;
}
`,
    "products.js": `export const PRODUCTS = [
  { id: "p1", name: "Notebook", price: 1250, stock: 5 },
  { id: "p2", name: "Pen", price: 199, stock: 20 },
  { id: "p3", name: "Desk lamp", price: 4900, stock: 1 },
];
`,
  },
  tests: `
const press = (name) => user.click(screen.getByRole("button", { name }));
const lines = () => { const l = screen.queryByRole("list", { name: "Cart" }); return l ? within(l).queryAllByRole("listitem").map((x) => x.textContent) : []; };
test("starts empty", () => {
  render(<App />);
  expect(within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getByText("$12.50")).toBeInTheDocument();
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
});
test("adding, more and fewer update the totals", async () => {
  render(<App />);
  await press("Add Notebook");
  await press("Add Notebook");
  await press("Add Pen");
  expect(lines()).toHaveLength(2);
  expect(lines()[0]).toMatch(/Notebook.*2.*\\$25\\.00/);
  expect(screen.getByText("Items: 3")).toBeInTheDocument();
  expect(screen.getByText("Total: $26.99")).toBeInTheDocument();
  await press("More Pen");
  expect(screen.getByText("Total: $28.98")).toBeInTheDocument();
  await press("Fewer Notebook");
  await press("Fewer Notebook");
  expect(lines()).toHaveLength(1);
  await press("Remove Pen");
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
});
test("stops at the stock", async () => {
  render(<App />);
  await press("Add Desk lamp");
  expect(screen.getByRole("button", { name: "Add Desk lamp" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "More Desk lamp" })).toBeDisabled();
  await press("Remove Desk lamp");
  expect(screen.getByRole("button", { name: "Add Desk lamp" })).toBeEnabled();
});`,
  solutions: [
    {
      label: "quantities by product id",
      files: {
        "App.jsx": `import { useState } from "react";
import { PRODUCTS } from "./products";

const money = (cents) => \`$\${(cents / 100).toFixed(2)}\`;

export default function App() {
  const [quantities, setQuantities] = useState({});
  const quantityOf = (id) => quantities[id] ?? 0;
  const lines = PRODUCTS.filter((p) => quantityOf(p.id) > 0);
  const items = lines.reduce((sum, p) => sum + quantityOf(p.id), 0);
  const total = lines.reduce((sum, p) => sum + quantityOf(p.id) * p.price, 0);

  function change(product, quantity) {
    setQuantities({ ...quantities, [product.id]: Math.min(product.stock, Math.max(0, quantity)) });
  }

  return (
    <main className="mx-auto grid max-w-3xl gap-8 p-6 md:grid-cols-2">
      <ul aria-label="Products" className="space-y-3">
        {PRODUCTS.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl border p-4">
            <span className="flex-1 font-medium">{p.name}</span>
            <span>{money(p.price)}</span>
            <button
              aria-label={\`Add \${p.name}\`}
              disabled={quantityOf(p.id) >= p.stock}
              onClick={() => change(p, quantityOf(p.id) + 1)}
              className="rounded bg-blue-600 px-3 py-1 text-white disabled:opacity-40"
            >
              Add
            </button>
          </li>
        ))}
      </ul>
      <section aria-label="Your cart">
        {items === 0 ? (
          <p>Your cart is empty</p>
        ) : (
          <>
            <ul aria-label="Cart" className="space-y-3">
              {lines.map((p) => {
                const quantity = quantityOf(p.id);
                return (
                  <li key={p.id} className="flex items-center gap-2">
                    <span className="flex-1">{p.name}</span>
                    <button aria-label={\`Fewer \${p.name}\`} onClick={() => change(p, quantity - 1)}>
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      aria-label={\`More \${p.name}\`}
                      disabled={quantity >= p.stock}
                      onClick={() => change(p, quantity + 1)}
                      className="disabled:opacity-40"
                    >
                      +
                    </button>
                    <span className="w-20 text-right">{money(quantity * p.price)}</span>
                    <button aria-label={\`Remove \${p.name}\`} onClick={() => change(p, 0)}>
                      ✕
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4">Items: {items}</p>
            <p className="font-bold">Total: {money(total)}</p>
          </>
        )}
      </section>
    </main>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "ignores the stock",
      files: {
        "App.jsx": `import { useState } from "react";
import { PRODUCTS } from "./products";
export default function App() {
  const [q, setQ] = useState({});
  const m = (c) => "$" + (c / 100).toFixed(2);
  const set = (p, n) => setQ({ ...q, [p.id]: Math.max(0, n) });
  const l = PRODUCTS.filter((p) => q[p.id]);
  return (<><ul aria-label="Products">{PRODUCTS.map((p) => <li key={p.id}>{p.name} <span>{m(p.price)}</span><button aria-label={"Add " + p.name} onClick={() => set(p, (q[p.id] || 0) + 1)} /></li>)}</ul>{l.length ? <><ul aria-label="Cart">{l.map((p) => <li key={p.id}>{p.name} {q[p.id]} {m(q[p.id] * p.price)}<button aria-label={"More " + p.name} onClick={() => set(p, q[p.id] + 1)} /><button aria-label={"Fewer " + p.name} onClick={() => set(p, q[p.id] - 1)} /><button aria-label={"Remove " + p.name} onClick={() => set(p, 0)} /></li>)}</ul><p>Items: {l.reduce((s, p) => s + q[p.id], 0)}</p><p>Total: {m(l.reduce((s, p) => s + q[p.id] * p.price, 0))}</p></> : <p>Your cart is empty</p>}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> totals that are calculated, and money in whole cents. Copying the product into the cart means two prices that can disagree.`,
};
