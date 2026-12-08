import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 10
export const challenge: Challenge = {
  id: "w9-10",
  title: "BOSS: Search with your own hooks",
  difficulty: 4,
  prompt: `<p>Build the ShopVerse search page from two hooks in <code>hooks.js</code>:</p>
<ul>
<li><code>useDebounce(value, delay)</code>, as in challenge 5.</li>
<li><code>useSearchProducts(query)</code>, which returns <code>{ results, loading }</code>. When <code>query</code> is not empty it calls <code>searchProducts(query)</code> from <code>"shopverse"</code>. When <code>query</code> is empty it makes <b>no request</b> and returns no results. Out-of-date responses must be ignored.</li>
</ul>
<p>Then in <code>App.jsx</code>:</p>
<ul>
<li>An input labelled <b>Search products</b>.</li>
<li>Debounce what's typed by <b>150 ms</b> and pass the debounced text to <code>useSearchProducts</code>. Typing <code>air</code> quickly must make exactly <b>one</b> request.</li>
<li>While loading, show <b>Searching...</b>.</li>
<li>Show the results as a list (<code>&lt;ul&gt;</code> / <code>&lt;li&gt;</code>), one product name per item.</li>
<li>When the debounced query isn't empty, the request has finished and nothing matched, show <b>No products found</b>.</li>
</ul>`,
  hint: [
    "In App: <code>const debounced = useDebounce(query, 150); const { results, loading } = useSearchProducts(debounced);</code>",
    "In useSearchProducts, skip the effect when <code>query</code> is empty (<code>if (!query) return;</code>).",
    'Avoid a flash of "No products found" before loading starts: store <code>{ query, results }</code> together and derive <code>loading = query !== found.query</code> instead of setting it in the effect.',
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { useDebounce, useSearchProducts } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  return (
    <div className="max-w-md space-y-3 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Search products
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {/* TODO: debounce the query, search, and show the results */}
    </div>
  );
}
`,
    "hooks.js": `import { useState, useEffect } from "react";
import { searchProducts } from "shopverse";

export function useDebounce(value, delay) {
  return value;
}

// Return { results, loading } for the query. No request for an empty query.
export function useSearchProducts(query) {
  return { results: [], loading: false };
}
`,
  },
  tests: `
const input = () => screen.getByLabelText("Search products");

test("typing quickly makes exactly one request", async () => {
  render(<App />);
  await user.type(input(), "air");
  await screen.findByText("AirBuds Wireless", {}, { timeout: 2000 });
  await sleep(200);
  const calls = api.calls("searchProducts");
  expect(calls).toHaveLength(1);
  expect(calls[0].args).toEqual(["air"]);
});
test("shows each matching product as a list item", async () => {
  render(<App />);
  await user.type(input(), "air");
  await screen.findByText("AirBuds Wireless", {}, { timeout: 2000 });
  const items = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(items).toHaveLength(3);
  expect(items.join(" | ")).toMatch(/Air Fryer 5L/);
  expect(items.join(" | ")).toMatch(/Ergo Office Chair/);
});
test("shows Searching... while the request is in flight", async () => {
  api.setDelay(300);
  render(<App />);
  await user.type(input(), "desk");
  expect(await screen.findByText("Searching...", {}, { timeout: 2000 })).toBeInTheDocument();
  expect(await screen.findByText("Standing Desk", {}, { timeout: 2000 })).toBeInTheDocument();
  expect(screen.queryByText("Searching...")).toBeNull();
});
test("an empty search makes no request", async () => {
  render(<App />);
  await sleep(300);
  expect(api.calls("searchProducts")).toHaveLength(0);
  expect(screen.queryByText("No products found")).toBeNull();
});
test("shows No products found when nothing matches", async () => {
  render(<App />);
  await user.type(input(), "zzz");
  await screen.findByText("No products found", {}, { timeout: 2000 });
  await sleep(150);
  expect(screen.getByText("No products found")).toBeInTheDocument();
  expect(api.calls("searchProducts")).toHaveLength(1);
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});
test("clearing the box removes the results without a new request", async () => {
  render(<App />);
  await user.type(input(), "air");
  await screen.findByText("AirBuds Wireless", {}, { timeout: 2000 });
  await user.clear(input());
  await waitFor(() => expect(screen.queryAllByRole("listitem")).toHaveLength(0));
  await sleep(250);
  expect(api.calls("searchProducts")).toHaveLength(1);
  expect(screen.queryByText("No products found")).toBeNull();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { useDebounce, useSearchProducts } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query.trim(), 150);
  const { results, loading } = useSearchProducts(debounced);

  return (
    <div className="max-w-md space-y-3 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Search products
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {loading && <p className="text-sm text-slate-500">Searching...</p>}
      {!loading && debounced && results.length === 0 && (
        <p className="text-sm text-slate-500">No products found</p>
      )}
      {results.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {results.map((p) => (
            <li key={p.id} className="px-3 py-2">{p.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
`,
        "hooks.js": `import { useState, useEffect } from "react";
import { searchProducts } from "shopverse";

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function useSearchProducts(query) {
  // Remember which query the results belong to; derive everything else.
  const [found, setFound] = useState({ query: "", results: [] });

  useEffect(() => {
    if (!query) return; // no request for an empty query
    let ignore = false;
    searchProducts(query).then((results) => {
      if (!ignore) setFound({ query, results });
    });
    return () => { ignore = true; };
  }, [query]);

  const loading = Boolean(query) && found.query !== query;
  const results = query && found.query === query ? found.results : [];
  return { results, loading };
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";
import { useDebounce, useSearchProducts } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query.trim(), 150);
  const { results, loading } = useSearchProducts(debounced);

  return (
    <div className="max-w-md space-y-3 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Search products
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {loading && <p className="text-sm text-slate-500">Searching...</p>}
      {!loading && debounced && results.length === 0 && (
        <p className="text-sm text-slate-500">No products found</p>
      )}
      {results.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {results.map((p) => (
            <li key={p.id} className="px-3 py-2">{p.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
`,
        "hooks.ts": `import { useState, useEffect } from "react";
import { searchProducts } from "shopverse";

type Product = { id: number; name: string; price: number };

export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function useSearchProducts(query: string) {
  const [found, setFound] = useState<{ query: string; results: Product[] }>({ query: "", results: [] });

  useEffect(() => {
    if (!query) return;
    let ignore = false;
    searchProducts(query).then((results: Product[]) => {
      if (!ignore) setFound({ query, results });
    });
    return () => { ignore = true; };
  }, [query]);

  const loading = Boolean(query) && found.query !== query;
  const results = query && found.query === query ? found.results : [];
  return { results, loading };
}
`,
      },
      note: 'The two hooks compose: <code>App</code> only knows "debounce this, search that". Storing the query next to its results means <code>loading</code> and the empty list are <b>derived</b>, not set in the effect, so there\'s never a render where the new query shows old or missing results. Setting <code>loading</code> inside the effect would briefly flash "No products found" first.',
    },
    {
      label: "debounce inside the search hook",
      files: {
        "App.jsx": `import { useState } from "react";
import { useSearchProducts } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  const { results, loading, searched } = useSearchProducts(query.trim(), 150);

  return (
    <div className="max-w-md space-y-3 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Search products
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {loading && <p className="text-sm text-slate-500">Searching...</p>}
      {!loading && searched && results.length === 0 && <p className="text-sm text-slate-500">No products found</p>}
      <ul>
        {results.map((p) => <li key={p.id} className="px-3 py-2">{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
        "hooks.js": `import { useState, useEffect } from "react";
import { searchProducts } from "shopverse";

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// Debounces internally. "searched" is the query the results belong to.
export function useSearchProducts(query, delay = 0) {
  const debounced = useDebounce(query, delay);
  const [found, setFound] = useState({ query: "", results: [] });

  useEffect(() => {
    if (!debounced) return;
    let ignore = false;
    searchProducts(debounced).then((results) => {
      if (!ignore) setFound({ query: debounced, results });
    });
    return () => { ignore = true; };
  }, [debounced]);

  const done = Boolean(debounced) && found.query === debounced;
  return {
    results: done ? found.results : [],
    loading: Boolean(debounced) && !done,
    searched: debounced,
  };
}
`,
      },
      note: "Hooks can call other hooks. Hiding the debounce inside gives callers a one-line API, at the cost of flexibility. Note the empty <code>&lt;ul&gt;</code> is fine: an empty list has no list items.",
    },
  ],
};
