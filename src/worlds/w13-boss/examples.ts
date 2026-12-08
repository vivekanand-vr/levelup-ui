import type { Examples } from "../types";

export const examples: Examples = {
  tree: {
    norun: true,
    file: "plan.txt",
    code: `App                      state: category, search, sort, page, data, status
├─ Filters               props: category, onCategoryChange, query, onQueryChange, sort, onSortChange
├─ ProductGrid           props: products
│  └─ ProductCard        props: product
└─ Pagination            props: page, totalPages, onPageChange

Derived (not state): totalPages = Math.ceil(data.total / PAGE_SIZE)
Effects: fetch products when category/search/sort/page change (with cleanup)
         debounce the search box (timer with cleanup)`,
  },
  folders: {
    norun: true,
    file: "src/",
    code: `src/
  main.jsx                 // createRoot(...).render(<App />)
  App.jsx
  features/
    catalogue/
      Catalogue.jsx
      Filters.jsx
      ProductGrid.jsx
      useProducts.js       // custom hook: fetching + loading/error state
    cart/
      cart.jsx             // CartProvider, useCart, cartReducer
      CartPanel.jsx
  components/              // shared, feature-agnostic UI
    Button.jsx
    Modal.jsx
  lib/
    format.js`,
  },
  fetching: `import { useEffect, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";

export default function App() {
  const [category, setCategory] = useState("Audio");
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let ignore = false;
    setStatus("loading");
    fetchProducts({ category })
      .then((res) => {
        if (!ignore) {
          setData(res);
          setStatus("done");
        }
      })
      .catch(() => {
        if (!ignore) setStatus("error");
      });
    return () => {
      ignore = true; // a newer request replaced this one
    };
  }, [category]);

  return (
    <div className="space-y-4 p-6">
      <div className="flex gap-2">
        {["Audio", "Laptops", "Books"].map((c) => (
          <button
            key={c}
            aria-pressed={c === category}
            onClick={() => setCategory(c)}
            className={"rounded-full px-3 py-1 text-sm " + (c === category ? "bg-blue-600 text-white" : "bg-slate-100")}
          >
            {c}
          </button>
        ))}
      </div>
      {status === "loading" && <p className="text-slate-500">Loading...</p>}
      {status === "error" && <p role="alert" className="text-red-600">Something went wrong.</p>}
      {status === "done" && data.items.length === 0 && <p>Nothing here.</p>}
      {status === "done" && (
        <ul className="divide-y rounded-lg border">
          {data.items.map((p) => (
            <li key={p.id} className="flex justify-between px-4 py-2">
              <span>{p.name}</span>
              <span className="font-medium">{formatPrice(p.price)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}`,
  debounce: `import { useEffect, useState } from "react";
import { products } from "shopverse";

function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t); // typing again cancels the previous timer
  }, [value, delay]);
  return debounced;
}

export default function App() {
  const [query, setQuery] = useState("");
  const search = useDebouncedValue(query, 400);
  const results = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-3 p-6">
      <label className="block text-sm font-medium">
        Search
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      <p className="text-sm text-slate-500">
        You typed "{query}", searching for "{search}"
      </p>
      <ul className="list-disc pl-5">
        {results.slice(0, 5).map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </div>
  );
}`,
};
