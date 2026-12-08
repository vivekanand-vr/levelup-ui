import type { Examples } from "../types";

export const examples: Examples = {
  basic: `import { products } from "shopverse";

export default function App() {
  return (
    <ul className="m-6 divide-y divide-slate-200 rounded-xl border border-slate-200">
      {products.slice(0, 5).map((p) => (
        <li key={p.id} className="flex justify-between px-4 py-2">
          <span>{p.name}</span>
          <span className="text-slate-500">\${p.price}</span>
        </li>
      ))}
    </ul>
  );
}`,
  missingKey: {
    warns: true,
    code: `const brands = ["Nova", "Aero", "SoundWave"];

// No key: open the Console tab after running to see React's warning.
export default function App() {
  return (
    <ul className="p-6 list-disc pl-10">
      {brands.map((b) => <li>{b}</li>)}
    </ul>
  );
}`,
  },
  keyBug: `import { useState } from "react";

const start = [
  { id: 1, name: "Nova X1" },
  { id: 2, name: "AeroBook 14" },
  { id: 3, name: "AirBuds" },
];

function NoteList({ title, useIndex }) {
  const [items, setItems] = useState(start);
  return (
    <div className="flex-1 rounded-xl border border-slate-200 p-4">
      <div className="mb-2 flex items-center justify-between">
        <b>{title}</b>
        <button
          onClick={() => setItems([...items].reverse())}
          className="rounded bg-blue-600 px-2 py-1 text-sm text-white"
        >
          Reverse
        </button>
      </div>
      {items.map((p, i) => (
        <label key={useIndex ? i : p.id} className="mb-1 flex items-center gap-2">
          <span className="w-24 text-sm">{p.name}</span>
          <input className="flex-1 rounded border px-2 py-1 text-sm" placeholder="note" />
        </label>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <NoteList title="key={index}" useIndex />
      <NoteList title="key={p.id}" />
    </div>
  );
}`,
  filterSort: `import { products } from "shopverse";

export default function App() {
  const cheapAudio = products
    .filter((p) => p.category === "Audio")
    .filter((p) => p.price < 200);
  const byPrice = [...cheapAudio].sort((a, b) => a.price - b.price);

  return (
    <div className="p-6">
      <h2 className="mb-2 font-semibold">Audio under $200, cheapest first</h2>
      <ol className="list-decimal pl-6">
        {byPrice.map((p) => (
          <li key={p.id}>{p.name} (\${p.price})</li>
        ))}
      </ol>
    </div>
  );
}`,
  conditional: `import { products } from "shopverse";

function Availability({ stock }) {
  if (stock === 0) return <span className="text-red-600">Sold out</span>;
  return <span className="text-green-600">{stock < 10 ? "Almost gone" : "In stock"}</span>;
}

export default function App() {
  return (
    <ul className="space-y-1 p-6">
      {products.slice(0, 6).map((p) => (
        <li key={p.id} className="flex gap-3">
          <span className="w-44">{p.name}</span>
          <Availability stock={p.stock} />
          {p.rating >= 4.5 && <span className="rounded bg-blue-100 px-2 text-xs text-blue-700">Top rated</span>}
        </li>
      ))}
    </ul>
  );
}`,
  zeroTrap: `const count = 0;

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <p>Wrong: {count && <b>{count} items in cart</b>}</p>
      <p>Right: {count > 0 && <b>{count} items in cart</b>}</p>
    </div>
  );
}`,
  variants: `const STYLES = {
  delivered: "bg-green-100 text-green-700",
  shipped: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-700",
};

function Pill({ status }) {
  const style = STYLES[status] || "bg-slate-100 text-slate-700";
  return <span className={"rounded-full px-3 py-1 text-sm " + style}>{status}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      {["delivered", "shipped", "cancelled", "lost"].map((s) => <Pill key={s} status={s} />)}
    </div>
  );
}`,
  nested: `import { Fragment } from "react";
import { products } from "shopverse";

export default function App() {
  const groups = {};
  for (const p of products.slice(0, 9)) {
    (groups[p.category] ||= []).push(p);
  }
  return (
    <dl className="p-6">
      {Object.entries(groups).map(([category, items]) => (
        <Fragment key={category}>
          <dt className="mt-3 font-semibold">{category}</dt>
          {items.map((p) => (
            <dd key={p.id} className="ml-4 text-slate-600">{p.name}</dd>
          ))}
        </Fragment>
      ))}
    </dl>
  );
}`,
  typed: {
    ts: true,
    code: `type Status = "delivered" | "shipped" | "cancelled";
type Order = { id: number; status: Status; total: number };

const LABELS: Record<Status, string> = {
  delivered: "Delivered",
  shipped: "On its way",
  cancelled: "Cancelled",
};

const orders: Order[] = [
  { id: 1001, status: "delivered", total: 798 },
  { id: 1002, status: "shipped", total: 149 },
];

export default function App() {
  return (
    <ul className="p-6">
      {orders.map((o) => (
        <li key={o.id}>
          #{o.id}: {LABELS[o.status]} (\${o.total})
        </li>
      ))}
    </ul>
  );
}`,
  },
};
