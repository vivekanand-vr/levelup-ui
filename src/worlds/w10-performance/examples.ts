import type { Examples } from "../types";

export const examples: Examples = {
  cascade: `import { useState } from "react";

function Header() {
  console.log("render Header");
  return <h1 className="text-xl font-bold">ShopVerse</h1>;
}
function Footer() {
  console.log("render Footer");
  return <p className="text-sm text-slate-500">Free returns within 30 days</p>;
}

export default function App() {
  const [count, setCount] = useState(0);
  console.log("render App");
  return (
    <div className="space-y-3 p-6">
      <Header />
      <button onClick={() => setCount(count + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Clicked {count} times
      </button>
      <Footer />
    </div>
  );
}`,
  keyReset: `import { useState } from "react";

function Counter({ label }) {
  const [n, setN] = useState(0);
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <p className="font-medium">{label}: {n}</p>
      <button onClick={() => setN(n + 1)} className="text-sm text-blue-600 underline">Add one</button>
    </div>
  );
}

export default function App() {
  const [isA, setIsA] = useState(true);
  return (
    <div className="grid grid-cols-2 gap-6 p-6">
      <div className="space-y-2">
        <p className="text-sm text-slate-500">Same position: state is shared</p>
        {isA ? <Counter label="Aarav" /> : <Counter label="Emma" />}
      </div>
      <div className="space-y-2">
        <p className="text-sm text-slate-500">With a key: state resets</p>
        {isA ? <Counter key="a" label="Aarav" /> : <Counter key="e" label="Emma" />}
      </div>
      <button onClick={() => setIsA(!isA)} className="col-span-2 rounded-lg bg-blue-600 px-4 py-2 text-white">
        Switch player
      </button>
    </div>
  );
}`,
  children: `import { useState } from "react";

function SlowCatalog() {
  console.log("render SlowCatalog");
  return <p className="text-slate-600">Imagine 500 product cards here.</p>;
}

function Collapsible({ children }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="rounded-lg border border-slate-200 p-4">
      <button onClick={() => setOpen(!open)} className="font-medium text-blue-700">
        {open ? "Collapse" : "Expand"}
      </button>
      <div className={open ? "mt-3" : "hidden"}>{children}</div>
    </section>
  );
}

export default function App() {
  // SlowCatalog is created here, so Collapsible's state changes don't re-render it.
  return (
    <div className="p-6">
      <Collapsible>
        <SlowCatalog />
      </Collapsible>
    </div>
  );
}`,
  memo: `import { useState, memo } from "react";
import { products } from "shopverse";

const ProductRow = memo(function ProductRow({ product }) {
  console.log("render row " + product.id);
  return <li className="py-1">{product.name}</li>;
});

export default function App() {
  const [cart, setCart] = useState(0);
  return (
    <div className="space-y-3 p-6">
      <button onClick={() => setCart(cart + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart ({cart})
      </button>
      <ul className="divide-y divide-slate-100">
        {products.slice(0, 4).map((p) => <ProductRow key={p.id} product={p} />)}
      </ul>
    </div>
  );
}`,
  callback: `import { useState, useCallback, memo } from "react";

const AddButton = memo(function AddButton({ onAdd }) {
  console.log("render AddButton");
  return (
    <button onClick={onAdd} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
      Add to cart
    </button>
  );
});

export default function App() {
  const [cart, setCart] = useState(0);
  const [note, setNote] = useState("");

  // Same function on every render, because it uses a functional update.
  const add = useCallback(() => setCart((c) => c + 1), []);

  return (
    <div className="space-y-3 p-6">
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Gift note"
        className="w-full rounded-lg border border-slate-300 px-3 py-2" />
      <p>Cart: {cart}</p>
      <AddButton onAdd={add} />
    </div>
  );
}`,
  virtual: `import { useState } from "react";

const ROW = 32;
const rows = Array.from({ length: 10000 }, (_, i) => "Order #" + (100000 + i));

export default function App() {
  const [scrollTop, setScrollTop] = useState(0);
  const height = 192;
  const first = Math.floor(scrollTop / ROW);
  const visible = rows.slice(first, first + Math.ceil(height / ROW) + 1);

  return (
    <div className="p-6">
      <p className="mb-2 text-sm text-slate-500">10,000 rows, but only about 7 are in the DOM.</p>
      <div
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        style={{ height, overflowY: "auto" }}
        className="rounded-lg border border-slate-200"
      >
        <div style={{ height: rows.length * ROW, position: "relative" }}>
          {visible.map((r, i) => (
            <div key={first + i} style={{ position: "absolute", top: (first + i) * ROW, height: ROW }}
              className="w-full border-b border-slate-100 px-3 leading-8">
              {r}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`,
};
