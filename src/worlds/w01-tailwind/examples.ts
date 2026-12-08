import type { Examples } from "../types";

export const examples: Examples = {
  first: `export default function App() {
  return (
    <div className="p-6">
      <div className="max-w-sm rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
        <p className="text-sm font-medium text-blue-600">New arrival</p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">AirBuds Wireless</h2>
        <p className="mt-2 text-slate-500">Noise cancelling earbuds with 24h battery.</p>
      </div>
    </div>
  );
}`,
  type: `export default function App() {
  return (
    <div className="space-y-2 p-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">ShopVerse Sale</h1>
      <p className="text-lg text-slate-500">Up to 30% off audio and accessories.</p>
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Ends Sunday</p>
      <p className="inline-block rounded bg-blue-600/10 px-2 py-1 text-blue-700">10% transparent blue background</p>
    </div>
  );
}`,
  flex: `export default function App() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <input className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5" placeholder="Search" />
      <nav className="flex gap-4 text-sm text-slate-600">
        <a href="#">Deals</a>
        <a href="#">Cart</a>
      </nav>
    </header>
  );
}`,
  grid: `export default function App() {
  return (
    <div className="grid grid-cols-3 gap-4 p-6">
      <div className="col-span-2 rounded-lg bg-blue-100 p-4">col-span-2</div>
      <div className="rounded-lg bg-slate-100 p-4">1</div>
      <div className="rounded-lg bg-slate-100 p-4">2</div>
      <div className="rounded-lg bg-slate-100 p-4">3</div>
      <div className="rounded-lg bg-slate-100 p-4">4</div>
    </div>
  );
}`,
  states: `export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <button className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 active:scale-95">
        Add to cart
      </button>
      <button disabled className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">
        Sold out
      </button>
      <a href="#" className="group flex items-center gap-1 rounded-lg px-3 py-2 hover:bg-slate-100">
        <span>Details</span>
        <span className="transition group-hover:translate-x-1">&rarr;</span>
      </a>
    </div>
  );
}`,
  dark: `export default function App() {
  return (
    <div className="min-h-40 bg-slate-100 p-6 dark:bg-slate-900">
      <div className="rounded-xl bg-white p-5 text-slate-900 shadow dark:bg-slate-800 dark:text-white">
        <h2 className="font-semibold">Order #1001</h2>
        <p className="text-slate-500 dark:text-slate-400">Delivered on 28 Nov</p>
      </div>
    </div>
  );
}`,
  conditional: `const isSale = true;
const status = "warning";
const tone = { ok: "bg-green-100 text-green-800", warning: "bg-amber-100 text-amber-800" };

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <p className={\`text-lg font-semibold \${isSale ? "text-red-600" : "text-slate-900"}\`}>
        $89.00
      </p>
      <p className={["rounded-full px-3 py-1 text-sm", tone[status]].join(" ")}>
        Only 3 left
      </p>
    </div>
  );
}`,
};
