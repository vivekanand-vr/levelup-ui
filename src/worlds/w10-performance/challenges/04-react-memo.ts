import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 4
export const challenge: Challenge = {
  id: "w10-04",
  title: "React.memo",
  difficulty: 2,
  prompt: `<p>Every click on <b>Add to cart</b> re-renders all three <code>ProductRow</code>s, even though their products never change.</p>
<p>Make clicking <b>Add to cart</b> update <b>Cart items: N</b> without re-rendering any <code>ProductRow</code>. Keep the <code>console.log("render row " + product.id)</code> line, and keep the rows on the page.</p>`,
  hint: [
    "Wrap the component: <code>export const ProductRow = memo(function ProductRow({ product }) { … })</code>.",
    "Make sure each row keeps receiving the <i>same</i> product object (no <code>{ ...p }</code> copies).",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

const featured = products.slice(0, 3);

export function ProductRow({ product }) {
  console.log("render row " + product.id);
  return (
    <li className="flex justify-between py-2">
      <span>{product.name}</span>
      <span className="text-slate-500">\${product.price}</span>
    </li>
  );
}

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div className="max-w-md space-y-3 p-6">
      <p className="font-medium">Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
      <ul className="divide-y divide-slate-100">
        {featured.map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}
`,
  },
  tests: `
const rowRenders = () => logs.filter((l) => l.text.startsWith("render row")).length;
test("shows the three rows", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getByText("Nova X1 Smartphone")).toBeInTheDocument();
});
test("Add to cart still counts", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(screen.getByText("Cart items: 2")).toBeInTheDocument();
});
test("rows do not re-render when the cart changes", async () => {
  render(<App />);
  expect(rowRenders()).toBe(3);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(rowRenders()).toBe(3);
});`,
  solutions: [
    {
      label: "React.memo",
      files: {
        "App.jsx": `import { useState, memo } from "react";
import { products } from "shopverse";

const featured = products.slice(0, 3);

export const ProductRow = memo(function ProductRow({ product }) {
  console.log("render row " + product.id);
  return (
    <li className="flex justify-between py-2">
      <span>{product.name}</span>
      <span className="text-slate-500">\${product.price}</span>
    </li>
  );
});

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div className="max-w-md space-y-3 p-6">
      <p className="font-medium">Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
      <ul className="divide-y divide-slate-100">
        {featured.map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState, memo } from "react";
import { products } from "shopverse";

type Product = { id: number; name: string; price: number };
const featured: Product[] = products.slice(0, 3);

export const ProductRow = memo(function ProductRow({ product }: { product: Product }) {
  console.log("render row " + product.id);
  return (
    <li className="flex justify-between py-2">
      <span>{product.name}</span>
      <span className="text-slate-500">\${product.price}</span>
    </li>
  );
});

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div className="max-w-md space-y-3 p-6">
      <p className="font-medium">Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
      <ul className="divide-y divide-slate-100">
        {featured.map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}
`,
      },
      note: "Naming the inner function (<code>function ProductRow</code>) keeps a readable name in error messages and React DevTools.",
    },
    {
      label: "move the cart state down",
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

const featured = products.slice(0, 3);

export function ProductRow({ product }) {
  console.log("render row " + product.id);
  return (
    <li className="flex justify-between py-2">
      <span>{product.name}</span>
      <span className="text-slate-500">\${product.price}</span>
    </li>
  );
}

function CartButton() {
  const [cart, setCart] = useState(0);
  return (
    <>
      <p className="font-medium">Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </>
  );
}

export default function App() {
  return (
    <div className="max-w-md space-y-3 p-6">
      <CartButton />
      <ul className="divide-y divide-slate-100">
        {featured.map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}
`,
      },
      note: "Structure before memo: if the cart count doesn't need to live in <code>App</code>, moving it into its own component solves the problem without any comparison cost.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState, memo } from "react";
import { products } from "shopverse";

const featured = products.slice(0, 3);

export const ProductRow = memo(function ProductRow({ product }) {
  console.log("render row " + product.id);
  return <li className="flex justify-between py-2"><span>{product.name}</span></li>;
});

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div>
      <p>Cart items: {cart}</p>
      <button onClick={() => setCart(cart + 1)}>Add to cart</button>
      <ul>{featured.map((p) => <ProductRow key={p.id} product={{ ...p }} />)}</ul>
    </div>
  );
}
`,
      },
    },
  ],
};
