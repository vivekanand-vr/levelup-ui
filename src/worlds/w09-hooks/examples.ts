import type { Examples } from "../types";

export const examples: Examples = {
  toggle: `import { useState, useCallback } from "react";

function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((v) => !v), []);
  return [on, toggle];
}

function FaqItem({ question, answer }) {
  const [open, toggle] = useToggle();
  return (
    <div className="border-b border-slate-200 py-3">
      <button onClick={toggle} className="w-full text-left font-medium text-slate-800">
        {open ? "−" : "+"} {question}
      </button>
      {open && <p className="mt-2 text-sm text-slate-600">{answer}</p>}
    </div>
  );
}

export default function App() {
  return (
    <div className="max-w-md p-6">
      <FaqItem question="How long is delivery?" answer="2 to 5 working days." />
      <FaqItem question="Can I return items?" answer="Yes, within 30 days." />
    </div>
  );
}`,
  storage: `import { useState, useEffect } from "react";

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

export default function App() {
  const [currency, setCurrency] = useLocalStorage("demo-currency", "USD");
  return (
    <div className="space-y-2 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Currency (reload the preview: it stays)
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="ml-2 rounded-md border border-slate-300 px-2 py-1"
        >
          <option>USD</option>
          <option>EUR</option>
          <option>SEK</option>
          <option>INR</option>
        </select>
      </label>
      <p className="text-slate-600">Prices are shown in {currency}.</p>
    </div>
  );
}`,
  debounce: `import { useState, useEffect } from "react";

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function App() {
  const [text, setText] = useState("");
  const debounced = useDebounce(text, 500);
  return (
    <div className="space-y-2 p-6">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type quickly, then pause"
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      <p className="text-sm text-slate-500">Typed: {text}</p>
      <p className="text-sm font-medium text-blue-700">Debounced: {debounced}</p>
    </div>
  );
}`,
  fetch: `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProduct(id)
      .then((p) => { if (!ignore) setProduct(p); })
      .catch((e) => { if (!ignore) setError(e.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [id]);

  return { product, loading, error };
}

export default function App() {
  const [id, setId] = useState(1);
  const { product, loading, error } = useProduct(id);
  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        {[1, 4, 7, 99].map((n) => (
          <button key={n} onClick={() => setId(n)}
            className={"rounded-md px-3 py-1 text-sm " + (n === id ? "bg-blue-600 text-white" : "bg-slate-100")}>
            #{n}
          </button>
        ))}
      </div>
      {loading && <p className="text-slate-500">Loading...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      {!loading && product && !error && <h2 className="text-xl font-semibold">{product.name}</h2>}
    </div>
  );
}`,
  windowSize: `import { useState, useEffect } from "react";

function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => {
    function onResize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

export default function App() {
  const { width, height } = useWindowSize();
  return (
    <div className="p-6">
      <p className="font-mono text-slate-700">{width} × {height}</p>
      <p className="text-sm text-slate-500">Resize the preview panel to see it change.</p>
    </div>
  );
}`,
  tsHook: {
    ts: true,
    code: `import { useState, useEffect } from "react";

function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? (JSON.parse(saved) as T) : initialValue;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

export default function App() {
  // T is inferred as number[]
  const [wishlist, setWishlist] = useLocalStorage("demo-wishlist", [] as number[]);
  return (
    <div className="space-y-2 p-6">
      <p className="text-slate-700">{wishlist.length} items on your wishlist</p>
      <button
        onClick={() => setWishlist((w) => [...w, w.length + 1])}
        className="rounded-lg bg-blue-600 px-4 py-2 text-white"
      >
        Add an item
      </button>
    </div>
  );
}`,
  },
};
