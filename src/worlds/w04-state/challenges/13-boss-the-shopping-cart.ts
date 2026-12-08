import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-13",
  title: "BOSS: The shopping cart",
  difficulty: 4,
  prompt: `<p>Build <code>Shop</code>, with a prop <code>items</code> (products with <code>id</code>, <code>name</code>, <code>price</code>):</p>
<ul>
<li><b>Product list:</b> each product shows its name and a button <b>Add to cart</b> with <code>aria-label="Add &lt;name&gt; to cart"</code>. Adding a product that's already in the cart increases its quantity.</li>
<li><b>Cart</b> in a <code>&lt;section aria-label="Cart"&gt;</code>. When empty it says <b>Your cart is empty</b>. Otherwise each line is an <code>&lt;li&gt;</code> with the name, <b>Qty: 2</b>, and buttons labelled <code>Increase &lt;name&gt;</code>, <code>Decrease &lt;name&gt;</code> and <code>Remove &lt;name&gt;</code> (as <code>aria-label</code>). Decreasing at quantity 1 removes the line.</li>
<li>Below the lines: <b>3 items</b> (the sum of quantities; <b>1 item</b> for one) and <b>Total: $1,947.00</b> using <code>formatPrice</code> from <code>shopverse</code>.</li>
</ul>`,
  hint: [
    "Store cart lines as <code>[{ id, qty }]</code> and look up the product in <code>items</code> when rendering.",
    "Add: if the line exists, <code>map</code> it to <code>{ ...line, qty: line.qty + 1 }</code>, else append <code>{ id, qty: 1 }</code>.",
    "Decrease: map the quantity down, then <code>filter((l) =&gt; l.qty &gt; 0)</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";

export function Shop({ items }) {
  return (
    <div className="grid gap-6 p-6 md:grid-cols-2">
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border p-3">
            <span>{p.name}</span>
            <button className="rounded bg-blue-600 px-3 py-1 text-sm text-white">Add to cart</button>
          </li>
        ))}
      </ul>
      <section aria-label="Cart" className="rounded-lg border p-4">
        <h2 className="mb-2 font-semibold">Cart</h2>
      </section>
    </div>
  );
}

export default function App() {
  return <Shop items={products.slice(0, 6)} />;
}
`,
  },
  tests: `
