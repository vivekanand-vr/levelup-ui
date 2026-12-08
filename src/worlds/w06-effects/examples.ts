import type { Examples } from "../types";

export const examples: Examples = {
  title: `import { useEffect, useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = "Cart (" + count + ") | ShopVerse";
  }, [count]);

  return (
    <div className="p-6 space-y-3">
      <p>Look at this frame's document.title: Cart ({count}) | ShopVerse</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}`,
  clock: `import { useEffect, useState } from "react";

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);       // cleanup: stop the timer
  }, []);
  return <p className="font-mono text-2xl">{now.toLocaleTimeString()}</p>;
}

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div className="p-6 space-y-3">
      <button onClick={() => setShow(!show)} className="rounded border px-3 py-1">
        {show ? "Hide" : "Show"} clock
      </button>
      {show && <Clock />}
    </div>
  );
}`,
  resize: `import { useEffect, useState } from "react";

export default function App() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    function onResize() {
      setWidth(window.innerWidth);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return <p className="p-6">This preview is {width}px wide. Resize the window to see it change.</p>;
}`,
  fetch: `import { useEffect, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";

export default function App() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts({ category: "Audio" })
      .then((res) => setProducts(res.items))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p role="alert" className="p-6 text-red-600">{error}</p>;
  if (!products) return <p className="p-6 text-slate-500">Loading products...</p>;
  return (
    <ul className="p-6 space-y-1">
      {products.map((p) => (
        <li key={p.id} className="flex justify-between max-w-xs">
          <span>{p.name}</span><span className="font-medium">{formatPrice(p.price)}</span>
        </li>
      ))}
    </ul>
  );
}`,
  refetch: `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState("Phones");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    fetchProducts({ category }).then((res) => {
      if (!ignore) {
        setItems(res.items);
        setLoading(false);
      }
    });
    return () => { ignore = true; };
  }, [category]);           // runs again whenever category changes

  return (
    <div className="p-6 space-y-3">
      <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded border px-2 py-1">
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      {loading ? <p className="text-slate-500">Loading...</p> : (
        <ul className="list-disc pl-5">{items.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      )}
    </div>
  );
}`,
  race: `import { useEffect, useState } from "react";
import { searchProducts } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query) { setResults([]); return; }
    let ignore = false;
    searchProducts(query).then((items) => {
      if (!ignore) setResults(items);   // only the latest run may update state
    });
    return () => { ignore = true; };    // this run is now outdated
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..."
        className="rounded border px-3 py-2" />
      <ul className="list-disc pl-5">{results.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </div>
  );
}`,
};
