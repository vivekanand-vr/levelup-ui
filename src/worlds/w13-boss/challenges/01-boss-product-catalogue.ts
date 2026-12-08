import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 1
export const challenge: Challenge = {
  id: "w13-01",
  title: "BOSS: Product catalogue",
  difficulty: 4,
  prompt: `<p>Build the ShopVerse catalogue page from three files. Use <code>fetchProducts({ category, search, sort, page, pageSize: 6 })</code> from <code>shopverse</code>.</p>
<ul>
<li><b>Products:</b> a <code>&lt;ul aria-label="Products"&gt;</code> with one <code>&lt;li&gt;</code> per product, showing at least its name and price.</li>
<li><b>Loading:</b> while a request is running, show <b>Loading products...</b></li>
<li><b>Category tabs:</b> a button <b>All</b> plus one button per name in <code>categories</code>. The active tab has <code>aria-pressed="true"</code>. Choosing a tab goes back to page 1.</li>
<li><b>Search:</b> an input labelled <b>Search products</b>, <b>debounced by 300 ms</b>: no request is sent for partial words while typing. A new search goes back to page 1.</li>
<li><b>Sort:</b> a <code>&lt;select&gt;</code> labelled <b>Sort by</b> with option values <code>""</code> (Featured), <code>price-asc</code>, <code>price-desc</code> and <code>rating</code>.</li>
<li><b>Pagination:</b> buttons <b>Previous</b> and <b>Next</b> and the text <b>Page X of Y</b>. Previous is disabled on page 1 and Next on the last page.</li>
<li><b>Empty:</b> <b>No products found.</b> &nbsp; <b>Error:</b> an element with <code>role="alert"</code> saying <b>Could not load products.</b></li>
</ul>`,
  hint: [
    "State in <code>App</code>: <code>category</code>, <code>query</code> (what's typed), <code>search</code> (the debounced value), <code>sort</code>, <code>page</code>, <code>data</code> and <code>status</code>.",
    "Debounce: an effect on <code>query</code> that starts a 300 ms <code>setTimeout</code> calling <code>setSearch(query)</code> and <code>setPage(1)</code>, and clears it in the cleanup.",
    "Fetch in an effect depending on <code>[category, search, sort, page]</code>, with an <code>ignore</code> flag. Total pages = <code>Math.max(1, Math.ceil(data.total / 6))</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import Filters from "./Filters";
import ProductGrid from "./ProductGrid";

export const PAGE_SIZE = 6;

export default function App() {
  // TODO: state for category, search text, sort, page, the fetched data and the status
  // TODO: debounce the search text, then fetch with fetchProducts from "shopverse"
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">ShopVerse catalogue</h1>
      <Filters />
      <p>Loading products...</p>
      <ProductGrid products={[]} />
      {/* TODO: pagination: Previous, "Page X of Y", Next */}
    </div>
  );
}
`,
    "Filters.jsx": `import { categories } from "shopverse";

export default function Filters(props) {
  // TODO: "All" + one tab per category (aria-pressed), the search input and the sort select
  return <div>Filters go here</div>;
}
`,
    "ProductGrid.jsx": `export default function ProductGrid({ products }) {
  // TODO: <ul aria-label="Products"> with one <li> per product
  return null;
}
`,
  },
  tests: `
const items = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem");
test("shows a loading message, then the first page of 6 products", async () => {
  render(<App />);
  expect(screen.getByText("Loading products...")).toBeInTheDocument();
  expect(await screen.findByText("Nova X1 Smartphone")).toBeInTheDocument();
  expect(items()).toHaveLength(6);
  expect(screen.getByText("Page 1 of 4")).toBeInTheDocument();
});
test("Next and Previous move between pages", async () => {
  render(<App />);
  await screen.findByText("Nova X1 Smartphone");
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(await screen.findByText("BassPro Headphones")).toBeInTheDocument();
  expect(screen.getByText("Page 2 of 4")).toBeInTheDocument();
  expect(screen.queryByText("Nova X1 Smartphone")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect(await screen.findByText("Nova X1 Smartphone")).toBeInTheDocument();
});
test("category tabs filter the products and reset to page 1", async () => {
  render(<App />);
  await screen.findByText("Nova X1 Smartphone");
  await user.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByText("Page 2 of 4");
  await user.click(screen.getByRole("button", { name: "Audio" }));
  await waitFor(() => expect(screen.getByText("Page 1 of 1")).toBeInTheDocument());
  await waitFor(() => expect(items()).toHaveLength(4));
  expect(screen.getByRole("button", { name: "Audio" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
});
test("sorting by price, low to high", async () => {
  render(<App />);
  await screen.findByText("Nova X1 Smartphone");
  await user.selectOptions(screen.getByLabelText("Sort by"), "price-asc");
  await waitFor(() => expect(items()[0]).toHaveTextContent("SQL for Beginners"));
});
test("search is debounced: no requests for partial words", async () => {
  render(<App />);
  await screen.findByText("Nova X1 Smartphone");
  await user.type(screen.getByLabelText("Search products"), "nova");
  await waitFor(() => expect(items()).toHaveLength(2));
  expect(screen.getByText("Nova X1 Pro")).toBeInTheDocument();
  const searches = api.calls("fetchProducts").map((c) => (c.args && c.args.search) || "");
  expect(searches.filter((s) => s && s !== "nova")).toEqual([]);
});
test("shows a message when nothing matches", async () => {
  render(<App />);
  await screen.findByText("Nova X1 Smartphone");
  await user.type(screen.getByLabelText("Search products"), "zzz");
  expect(await screen.findByText("No products found.")).toBeInTheDocument();
});
test("shows an error when the request fails", async () => {
  api.failNext("Server down");
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load products.");
});`,
  solutions: [
    {
      label: "state in App, effects for debounce and fetch",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";
import Filters from "./Filters";
import ProductGrid from "./ProductGrid";

export const PAGE_SIZE = 6;

export default function App() {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");

  // Debounce: only search 300 ms after the user stops typing.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(query);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let ignore = false;
    setStatus("loading");
    fetchProducts({ category, search, sort, page, pageSize: PAGE_SIZE })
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
      ignore = true;
    };
  }, [category, search, sort, page]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-2xl font-bold text-slate-900">ShopVerse catalogue</h1>
      <Filters
        category={category}
        onCategoryChange={(c) => {
          setCategory(c);
          setPage(1);
        }}
        query={query}
        onQueryChange={setQuery}
        sort={sort}
        onSortChange={(s) => {
          setSort(s);
          setPage(1);
        }}
      />
      {status === "loading" && <p className="text-slate-500">Loading products...</p>}
      {status === "error" && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-red-700">
          Could not load products.
        </p>
      )}
      {status === "done" && data.items.length === 0 && <p className="text-slate-500">No products found.</p>}
      {status === "done" && data.items.length > 0 && <ProductGrid products={data.items} />}
      <nav aria-label="Pagination" className="flex items-center justify-between">
        <button
          onClick={() => setPage((p) => p - 1)}
          disabled={page <= 1}
          className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40"
        >
          Previous
        </button>
        <span className="text-sm text-slate-600">
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={page >= totalPages}
          className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40"
        >
          Next
        </button>
      </nav>
    </div>
  );
}
`,
        "Filters.jsx": `import { categories } from "shopverse";

export default function Filters({ category, onCategoryChange, query, onQueryChange, sort, onSortChange }) {
  const tabs = [["", "All"], ...categories.map((c) => [c, c])];
  return (
    <div className="space-y-3">
      <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
        {tabs.map(([value, label]) => (
          <button
            key={label}
            aria-pressed={category === value}
            onClick={() => onCategoryChange(value)}
            className={
              "rounded-full px-3 py-1 text-sm font-medium " +
              (category === value ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")
            }
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="search" className="block text-sm font-medium">Search products</label>
          <input
            id="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5"
          />
        </div>
        <div>
          <label htmlFor="sort" className="block text-sm font-medium">Sort by</label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5"
          >
            <option value="">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </div>
      </div>
    </div>
  );
}
`,
        "ProductGrid.jsx": `import { formatPrice } from "shopverse";

export default function ProductGrid({ products }) {
  return (
    <ul aria-label="Products" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <li key={p.id} className="rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="font-semibold text-slate-900">{p.name}</h3>
          <p className="text-sm text-slate-500">{p.category}</p>
          <p className="mt-2 text-lg font-bold">{formatPrice(p.price)}</p>
        </li>
      ))}
    </ul>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";
import Filters from "./Filters";
import ProductGrid, { type Product } from "./ProductGrid";

export const PAGE_SIZE = 6;

type Page = { items: Product[]; total: number; page: number; pageSize: number };
type Status = "loading" | "done" | "error";

export default function App() {
  const [category, setCategory] = useState<string>("");
  const [query, setQuery] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [sort, setSort] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [data, setData] = useState<Page | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(query);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let ignore = false;
    setStatus("loading");
    fetchProducts({ category, search, sort, page, pageSize: PAGE_SIZE })
      .then((res: Page) => {
        if (!ignore) {
          setData(res);
          setStatus("done");
        }
      })
      .catch(() => {
        if (!ignore) setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [category, search, sort, page]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-2xl font-bold text-slate-900">ShopVerse catalogue</h1>
      <Filters
        category={category}
        onCategoryChange={(c: string) => {
          setCategory(c);
          setPage(1);
        }}
        query={query}
        onQueryChange={setQuery}
        sort={sort}
        onSortChange={(s: string) => {
          setSort(s);
          setPage(1);
        }}
      />
      {status === "loading" && <p className="text-slate-500">Loading products...</p>}
      {status === "error" && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-red-700">
          Could not load products.
        </p>
      )}
      {status === "done" && data && data.items.length === 0 && <p className="text-slate-500">No products found.</p>}
      {status === "done" && data && data.items.length > 0 && <ProductGrid products={data.items} />}
      <nav aria-label="Pagination" className="flex items-center justify-between">
        <button onClick={() => setPage((p) => p - 1)} disabled={page <= 1} className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40">
          Previous
        </button>
        <span className="text-sm text-slate-600">
          Page {page} of {totalPages}
        </span>
        <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages} className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40">
          Next
        </button>
      </nav>
    </div>
  );
}
`,
        "Filters.tsx": `import { categories } from "shopverse";

type FiltersProps = {
  category: string;
  onCategoryChange: (category: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
  sort: string;
  onSortChange: (sort: string) => void;
};

export default function Filters({ category, onCategoryChange, query, onQueryChange, sort, onSortChange }: FiltersProps) {
  const tabs: [string, string][] = [["", "All"], ...categories.map((c: string): [string, string] => [c, c])];
  return (
    <div className="space-y-3">
      <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
        {tabs.map(([value, label]) => (
          <button
            key={label}
            aria-pressed={category === value}
            onClick={() => onCategoryChange(value)}
            className={"rounded-full px-3 py-1 text-sm font-medium " + (category === value ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700")}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="search" className="block text-sm font-medium">Search products</label>
          <input id="search" value={query} onChange={(e) => onQueryChange(e.target.value)} className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5" />
        </div>
        <div>
          <label htmlFor="sort" className="block text-sm font-medium">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => onSortChange(e.target.value)} className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5">
            <option value="">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </div>
      </div>
    </div>
  );
}
`,
        "ProductGrid.tsx": `import { formatPrice } from "shopverse";

export type Product = { id: number; name: string; category: string; price: number; rating: number };

export default function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul aria-label="Products" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <li key={p.id} className="rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="font-semibold text-slate-900">{p.name}</h3>
          <p className="text-sm text-slate-500">{p.category}</p>
          <p className="mt-2 text-lg font-bold">{formatPrice(p.price)}</p>
        </li>
      ))}
    </ul>
  );
}
`,
      },
      note: "Two effects with two jobs: one turns <code>query</code> into a debounced <code>search</code>, the other fetches whenever the request inputs change. The page count is derived, not stored.",
    },
    {
      label: "custom hooks: useDebouncedValue + useProducts",
      files: {
        "hooks.js": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";

export function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

// Fetching, loading and error state in one reusable hook.
export function useProducts(params) {
  const [state, setState] = useState({ status: "loading", data: null });
  const key = JSON.stringify(params);
  useEffect(() => {
    let ignore = false;
    setState((s) => ({ ...s, status: "loading" }));
    fetchProducts(JSON.parse(key))
      .then((data) => !ignore && setState({ status: "done", data }))
      .catch(() => !ignore && setState({ status: "error", data: null }));
    return () => {
      ignore = true;
    };
  }, [key]);
  return state;
}
`,
        "App.jsx": `import { useEffect, useState } from "react";
import Filters from "./Filters";
import ProductGrid from "./ProductGrid";
import { useDebouncedValue, useProducts } from "./hooks";

export const PAGE_SIZE = 6;

export default function App() {
  const [filters, setFilters] = useState({ category: "", sort: "", page: 1 });
  const [query, setQuery] = useState("");
  const search = useDebouncedValue(query, 300);

  // a new search starts from page 1
  useEffect(() => {
    setFilters((f) => (f.page === 1 ? f : { ...f, page: 1 }));
  }, [search]);

  const { status, data } = useProducts({ ...filters, search, pageSize: PAGE_SIZE });
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
  const update = (patch) => setFilters((f) => ({ ...f, ...patch }));

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">ShopVerse catalogue</h1>
      <Filters
        category={filters.category}
        onCategoryChange={(category) => update({ category, page: 1 })}
        query={query}
        onQueryChange={setQuery}
        sort={filters.sort}
        onSortChange={(sort) => update({ sort, page: 1 })}
      />
      {status === "loading" && <p>Loading products...</p>}
      {status === "error" && <p role="alert">Could not load products.</p>}
      {status === "done" && data.items.length === 0 && <p>No products found.</p>}
      {status === "done" && data.items.length > 0 && <ProductGrid products={data.items} />}
      <nav aria-label="Pagination" className="flex items-center justify-between">
        <button onClick={() => update({ page: filters.page - 1 })} disabled={filters.page <= 1}>Previous</button>
        <span>
          Page {filters.page} of {totalPages}
        </span>
        <button onClick={() => update({ page: filters.page + 1 })} disabled={filters.page >= totalPages}>Next</button>
      </nav>
    </div>
  );
}
`,
        "Filters.jsx": `import { categories } from "shopverse";

export default function Filters({ category, onCategoryChange, query, onQueryChange, sort, onSortChange }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button aria-pressed={category === ""} onClick={() => onCategoryChange("")}>All</button>
        {categories.map((c) => (
          <button key={c} aria-pressed={category === c} onClick={() => onCategoryChange(c)}>
            {c}
          </button>
        ))}
      </div>
      <label>
        Search products
        <input value={query} onChange={(e) => onQueryChange(e.target.value)} />
      </label>
      <label>
        Sort by
        <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
          <option value="">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </label>
    </div>
  );
}
`,
        "ProductGrid.jsx": `import { formatPrice } from "shopverse";

export default function ProductGrid({ products }) {
  return (
    <ul aria-label="Products">
      {products.map((p) => (
        <li key={p.id}>
          <span>{p.name}</span> <span>{formatPrice(p.price)}</span>
        </li>
      ))}
    </ul>
  );
}
`,
      },
      note: "Moving the request logic into <code>useProducts</code> makes <code>App</code> read like a description of the page. Serialising the params into a <code>key</code> lets the effect depend on one stable string instead of a new object every render. Labels that wrap their input are another valid way to name a field.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";
import Filters from "./Filters";
import ProductGrid from "./ProductGrid";

export default function App() {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  useEffect(() => {
    fetchProducts({ category, search: query, sort, page, pageSize: 6 }).then(setData).catch(() => {});
  }, [category, query, sort, page]);
  if (!data) return <p>Loading products...</p>;
  const totalPages = Math.max(1, Math.ceil(data.total / 6));
  return (
    <div>
      <Filters category={category} onCategoryChange={(c) => { setCategory(c); setPage(1); }} query={query} onQueryChange={(q) => { setQuery(q); setPage(1); }} sort={sort} onSortChange={setSort} />
      {data.items.length ? <ProductGrid products={data.items} /> : <p>No products found.</p>}
      <button onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
      <span>Page {page} of {totalPages}</span>
      <button onClick={() => setPage(page + 1)} disabled={page >= totalPages}>Next</button>
    </div>
  );
}
`,
        "Filters.jsx": `import { categories } from "shopverse";
export default function Filters({ category, onCategoryChange, query, onQueryChange, sort, onSortChange }) {
  return (
    <div>
      <button aria-pressed={category === ""} onClick={() => onCategoryChange("")}>All</button>
      {categories.map((c) => <button key={c} aria-pressed={category === c} onClick={() => onCategoryChange(c)}>{c}</button>)}
      <label>Search products<input value={query} onChange={(e) => onQueryChange(e.target.value)} /></label>
      <label>Sort by<select value={sort} onChange={(e) => onSortChange(e.target.value)}><option value="">Featured</option><option value="price-asc">Low</option><option value="price-desc">High</option><option value="rating">Rating</option></select></label>
    </div>
  );
}
`,
        "ProductGrid.jsx": `export default function ProductGrid({ products }) {
  return <ul aria-label="Products">{products.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;
}
`,
      },
    },
  ],
  explain:
    'The trap above is the most common version of this page: it searches on every keystroke (4 requests for "nova"), shows no error state, and has a race condition, because an old request can finish after a newer one and overwrite it.',
};