const cart = () => screen.getByRole("region", { name: "Cart" });
const btn = (name) => screen.getByRole("button", { name });
const lines = () => within(cart()).queryAllByRole("listitem");
test("starts empty", () => {
  render(<App />);
  expect(within(cart()).getByText("Your cart is empty")).toBeInTheDocument();
});
test("adding the same product twice increases its quantity", async () => {
  render(<App />);
  await user.click(btn("Add Nova X1 Smartphone to cart"));
  await user.click(btn("Add Nova X1 Smartphone to cart"));
  await user.click(btn("Add Pixelite 8 to cart"));
  expect(lines()).toHaveLength(2);
  expect(lines()[0]).toHaveTextContent("Nova X1 Smartphone");
  expect(lines()[0]).toHaveTextContent("Qty: 2");
  expect(within(cart()).queryByText("Your cart is empty")).toBeNull();
});
test("shows the item count and formatted total", async () => {
  render(<App />);
  await user.click(btn("Add Nova X1 Smartphone to cart"));
  await user.click(btn("Add Nova X1 Smartphone to cart"));
  await user.click(btn("Add Pixelite 8 to cart"));
  expect(cart()).toHaveTextContent("3 items");
  expect(cart()).toHaveTextContent("Total: $1,947.00");
});
test("increase, decrease (to removal) and remove", async () => {
  render(<App />);
  await user.click(btn("Add AeroBook 14 to cart"));
  await user.click(btn("Increase AeroBook 14"));
  expect(lines()[0]).toHaveTextContent("Qty: 2");
  await user.click(btn("Decrease AeroBook 14"));
  expect(cart()).toHaveTextContent("1 item");
  await user.click(btn("Decrease AeroBook 14"));
  expect(lines()).toHaveLength(0);
  expect(within(cart()).getByText("Your cart is empty")).toBeInTheDocument();
  await user.click(btn("Add Nova X1 Pro to cart"));
  await user.click(btn("Remove Nova X1 Pro"));
  expect(lines()).toHaveLength(0);
});
test("works with any products (cents add up)", async () => {
  render(<mod.Shop items={[{ id: 50, name: "Pencil", price: 9.99 }, { id: 51, name: "Ruler", price: 0.5 }]} />);
  await user.click(btn("Add Pencil to cart"));
  await user.click(btn("Increase Pencil"));
  await user.click(btn("Increase Pencil"));
  await user.click(btn("Add Ruler to cart"));
  expect(cart()).toHaveTextContent("4 items");
  expect(cart()).toHaveTextContent("Total: $30.47");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";

export function Shop({ items }) {
  const [cart, setCart] = useState([]); // [{ id, qty }]

  function add(id) {
    setCart((c) =>
      c.some((l) => l.id === id)
        ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { id, qty: 1 }]
    );
  }
  function change(id, delta) {
    setCart((c) => c.map((l) => (l.id === id ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0));
  }
  const remove = (id) => setCart((c) => c.filter((l) => l.id !== id));

  const rows = cart.map((l) => ({ ...l, product: items.find((p) => p.id === l.id) }));
  const count = rows.reduce((s, r) => s + r.qty, 0);
  const total = rows.reduce((s, r) => s + r.qty * r.product.price, 0);

  return (
    <div className="grid gap-6 p-6 md:grid-cols-2">
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border p-3">
            <span>{p.name} <span className="text-slate-500">{formatPrice(p.price)}</span></span>
            <button
              aria-label={"Add " + p.name + " to cart"}
              onClick={() => add(p.id)}
              className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
            >
              Add to cart
            </button>
          </li>
        ))}
      </ul>

      <section aria-label="Cart" className="rounded-lg border p-4">
        <h2 className="mb-2 font-semibold">Cart</h2>
        {rows.length === 0 ? (
          <p className="text-slate-500">Your cart is empty</p>
        ) : (
          <>
            <ul className="space-y-2">
              {rows.map(({ id, qty, product }) => (
                <li key={id} className="flex items-center gap-2">
                  <span className="flex-1">{product.name}</span>
                  <span className="text-sm">Qty: {qty}</span>
                  <button aria-label={"Decrease " + product.name} onClick={() => change(id, -1)} className="h-7 w-7 rounded border">-</button>
                  <button aria-label={"Increase " + product.name} onClick={() => change(id, 1)} className="h-7 w-7 rounded border">+</button>
                  <button aria-label={"Remove " + product.name} onClick={() => remove(id)} className="text-sm text-red-600">Remove</button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-slate-500">{count} {count === 1 ? "item" : "items"}</p>
            <p className="font-semibold">Total: {formatPrice(total)}</p>
          </>
        )}
      </section>
    </div>
  );
}

export default function App() {
  return <Shop items={products.slice(0, 6)} />;
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";

type Product = { id: number; name: string; price: number };
type Line = { id: number; qty: number };

export function Shop({ items }: { items: Product[] }) {
  const [cart, setCart] = useState<Line[]>([]);

  function add(id: number) {
    setCart((c) =>
      c.some((l) => l.id === id)
        ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { id, qty: 1 }]
    );
  }
  function change(id: number, delta: number) {
    setCart((c) => c.map((l) => (l.id === id ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0));
  }
  const remove = (id: number) => setCart((c) => c.filter((l) => l.id !== id));

  const rows = cart.map((l) => ({ ...l, product: items.find((p) => p.id === l.id)! }));
  const count = rows.reduce((s, r) => s + r.qty, 0);
  const total = rows.reduce((s, r) => s + r.qty * r.product.price, 0);

  return (
    <div className="grid gap-6 p-6 md:grid-cols-2">
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border p-3">
            <span>{p.name}</span>
            <button aria-label={"Add " + p.name + " to cart"} onClick={() => add(p.id)} className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
              Add to cart
            </button>
          </li>
        ))}
      </ul>
      <section aria-label="Cart" className="rounded-lg border p-4">
        <h2 className="mb-2 font-semibold">Cart</h2>
        {rows.length === 0 ? (
          <p className="text-slate-500">Your cart is empty</p>
        ) : (
          <>
            <ul className="space-y-2">
              {rows.map(({ id, qty, product }) => (
                <li key={id} className="flex items-center gap-2">
                  <span className="flex-1">{product.name}</span>
                  <span className="text-sm">Qty: {qty}</span>
                  <button aria-label={"Decrease " + product.name} onClick={() => change(id, -1)} className="h-7 w-7 rounded border">-</button>
                  <button aria-label={"Increase " + product.name} onClick={() => change(id, 1)} className="h-7 w-7 rounded border">+</button>
                  <button aria-label={"Remove " + product.name} onClick={() => remove(id)} className="text-sm text-red-600">Remove</button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-slate-500">{count} {count === 1 ? "item" : "items"}</p>
            <p className="font-semibold">Total: {formatPrice(total)}</p>
          </>
        )}
      </section>
    </div>
  );
}

export default function App() {
  return <Shop items={products.slice(0, 6)} />;
}
`,
      },
      note: "The cart stores only ids and quantities; names and prices come from the product list, so they can't go out of date. Count and total are derived with <code>reduce</code>. The <code>!</code> after <code>find</code> tells TypeScript the product is always there.",
    },
    {
      label: "an object keyed by id",
      files: {
        "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";

export function Shop({ items }) {
  const [qty, setQty] = useState({}); // { [id]: quantity }, in order of first add

  const setLine = (id, n) =>
    setQty((q) => {
      const next = { ...q };
      if (n <= 0) delete next[id];
      else next[id] = n;
      return next;
    });

  const lines = Object.keys(qty).map((id) => ({ product: items.find((p) => p.id === Number(id)), n: qty[id] }));
  const count = lines.reduce((s, l) => s + l.n, 0);
  const total = lines.reduce((s, l) => s + l.n * l.product.price, 0);

  return (
    <div className="space-y-4 p-6">
      {items.map((p) => (
        <div key={p.id}>
          {p.name}
          <button aria-label={"Add " + p.name + " to cart"} onClick={() => setLine(p.id, (qty[p.id] || 0) + 1)}>Add to cart</button>
        </div>
      ))}
      <section aria-label="Cart">
        {lines.length === 0 && <p>Your cart is empty</p>}
        <ul>
          {lines.map(({ product, n }) => (
            <li key={product.id}>
              {product.name} Qty: {n}
              <button aria-label={"Increase " + product.name} onClick={() => setLine(product.id, n + 1)}>+</button>
              <button aria-label={"Decrease " + product.name} onClick={() => setLine(product.id, n - 1)}>-</button>
              <button aria-label={"Remove " + product.name} onClick={() => setLine(product.id, 0)}>Remove</button>
            </li>
          ))}
        </ul>
        {count > 0 && (
          <>
            <p>{count} {count === 1 ? "item" : "items"}</p>
            <p>Total: {formatPrice(total)}</p>
          </>
        )}
      </section>
    </div>
  );
}

export default function App() {
  return <Shop items={products.slice(0, 6)} />;
}
`,
      },
      note: "An object keyed by id makes lookups direct. It's still copied before changing (<code>{ ...q }</code>), so the update is immutable. Integer-like keys are ordered numerically in JavaScript objects, so this version lists lines by id rather than by when they were added: fine here, but an array keeps the order you'd expect.",
    },
  ],
};
