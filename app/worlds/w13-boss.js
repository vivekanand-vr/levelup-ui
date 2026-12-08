RQ.world({
  id: 13,
  title: "Boss Projects",
  icon: "swords",
  tagline: "Multi-file mini projects that combine everything: data fetching, state, context, forms, effects and accessibility.",
  keywords: ["planning", "component tree", "data flow", "useReducer", "context", "portals", "debounce", "pagination", "optimistic UI"],
  lesson: `
<p>You know the pieces. Now ShopVerse needs whole features: a catalogue, a cart, an orders table, a checkout. Each boss is a small project spread over several files,
and the tests check it the way a user would. This lesson is about <b>how to approach</b> a feature, not new APIs.</p>

<h2>1. Plan before you code</h2>
<p>Spend five minutes on paper first. It saves an hour of rewiring later.</p>
<ol>
<li><b>Draw the component tree.</b> Box every part of the screen and name it: <code>App</code> → <code>Filters</code>, <code>ProductGrid</code> → <code>ProductCard</code>, <code>Pagination</code>.</li>
<li><b>List the state.</b> Only what can't be calculated from something else: the selected category, the search text, the page, the fetched data. The number of pages is <i>derived</i>: <code>Math.ceil(total / pageSize)</code>, so it isn't state.</li>
<li><b>Put each piece of state in the closest common parent</b> of the components that need it. Filters and the grid both need the category, so it lives in <code>App</code>.</li>
<li><b>Decide how data flows.</b> Data goes <i>down</i> as props; changes go <i>up</i> as callbacks (<code>onCategoryChange</code>). If many distant components need the same data (the cart, the signed-in user), use context.</li>
<li><b>List the effects.</b> Anything that talks to the outside world: fetching, timers, <code>localStorage</code>, document listeners. Each one needs a cleanup.</li>
</ol>
<pre class="norun"></pre>
<div data-example="tree"></div>

<h2>2. Organise the files</h2>
<p>There's no single correct structure. A common one, by feature:</p>
<div data-example="folders"></div>
<ul>
<li>One component per file once it's more than a few lines, named like the component (<code>ProductCard.jsx</code>).</li>
<li>Shared state in its own module (<code>cart.jsx</code> with the provider, the hook and the reducer). Export the reducer too: a pure function is the easiest thing to test.</li>
<li>Reusable logic in custom hooks (<code>useDebouncedValue</code>, <code>useProducts</code>).</li>
</ul>

<h2>3. The data-fetching checklist</h2>
<p>Almost every boss fetches data. Every request needs four things handled: <b>loading</b>, <b>error</b>, <b>empty</b> and <b>stale responses</b> (an older, slower request finishing after a newer one).</p>
<div data-example="fetching"></div>
<div class="tip">The <code>ignore</code> flag is the simplest fix for race conditions: when the inputs change, the cleanup marks the old request as outdated, so its result is thrown away.</div>
<p>Search boxes should be <b>debounced</b>: wait until the user stops typing before fetching, instead of sending one request per key.</p>
<div data-example="debounce"></div>

<h2>4. Think like the tests</h2>
<p>The tests use Testing Library, which finds things the way people do: by <b>role</b> (<code>button</code>, <code>heading</code>, <code>dialog</code>), by <b>label</b> (<code>Search products</code>) and by <b>visible text</b>. So:</p>
<ul>
<li>Use the exact labels and texts the prompt lists. "Load more" and "Load More" are different to a test, and to a screen reader.</li>
<li>Buttons are <code>&lt;button&gt;</code>, not clickable <code>&lt;div&gt;</code>s. Inputs have <code>&lt;label&gt;</code>s. Lists are <code>&lt;ul&gt;</code>/<code>&lt;li&gt;</code>.</li>
<li>Async results are awaited with <code>findBy…</code> or <code>waitFor</code>, so your loading state is allowed, and expected.</li>
<li>If a test fails, read its message: it says what it looked for and what it found.</li>
</ul>

<h2>5. Accessibility checklist</h2>
<table>
<tr><th>Check</th><th>How</th></tr>
<tr><td>Every control has a name</td><td><code>&lt;label htmlFor&gt;</code>, visible button text, or <code>aria-label</code> for icon buttons</td></tr>
<tr><td>Status changes are announced</td><td><code>role="alert"</code> for errors, <code>role="status"</code> for confirmations</td></tr>
<tr><td>Toggles expose their state</td><td><code>aria-pressed</code> on toggle buttons, <code>aria-sort</code> on sorted table headers</td></tr>
<tr><td>Dialogs behave like dialogs</td><td><code>role="dialog"</code>, <code>aria-modal</code>, a labelled title, focus moves in, <kbd>Escape</kbd> closes, focus returns</td></tr>
<tr><td>Disabled while busy</td><td>Disable submit buttons during a request so it can't be sent twice</td></tr>
</table>

<h2>6. Performance checklist</h2>
<ul>
<li>Don't store what you can derive: totals, counts and filtered lists are calculated during render.</li>
<li>Reach for <code>useMemo</code> only for genuinely expensive work, such as sorting or filtering large lists.</li>
<li>Keep state as low in the tree as possible, so fewer components re-render when it changes.</li>
<li>Debounce search, and never fire the same request twice (disable the button, or guard with a ref).</li>
<li>Give list items stable <code>key</code>s: the item's <code>id</code>, never the array index for lists that change.</li>
</ul>

<div class="ts-note"><p>In TypeScript, type the shapes once and reuse them: <code>type Product</code>, <code>type CartItem</code>, a union for reducer actions
(<code>{ type: "add"; product: Product } | { type: "remove"; id: number }</code>) and the context value. Then <code>createContext&lt;CartValue | null&gt;(null)</code>
and a custom hook that throws when the context is missing give every component a fully typed, non-null value.</p></div>

<h2>7. Next steps: beyond the playground</h2>
<p>These bosses use plain React on purpose. In real projects you'll usually add a few well-known tools. None of them are available in this playground, but everything you practise here carries over.</p>
<table>
<tr><th>Need</th><th>Common choice</th><th>What it replaces from these worlds</th></tr>
<tr><td>Project setup</td><td><b>Vite</b> (<code>npm create vite@latest</code>) or <b>Next.js</b> (<code>npx create-next-app</code>)</td><td>This playground's in-browser compiler</td></tr>
<tr><td>Pages and URLs</td><td><b>React Router</b> or the Next.js app router</td><td>Showing views with state and conditions</td></tr>
<tr><td>Server data</td><td><b>TanStack Query</b></td><td>Hand-written loading/error/race-condition effects</td></tr>
<tr><td>Global client state</td><td><b>Zustand</b> or Redux Toolkit</td><td>Context + <code>useReducer</code> stores</td></tr>
<tr><td>Forms</td><td><b>React Hook Form</b> + <b>Zod</b> for validation</td><td>Controlled inputs and manual validation</td></tr>
<tr><td>Tests</td><td><b>Vitest</b> + <b>Testing Library</b></td><td>The tests that grade these challenges (same library!)</td></tr>
<tr><td>Styling</td><td><b>Tailwind CSS</b> (as here), plus a component kit such as shadcn/ui</td><td>Hand-built buttons and dialogs</td></tr>
</table>
<div class="tip">Learn these after you're comfortable with the plain-React versions. Each library is much easier to use when you know the problem it solves.</div>
`,
  examples: {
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
  },
  challenges: [
    // ------------------------------------------------------------------ 1
    {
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
      explain: "The trap above is the most common version of this page: it searches on every keystroke (4 requests for \"nova\"), shows no error state, and has a race condition, because an old request can finish after a newer one and overwrite it.",
    },

    // ------------------------------------------------------------------ 2
    {
      id: "w13-02",
      title: "BOSS: Persistent shopping cart",
      difficulty: 4,
      prompt: `<p>Build the cart with <b>context + a reducer</b>, saved in <code>localStorage</code>, and a checkout that calls <code>placeOrder</code>.</p>
<p><b>cart.jsx</b> must export:</p>
<ul>
<li><code>cartReducer(state, action)</code>: a <b>pure</b> function (never mutate <code>state</code>). The state is an array of items shaped exactly <code>{ id, name, price, qty }</code>. Actions: <code>{ type: "add", product }</code> (adds with qty 1, or adds 1 if already there), <code>{ type: "increment", id }</code>, <code>{ type: "decrement", id }</code> (an item that reaches 0 is removed), <code>{ type: "remove", id }</code>, <code>{ type: "clear" }</code>.</li>
<li><code>CartProvider</code> and <code>useCart()</code>. The items are saved under the key <b>shopverse-cart</b> as JSON and loaded again on start.</li>
</ul>
<p><b>The page</b> (App.jsx and Cart.jsx):</p>
<ul>
<li>A badge <code>&lt;span aria-label="Cart items"&gt;</code> with the total quantity.</li>
<li>The first 4 products from <code>products</code>, each with a button labelled <b>Add {name} to cart</b> (use <code>aria-label</code>).</li>
<li>A <code>&lt;section aria-label="Cart"&gt;</code> listing each item with buttons labelled <b>Increase {name}</b>, <b>Decrease {name}</b> and <b>Remove {name}</b>, and the text <b>Total: $X</b> using <code>formatPrice</code>. When empty: <b>Your cart is empty.</b></li>
<li>A <b>Checkout</b> button that calls <code>placeOrder(items.map(i =&gt; ({ id: i.id, qty: i.qty })))</code>. While it runs, the button is disabled and reads <b>Placing order...</b>. On success show <b>Order #ID confirmed</b> and empty the cart. On failure show the error message in a <code>role="alert"</code> element and keep the cart.</li>
</ul>`,
      hint: [
        "The reducer is a <code>switch</code> on <code>action.type</code> that always returns a new array: <code>map</code>, <code>filter</code> and spread, never <code>push</code> or <code>item.qty++</code>.",
        "Load once with lazy initialisation: <code>useReducer(cartReducer, undefined, () =&gt; JSON.parse(localStorage.getItem(KEY)) || [])</code>, and save in an effect that depends on the items.",
        "Checkout is an async function in Cart.jsx with its own <code>status</code> state: <code>pending</code>, <code>done</code> or <code>error</code>.",
      ],
      files: {
        "App.jsx": `import { products } from "shopverse";
import { CartProvider, useCart } from "./cart";
import Cart from "./Cart";

function Header() {
  // TODO: show the total quantity in <span aria-label="Cart items">
  return <header className="p-4 font-bold">ShopVerse</header>;
}

function ProductList() {
  // TODO: buttons labelled "Add {name} to cart"
  return (
    <ul aria-label="Products">
      {products.slice(0, 4).map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-4 md:grid-cols-2">
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
`,
        "cart.jsx": `import { createContext, useContext } from "react";

export const STORAGE_KEY = "shopverse-cart";

export function cartReducer(state, action) {
  // TODO: add, increment, decrement, remove, clear
  return state;
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // TODO: useReducer + load from / save to localStorage
  return <CartContext value={{ items: [], dispatch: () => {} }}>{children}</CartContext>;
}

export function useCart() {
  return useContext(CartContext);
}
`,
        "Cart.jsx": `import { useCart } from "./cart";

export default function Cart() {
  const { items } = useCart();
  // TODO: lines with Increase/Decrease/Remove, the total, and Checkout
  return (
    <section aria-label="Cart">
      <h2 className="font-semibold">Your cart</h2>
      <p>Your cart is empty.</p>
    </section>
  );
}
`,
      },
      tests: `
import { cartReducer } from "./cart";
const nova = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const addBtn = (name) => screen.getByRole("button", { name: "Add " + name + " to cart" });
const cart = () => screen.getByRole("region", { name: "Cart" });
test("cartReducer: add, increment, decrement, remove, clear", () => {
  let s = cartReducer([], { type: "add", product: { ...nova, brand: "Nova", stock: 5 } });
  expect(s).toEqual([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 }]);
  s = cartReducer(s, { type: "add", product: nova });
  expect(s[0].qty).toBe(2);
  s = cartReducer(s, { type: "increment", id: 1 });
  expect(s[0].qty).toBe(3);
  s = cartReducer(s, { type: "decrement", id: 1 });
  expect(s[0].qty).toBe(2);
  expect(cartReducer([{ ...nova, qty: 1 }], { type: "decrement", id: 1 })).toEqual([]);
  expect(cartReducer([{ ...nova, qty: 3 }], { type: "remove", id: 1 })).toEqual([]);
  expect(cartReducer([{ ...nova, qty: 3 }], { type: "clear" })).toEqual([]);
});
test("cartReducer never mutates the previous state", () => {
  const before = [{ ...nova, qty: 1 }];
  const snapshot = JSON.stringify(before);
  cartReducer(before, { type: "add", product: nova });
  cartReducer(before, { type: "increment", id: 1 });
  cartReducer(before, { type: "decrement", id: 1 });
  expect(JSON.stringify(before)).toBe(snapshot);
});
test("adding products updates the badge and the total", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(addBtn("Nova X1 Smartphone"));
  await user.click(addBtn("Nova X1 Smartphone"));
  await user.click(addBtn("Nova X1 Pro"));
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("3");
  expect(within(cart()).getByText("Total: $2,397.00")).toBeInTheDocument();
});
test("increase, decrease and remove work; the cart can become empty", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(addBtn("Pixelite 8"));
  await user.click(screen.getByRole("button", { name: "Increase Pixelite 8" }));
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("2");
  await user.click(screen.getByRole("button", { name: "Decrease Pixelite 8" }));
  await user.click(screen.getByRole("button", { name: "Decrease Pixelite 8" }));
  expect(within(cart()).getByText("Your cart is empty.")).toBeInTheDocument();
  await user.click(addBtn("AeroBook 14"));
  await user.click(screen.getByRole("button", { name: "Remove AeroBook 14" }));
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("0");
});
test("the cart is saved to localStorage and restored", async () => {
  localStorage.clear();
  const first = render(<App />);
  await user.click(addBtn("Nova X1 Smartphone"));
  first.unmount();
  const saved = JSON.parse(localStorage.getItem("shopverse-cart"));
  expect(saved).toEqual([{ id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 }]);
  render(<App />);
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("1");
});
test("checkout places the order, shows the order number and empties the cart", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(addBtn("Nova X1 Smartphone"));
  api.setDelay(200);
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  expect(screen.getByRole("button", { name: "Placing order..." })).toBeDisabled();
  expect(await screen.findByText(/Order #\\d+ confirmed/)).toBeInTheDocument();
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 1 }]);
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("0");
});
test("a failed checkout shows the error and keeps the cart", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(addBtn("Nova X1 Smartphone"));
  api.failNext("Payment service unavailable");
  await user.click(screen.getByRole("button", { name: "Checkout" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment service unavailable");
  expect(screen.getByLabelText("Cart items")).toHaveTextContent("1");
  expect(screen.getByRole("button", { name: "Checkout" })).toBeEnabled();
});`,
      solutions: [
        {
          label: "reducer + context + effect",
          files: {
            "cart.jsx": `import { createContext, useContext, useEffect, useReducer } from "react";

export const STORAGE_KEY = "shopverse-cart";

export function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const { id, name, price } = action.product;
      if (state.some((i) => i.id === id)) {
        return state.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...state, { id, name, price, qty: 1 }];
    }
    case "increment":
      return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decrement":
      return state
        .map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
    case "remove":
      return state.filter((i) => i.id !== action.id);
    case "clear":
      return [];
    default:
      throw new Error("Unknown cart action: " + action.type);
  }
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);

  return <CartContext value={{ items, dispatch, count, total }}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
`,
            "App.jsx": `import { products, formatPrice } from "shopverse";
import { CartProvider, useCart } from "./cart";
import Cart from "./Cart";

function Header() {
  const { count } = useCart();
  return (
    <header className="flex items-center justify-between border-b px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <span className="text-sm text-slate-600">
        Cart{" "}
        <span aria-label="Cart items" className="ml-1 rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
          {count}
        </span>
      </span>
    </header>
  );
}

function ProductList() {
  const { dispatch } = useCart();
  return (
    <ul aria-label="Products" className="space-y-3">
      {products.slice(0, 4).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="font-medium">{p.name}</p>
            <p className="text-sm text-slate-500">{formatPrice(p.price)}</p>
          </div>
          <button
            aria-label={"Add " + p.name + " to cart"}
            onClick={() => dispatch({ type: "add", product: p })}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Add
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-6 md:grid-cols-2">
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
`,
            "Cart.jsx": `import { useState } from "react";
import { formatPrice, placeOrder } from "shopverse";
import { useCart } from "./cart";

export default function Cart() {
  const { items, dispatch, total } = useCart();
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function checkout() {
    setStatus("pending");
    setMessage("");
    try {
      const res = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      dispatch({ type: "clear" });
      setStatus("done");
      setMessage("Order #" + res.orderId + " confirmed");
    } catch (err) {
      setStatus("error");
      setMessage(err.message);
    }
  }

  return (
    <section aria-label="Cart" className="space-y-4 rounded-xl border p-5">
      <h2 className="text-lg font-semibold">Your cart</h2>
      {status === "done" && <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-green-700">{message}</p>}
      {status === "error" && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-700">{message}</p>}
      {items.length === 0 ? (
        <p className="text-slate-500">Your cart is empty.</p>
      ) : (
        <>
          <ul className="divide-y">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-2 py-2">
                <span className="flex-1">{i.name}</span>
                <button aria-label={"Decrease " + i.name} onClick={() => dispatch({ type: "decrement", id: i.id })} className="h-7 w-7 rounded border">-</button>
                <span className="w-6 text-center">{i.qty}</span>
                <button aria-label={"Increase " + i.name} onClick={() => dispatch({ type: "increment", id: i.id })} className="h-7 w-7 rounded border">+</button>
                <button aria-label={"Remove " + i.name} onClick={() => dispatch({ type: "remove", id: i.id })} className="text-sm text-red-600">Remove</button>
              </li>
            ))}
          </ul>
          <p className="font-semibold">Total: {formatPrice(total)}</p>
          <button
            onClick={checkout}
            disabled={status === "pending"}
            className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50"
          >
            {status === "pending" ? "Placing order..." : "Checkout"}
          </button>
        </>
      )}
    </section>
  );
}
`,
          },
          ts: {
            "cart.tsx": `import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from "react";

export const STORAGE_KEY = "shopverse-cart";

export type CartItem = { id: number; name: string; price: number; qty: number };
type ProductLike = { id: number; name: string; price: number };
export type CartAction =
  | { type: "add"; product: ProductLike }
  | { type: "increment"; id: number }
  | { type: "decrement"; id: number }
  | { type: "remove"; id: number }
  | { type: "clear" };

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "add": {
      const { id, name, price } = action.product;
      if (state.some((i) => i.id === id)) return state.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      return [...state, { id, name, price, qty: 1 }];
    }
    case "increment":
      return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decrement":
      return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0);
    case "remove":
      return state.filter((i) => i.id !== action.id);
    case "clear":
      return [];
  }
}

function loadCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || [];
  } catch {
    return [];
  }
}

type CartValue = { items: CartItem[]; dispatch: Dispatch<CartAction>; count: number; total: number };
const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);
  return <CartContext value={{ items, dispatch, count, total }}>{children}</CartContext>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
`,
            "App.tsx": `import { products, formatPrice } from "shopverse";
import { CartProvider, useCart } from "./cart";
import Cart from "./Cart";

type Product = { id: number; name: string; price: number };

function Header() {
  const { count } = useCart();
  return (
    <header className="flex items-center justify-between border-b px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <span aria-label="Cart items" className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
        {count}
      </span>
    </header>
  );
}

function ProductList() {
  const { dispatch } = useCart();
  return (
    <ul aria-label="Products" className="space-y-3">
      {(products as Product[]).slice(0, 4).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="font-medium">{p.name}</p>
            <p className="text-sm text-slate-500">{formatPrice(p.price)}</p>
          </div>
          <button
            aria-label={"Add " + p.name + " to cart"}
            onClick={() => dispatch({ type: "add", product: p })}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Add
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-6 md:grid-cols-2">
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
`,
            "Cart.tsx": `import { useState } from "react";
import { formatPrice, placeOrder } from "shopverse";
import { useCart } from "./cart";

type Status = "idle" | "pending" | "done" | "error";

export default function Cart() {
  const { items, dispatch, total } = useCart();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");

  async function checkout() {
    setStatus("pending");
    setMessage("");
    try {
      const res: { orderId: number; total: number } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      dispatch({ type: "clear" });
      setStatus("done");
      setMessage("Order #" + res.orderId + " confirmed");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Checkout failed");
    }
  }

  return (
    <section aria-label="Cart" className="space-y-4 rounded-xl border p-5">
      <h2 className="text-lg font-semibold">Your cart</h2>
      {status === "done" && <p role="status">{message}</p>}
      {status === "error" && <p role="alert" className="text-red-700">{message}</p>}
      {items.length === 0 ? (
        <p className="text-slate-500">Your cart is empty.</p>
      ) : (
        <>
          <ul className="divide-y">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-2 py-2">
                <span className="flex-1">{i.name}</span>
                <button aria-label={"Decrease " + i.name} onClick={() => dispatch({ type: "decrement", id: i.id })}>-</button>
                <span>{i.qty}</span>
                <button aria-label={"Increase " + i.name} onClick={() => dispatch({ type: "increment", id: i.id })}>+</button>
                <button aria-label={"Remove " + i.name} onClick={() => dispatch({ type: "remove", id: i.id })}>Remove</button>
              </li>
            ))}
          </ul>
          <p className="font-semibold">Total: {formatPrice(total)}</p>
          <button onClick={checkout} disabled={status === "pending"} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
            {status === "pending" ? "Placing order..." : "Checkout"}
          </button>
        </>
      )}
    </section>
  );
}
`,
          },
          note: "Count and total are <b>derived</b> from the items during render instead of being stored. The reducer only knows about items, so it stays a tiny pure function that's easy to test. The discriminated union in the TypeScript version means a typo like <code>{ type: \"ad\" }</code> is caught by the type checker.",
        },
        {
          label: "the provider exposes named actions",
          files: {
            "cart.jsx": `import { createContext, useContext, useEffect, useMemo, useReducer } from "react";

export const STORAGE_KEY = "shopverse-cart";

export function cartReducer(state, action) {
  const bump = (by) => state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + by } : i)).filter((i) => i.qty > 0);
  switch (action.type) {
    case "add": {
      const existing = state.find((i) => i.id === action.product.id);
      if (existing) return state.map((i) => (i === existing ? { ...i, qty: i.qty + 1 } : i));
      return [...state, { id: action.product.id, name: action.product.name, price: action.product.price, qty: 1 }];
    }
    case "increment":
      return bump(1);
    case "decrement":
      return bump(-1);
    case "remove":
      return state.filter((i) => i.id !== action.id);
    case "clear":
      return [];
    default:
      return state;
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [], () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  });
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(items)), [items]);

  // Components call cart.add(product) instead of building action objects.
  const actions = useMemo(
    () => ({
      add: (product) => dispatch({ type: "add", product }),
      increment: (id) => dispatch({ type: "increment", id }),
      decrement: (id) => dispatch({ type: "decrement", id }),
      remove: (id) => dispatch({ type: "remove", id }),
      clear: () => dispatch({ type: "clear" }),
    }),
    []
  );
  const value = {
    items,
    ...actions,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.reduce((s, i) => s + i.qty * i.price, 0),
  };
  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
`,
            "App.jsx": `import { products, formatPrice } from "shopverse";
import { CartProvider, useCart } from "./cart";
import Cart from "./Cart";

function Header() {
  const { count } = useCart();
  return (
    <header className="flex justify-between p-4">
      <b>ShopVerse</b>
      <span aria-label="Cart items">{count}</span>
    </header>
  );
}

function ProductList() {
  const cart = useCart();
  return (
    <ul aria-label="Products">
      {products.slice(0, 4).map((p) => (
        <li key={p.id}>
          {p.name} {formatPrice(p.price)}
          <button aria-label={"Add " + p.name + " to cart"} onClick={() => cart.add(p)}>Add</button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="grid gap-6 p-4 md:grid-cols-2">
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
`,
            "Cart.jsx": `import { useState } from "react";
import { formatPrice, placeOrder } from "shopverse";
import { useCart } from "./cart";

export default function Cart() {
  const cart = useCart();
  const [state, setState] = useState({ status: "idle", message: "" });

  async function checkout() {
    setState({ status: "pending", message: "" });
    try {
      const { orderId } = await placeOrder(cart.items.map(({ id, qty }) => ({ id, qty })));
      cart.clear();
      setState({ status: "done", message: "Order #" + orderId + " confirmed" });
    } catch (err) {
      setState({ status: "error", message: err.message });
    }
  }

  return (
    <section aria-label="Cart">
      <h2>Your cart</h2>
      {state.status === "done" && <p role="status">{state.message}</p>}
      {state.status === "error" && <p role="alert">{state.message}</p>}
      {cart.items.length === 0 && <p>Your cart is empty.</p>}
      {cart.items.length > 0 && (
        <>
          <ul>
            {cart.items.map((i) => (
              <li key={i.id}>
                {i.name} x {i.qty}
                <button aria-label={"Increase " + i.name} onClick={() => cart.increment(i.id)}>+</button>
                <button aria-label={"Decrease " + i.name} onClick={() => cart.decrement(i.id)}>-</button>
                <button aria-label={"Remove " + i.name} onClick={() => cart.remove(i.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <p>Total: {formatPrice(cart.total)}</p>
          <button onClick={checkout} disabled={state.status === "pending"}>
            {state.status === "pending" ? "Placing order..." : "Checkout"}
          </button>
        </>
      )}
    </section>
  );
}
`,
          },
          note: "Same reducer underneath, but the context exposes an API (<code>cart.add</code>, <code>cart.remove</code>) instead of <code>dispatch</code>. Components no longer need to know action shapes, which makes refactoring the state easier later.",
        },
      ],
      traps: [
        {
          files: {
            "cart.jsx": `import { createContext, useContext, useReducer } from "react";
export const STORAGE_KEY = "shopverse-cart";
export function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const found = state.find((i) => i.id === action.product.id);
      if (found) { found.qty += 1; return [...state]; }
      return [...state, { id: action.product.id, name: action.product.name, price: action.product.price, qty: 1 }];
    }
    case "increment": return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case "decrement": return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0);
    case "remove": return state.filter((i) => i.id !== action.id);
    case "clear": return [];
    default: return state;
  }
}
const CartContext = createContext(null);
export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);
  return <CartContext value={{ items, dispatch, count, total }}>{children}</CartContext>;
}
export function useCart() { return useContext(CartContext); }
`,
          },
        },
      ],
    },

    // ------------------------------------------------------------------ 3
    {
      id: "w13-03",
      title: "Sortable orders table",
      difficulty: 3,
      prompt: `<p>Finance wants a table of all <code>orders</code> (from <code>shopverse</code>), with the customer's name looked up in <code>customers</code>.</p>
<ul>
<li>Columns, in this order: <b>Order</b> (shown as <b>#1001</b>), <b>Customer</b> (name), <b>Date</b>, <b>Status</b>, <b>Total</b> (with <code>formatPrice</code>).</li>
<li>Each column header (<code>&lt;th&gt;</code>) contains a <code>&lt;button&gt;</code> with the column's name. Clicking it sorts by that column <b>ascending</b>; clicking the same one again sorts <b>descending</b>. Numbers sort as numbers (Total: $89 before $149 before $1,199).</li>
<li>The sorted column's <code>&lt;th&gt;</code> has <code>aria-sort="ascending"</code> or <code>"descending"</code>; the others have <code>aria-sort="none"</code>. By default the table is sorted by Order, ascending.</li>
<li>A <code>&lt;select&gt;</code> labelled <b>Status</b> filters the rows: option value <code>all</code> plus each status (<code>delivered</code>, <code>shipped</code>, <code>processing</code>, <code>cancelled</code>, <code>returned</code>).</li>
<li>Above the table, the text <b>Showing X of 6 orders</b>.</li>
</ul>`,
      hint: [
        "Keep one state object for sorting: <code>{ key: \"id\", dir: \"asc\" }</code>, plus the status filter.",
        "Filter first, then sort a <b>copy</b> (<code>[...list].sort(...)</code>). Compare numbers with <code>a - b</code> and text with <code>localeCompare</code>; flip the sign for descending.",
      ],
      files: {
        "App.jsx": `import OrdersTable from "./OrdersTable";

export default function App() {
  return (
    <main className="p-6">
      <h1 className="mb-4 text-2xl font-bold">Orders</h1>
      <OrdersTable />
    </main>
  );
}
`,
        "OrdersTable.jsx": `import { orders, customers, formatPrice } from "shopverse";

export default function OrdersTable() {
  // TODO: status filter, "Showing X of 6 orders", sortable headers with aria-sort
  return (
    <table>
      <thead>
        <tr>
          <th>Order</th>
          <th>Customer</th>
          <th>Date</th>
          <th>Status</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td>#{o.id}</td>
            <td>{o.customerId}</td>
            <td>{o.date}</td>
            <td>{o.status}</td>
            <td>{o.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
`,
      },
      tests: `
const bodyRows = () => screen.getAllByRole("row").slice(1);
const cell = (row, i) => within(row).getAllByRole("cell")[i].textContent;
const ids = () => bodyRows().map((r) => cell(r, 0));
test("lists all 6 orders, sorted by order number", () => {
  render(<App />);
  expect(ids()).toEqual(["#1001", "#1002", "#1003", "#1004", "#1005", "#1006"]);
  expect(screen.getByText("Showing 6 of 6 orders")).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Order" })).toHaveAttribute("aria-sort", "ascending");
});
test("shows customer names and formatted totals", () => {
  render(<App />);
  expect(cell(bodyRows()[0], 1)).toBe("Aarav Sharma");
  expect(cell(bodyRows()[0], 4)).toBe("$798.00");
  expect(cell(bodyRows()[2], 4)).toBe("$1,199.00");
});
test("clicking Total sorts ascending, then descending, numerically", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Total" }));
  expect(ids()).toEqual(["#1004", "#1002", "#1006", "#1005", "#1001", "#1003"]);
  expect(screen.getByRole("columnheader", { name: "Total" })).toHaveAttribute("aria-sort", "ascending");
  expect(screen.getByRole("columnheader", { name: "Order" })).toHaveAttribute("aria-sort", "none");
  await user.click(screen.getByRole("button", { name: "Total" }));
  expect(ids()[0]).toBe("#1003");
  expect(screen.getByRole("columnheader", { name: "Total" })).toHaveAttribute("aria-sort", "descending");
});
test("sorting by customer name", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Customer" }));
  expect(cell(bodyRows()[0], 1)).toBe("Aarav Sharma");
  await user.click(screen.getByRole("button", { name: "Customer" }));
  expect(cell(bodyRows()[0], 1)).toBe("Priya Reddy");
});
test("the status filter works together with sorting", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Status"), "delivered");
  expect(ids()).toEqual(["#1001", "#1005"]);
  expect(screen.getByText("Showing 2 of 6 orders")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Total" }));
  expect(ids()).toEqual(["#1005", "#1001"]);
  await user.selectOptions(screen.getByLabelText("Status"), "all");
  expect(bodyRows()).toHaveLength(6);
});`,
      solutions: [
        {
          label: "sort state object + useMemo",
          files: {
            "OrdersTable.jsx": `import { useMemo, useState } from "react";
import { orders, customers, formatPrice } from "shopverse";

const STATUSES = ["delivered", "shipped", "processing", "cancelled", "returned"];
const COLUMNS = [
  { key: "id", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "total", label: "Total" },
];
// Join each order with its customer's name once, outside the component.
const rows = orders.map((o) => ({
  ...o,
  customer: customers.find((c) => c.id === o.customerId)?.name ?? "Unknown",
}));

export default function OrdersTable() {
  const [sort, setSort] = useState({ key: "id", dir: "asc" });
  const [status, setStatus] = useState("all");

  const visible = useMemo(() => {
    const list = status === "all" ? rows : rows.filter((r) => r.status === status);
    return [...list].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      const diff = typeof x === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.dir === "asc" ? diff : -diff;
    });
  }, [sort, status]);

  function toggleSort(key) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label htmlFor="status" className="text-sm font-medium">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border px-2 py-1 text-sm">
            <option value="all">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <p className="text-sm text-slate-500">
          Showing {visible.length} of {rows.length} orders
        </p>
      </div>
      <table className="w-full overflow-hidden rounded-xl border text-left text-sm">
        <thead className="bg-slate-50">
          <tr>
            {COLUMNS.map((c) => (
              <th
                key={c.key}
                aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                className="px-3 py-2"
              >
                <button onClick={() => toggleSort(c.key)} className="font-semibold hover:text-blue-600">
                  {c.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {visible.map((o) => (
            <tr key={o.id}>
              <td className="px-3 py-2">#{o.id}</td>
              <td className="px-3 py-2">{o.customer}</td>
              <td className="px-3 py-2">{o.date}</td>
              <td className="px-3 py-2 capitalize">{o.status}</td>
              <td className="px-3 py-2 font-medium">{formatPrice(o.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
`,
          },
          ts: {
            "OrdersTable.tsx": `import { useMemo, useState } from "react";
import { orders, customers, formatPrice } from "shopverse";

type Row = { id: number; customerId: number; customer: string; date: string; status: string; total: number };
type SortKey = "id" | "customer" | "date" | "status" | "total";
type Sort = { key: SortKey; dir: "asc" | "desc" };

const STATUSES = ["delivered", "shipped", "processing", "cancelled", "returned"];
const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "id", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "total", label: "Total" },
];
const rows: Row[] = orders.map((o: Omit<Row, "customer">) => ({
  ...o,
  customer: customers.find((c: { id: number; name: string }) => c.id === o.customerId)?.name ?? "Unknown",
}));

export default function OrdersTable() {
  const [sort, setSort] = useState<Sort>({ key: "id", dir: "asc" });
  const [status, setStatus] = useState<string>("all");

  const visible = useMemo(() => {
    const list = status === "all" ? rows : rows.filter((r) => r.status === status);
    return [...list].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      const diff = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.dir === "asc" ? diff : -diff;
    });
  }, [sort, status]);

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  }

  return (
    <div className="space-y-3">
      <label htmlFor="status" className="text-sm font-medium">Status</label>{" "}
      <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border px-2 py-1 text-sm">
        <option value="all">All</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <p className="text-sm text-slate-500">
        Showing {visible.length} of {rows.length} orders
      </p>
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.key} aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
                <button onClick={() => toggleSort(c.key)}>{c.label}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td>
              <td>{o.customer}</td>
              <td>{o.date}</td>
              <td>{o.status}</td>
              <td>{formatPrice(o.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
`,
          },
          note: "The join with <code>customers</code> happens once at module level, because the data never changes. Sorting a copy matters: <code>rows.sort()</code> would reorder the shared array itself. <code>useMemo</code> keeps the sort from running on unrelated re-renders.",
        },
        {
          label: "column config with compare functions",
          files: {
            "OrdersTable.jsx": `import { useState } from "react";
import { orders, customers, formatPrice } from "shopverse";

const nameOf = (id) => customers.find((c) => c.id === id)?.name ?? "Unknown";
const byNumber = (get) => (a, b) => get(a) - get(b);
const byText = (get) => (a, b) => get(a).localeCompare(get(b));

// Each column knows how to display and how to compare itself.
const COLUMNS = [
  { label: "Order", render: (o) => "#" + o.id, compare: byNumber((o) => o.id) },
  { label: "Customer", render: (o) => nameOf(o.customerId), compare: byText((o) => nameOf(o.customerId)) },
  { label: "Date", render: (o) => o.date, compare: byText((o) => o.date) },
  { label: "Status", render: (o) => o.status, compare: byText((o) => o.status) },
  { label: "Total", render: (o) => formatPrice(o.total), compare: byNumber((o) => o.total) },
];

export default function OrdersTable() {
  const [sortBy, setSortBy] = useState("Order");
  const [descending, setDescending] = useState(false);
  const [status, setStatus] = useState("all");

  const column = COLUMNS.find((c) => c.label === sortBy);
  const visible = orders
    .filter((o) => status === "all" || o.status === status)
    .sort((a, b) => (descending ? -1 : 1) * column.compare(a, b));

  function onHeader(label) {
    if (label === sortBy) setDescending((d) => !d);
    else {
      setSortBy(label);
      setDescending(false);
    }
  }

  return (
    <div>
      <label>
        Status{" "}
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {["all", "delivered", "shipped", "processing", "cancelled", "returned"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
      <p>
        Showing {visible.length} of {orders.length} orders
      </p>
      <table>
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.label} aria-sort={c.label === sortBy ? (descending ? "descending" : "ascending") : "none"}>
                <button onClick={() => onHeader(c.label)}>{c.label}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((o) => (
            <tr key={o.id}>
              {COLUMNS.map((c) => (
                <td key={c.label}>{c.render(o)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
`,
          },
          note: "Putting <code>render</code> and <code>compare</code> in the column config means adding a column is one line. <code>filter</code> already returns a new array, so sorting its result doesn't touch the original <code>orders</code>.",
        },
      ],
      traps: [
        {
          files: {
            "OrdersTable.jsx": `import { useState } from "react";
import { orders, customers, formatPrice } from "shopverse";
const COLS = ["Order", "Customer", "Date", "Status", "Total"];
const rows = orders.map((o) => ({ Order: "#" + o.id, Customer: customers.find((c) => c.id === o.customerId).name, Date: o.date, Status: o.status, Total: formatPrice(o.total) }));
export default function OrdersTable() {
  const [sort, setSort] = useState({ key: "Order", dir: "asc" });
  const [status, setStatus] = useState("all");
  const list = rows.filter((r) => status === "all" || r.Status === status).sort((a, b) => (sort.dir === "asc" ? 1 : -1) * a[sort.key].localeCompare(b[sort.key]));
  return (
    <div>
      <label>Status<select value={status} onChange={(e) => setStatus(e.target.value)}>{["all", "delivered", "shipped", "processing", "cancelled", "returned"].map((s) => <option key={s}>{s}</option>)}</select></label>
      <p>Showing {list.length} of 6 orders</p>
      <table><thead><tr>{COLS.map((c) => <th key={c} aria-sort={sort.key === c ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}><button onClick={() => setSort((s) => ({ key: c, dir: s.key === c && s.dir === "asc" ? "desc" : "asc" }))}>{c}</button></th>)}</tr></thead>
      <tbody>{list.map((r) => <tr key={r.Order}>{COLS.map((c) => <td key={c}>{r[c]}</td>)}</tr>)}</tbody></table>
    </div>
  );
}
`,
          },
        },
      ],
      explain: "The trap sorts the <i>formatted</i> totals as text, so \"$1,199.00\" comes before \"$149.00\" (because \"1\" &lt; \"8\"). Always sort on the raw value and format only for display.",
    },

    // ------------------------------------------------------------------ 4
    {
      id: "w13-04",
      title: "Accessible quick-view modal",
      difficulty: 3,
      prompt: `<p>Add a quick-view dialog to the product list. Finish <code>Modal.jsx</code> and use it in <code>App.jsx</code>.</p>
<ul>
<li>The first 3 products each have a button labelled <b>Quick view {name}</b> (use <code>aria-label</code>).</li>
<li>Clicking it opens a dialog: an element with <code>role="dialog"</code> and <code>aria-modal="true"</code>, named by an <code>&lt;h2&gt;</code> with the product name (<code>aria-labelledby</code>). It shows the price with <code>formatPrice</code>.</li>
<li>The dialog is rendered with <code>createPortal</code> into <code>document.body</code>, not inside the app's container.</li>
<li>When it opens, focus moves to its <b>Close</b> button.</li>
<li>It closes with the <b>Close</b> button, the <kbd>Escape</kbd> key, or a click on the backdrop: an element with <code>data-testid="backdrop"</code>. Clicks inside the dialog don't close it.</li>
<li>After closing, focus returns to the button that opened it.</li>
</ul>`,
      hint: [
        "<code>import { createPortal } from \"react-dom\"</code> and return <code>createPortal(jsx, document.body)</code>.",
        "Make the backdrop a <b>sibling</b> of the dialog box (both inside a fixed wrapper), so clicks inside the box never reach the backdrop's <code>onClick</code>.",
        "In an effect with <code>[]</code> deps: remember <code>document.activeElement</code>, focus the Close button, add a <code>keydown</code> listener; in the cleanup remove the listener and focus the remembered element again.",
      ],
      files: {
        "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";

export default function App() {
  const [selected, setSelected] = useState(null);
  return (
    <main className="p-6">
      <ul className="grid gap-4 sm:grid-cols-3">
        {products.slice(0, 3).map((p) => (
          <li key={p.id} className="rounded-xl border p-4">
            <h3 className="font-semibold">{p.name}</h3>
            {/* TODO: button labelled "Quick view {name}" */}
          </li>
        ))}
      </ul>
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <p>{formatPrice(selected.price)}</p>
        </Modal>
      )}
    </main>
  );
}
`,
        "Modal.jsx": `export default function Modal({ title, onClose, children }) {
  // TODO: portal, role="dialog", aria-modal, aria-labelledby, backdrop,
  // focus the Close button, Escape to close, return focus on close
  return (
    <div>
      <h2>{title}</h2>
      {children}
      <button onClick={onClose}>Close</button>
    </div>
  );
}
`,
      },
      tests: `
const open = (name) => user.click(screen.getByRole("button", { name: "Quick view " + name }));
test("Quick view opens a labelled modal dialog with the price", async () => {
  render(<App />);
  await open("Nova X1 Pro");
  const dialog = screen.getByRole("dialog", { name: "Nova X1 Pro" });
  expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(within(dialog).getByText("$999.00")).toBeInTheDocument();
});
test("the dialog is rendered in a portal on document.body", async () => {
  const { container } = render(<App />);
  await open("Pixelite 8");
  const dialog = screen.getByRole("dialog");
  expect(container.contains(dialog)).toBe(false);
  expect(document.body.contains(dialog)).toBe(true);
});
test("focus moves to the Close button when it opens", async () => {
  render(<App />);
  await open("Nova X1 Smartphone");
  expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
});
test("Escape closes it and focus returns to the opener", async () => {
  render(<App />);
  const opener = screen.getByRole("button", { name: "Quick view Pixelite 8" });
  await user.click(opener);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
});
test("Close and the backdrop close it; clicks inside do not", async () => {
  render(<App />);
  const opener = screen.getByRole("button", { name: "Quick view Nova X1 Pro" });
  await user.click(opener);
  await user.click(within(screen.getByRole("dialog")).getByRole("heading", { name: "Nova X1 Pro" }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
  await user.click(opener);
  await user.click(screen.getByTestId("backdrop"));
  expect(screen.queryByRole("dialog")).toBeNull();
});`,
      solutions: [
        {
          label: "focus handling inside Modal",
          files: {
            "Modal.jsx": `import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Modal({ title, onClose, children }) {
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);

  // Always call the latest onClose without re-running the focus effect.
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current.focus();
    function onKeyDown(e) {
      if (e.key === "Escape") onCloseRef.current();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (opener && opener.focus) opener.focus();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div data-testid="backdrop" className="absolute inset-0 bg-slate-900/50" onClick={() => onCloseRef.current()} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="relative w-full max-w-sm space-y-3 rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="quick-view-title" className="text-lg font-semibold">{title}</h2>
        {children}
        <button
          ref={closeRef}
          onClick={() => onCloseRef.current()}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Close
        </button>
      </div>
    </div>,
    document.body
  );
}
`,
            "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";

export default function App() {
  const [selected, setSelected] = useState(null);
  return (
    <main className="p-6">
      <ul className="grid gap-4 sm:grid-cols-3">
        {products.slice(0, 3).map((p) => (
          <li key={p.id} className="space-y-3 rounded-xl border p-4">
            <h3 className="font-semibold">{p.name}</h3>
            <button
              aria-label={"Quick view " + p.name}
              onClick={() => setSelected(p)}
              className="rounded-lg border px-3 py-1.5 text-sm hover:bg-slate-50"
            >
              Quick view
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <p className="text-2xl font-bold">{formatPrice(selected.price)}</p>
          <p className="text-sm text-slate-600">{selected.description}</p>
        </Modal>
      )}
    </main>
  );
}
`,
          },
          ts: {
            "Modal.tsx": `import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ModalProps = { title: string; onClose: () => void; children: ReactNode };

export default function Modal({ title, onClose, children }: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onCloseRef.current();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      opener?.focus();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div data-testid="backdrop" className="absolute inset-0 bg-slate-900/50" onClick={() => onCloseRef.current()} />
      <div role="dialog" aria-modal="true" aria-labelledby="quick-view-title" className="relative w-full max-w-sm space-y-3 rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="quick-view-title" className="text-lg font-semibold">{title}</h2>
        {children}
        <button ref={closeRef} onClick={() => onCloseRef.current()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">
          Close
        </button>
      </div>
    </div>,
    document.body
  );
}
`,
            "App.tsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";

type Product = { id: number; name: string; price: number; description: string };

export default function App() {
  const [selected, setSelected] = useState<Product | null>(null);
  return (
    <main className="p-6">
      <ul className="grid gap-4 sm:grid-cols-3">
        {(products as Product[]).slice(0, 3).map((p) => (
          <li key={p.id} className="space-y-3 rounded-xl border p-4">
            <h3 className="font-semibold">{p.name}</h3>
            <button aria-label={"Quick view " + p.name} onClick={() => setSelected(p)} className="rounded-lg border px-3 py-1.5 text-sm">
              Quick view
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <p className="text-2xl font-bold">{formatPrice(selected.price)}</p>
          <p className="text-sm text-slate-600">{selected.description}</p>
        </Modal>
      )}
    </main>
  );
}
`,
          },
          note: "The focus effect runs once per opening (<code>[]</code> deps). Because the parent passes a new <code>onClose</code> arrow on every render, it's kept in a ref; otherwise the effect would re-run, re-capture the active element and lose track of the opener.",
        },
        {
          label: "the parent remembers the opener",
          files: {
            "Modal.jsx": `import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Modal({ title, onClose, children }) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current.focus();
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 grid place-items-center"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div data-testid="backdrop" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="dlg-title" className="relative rounded-xl bg-white p-6">
        <h2 id="dlg-title">{title}</h2>
        {children}
        <button ref={closeRef} onClick={onClose}>Close</button>
      </section>
    </div>,
    document.body
  );
}
`,
            "App.jsx": `import { useRef, useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";

export default function App() {
  const [selected, setSelected] = useState(null);
  const openerRef = useRef(null);

  function openFor(product, button) {
    openerRef.current = button;
    setSelected(product);
  }
  function close() {
    setSelected(null);
    openerRef.current?.focus();
  }

  return (
    <main className="p-6">
      <ul>
        {products.slice(0, 3).map((p) => (
          <li key={p.id}>
            <h3>{p.name}</h3>
            <button aria-label={"Quick view " + p.name} onClick={(e) => openFor(p, e.currentTarget)}>
              Quick view
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <Modal title={selected.name} onClose={close}>
          <p>{formatPrice(selected.price)}</p>
        </Modal>
      )}
    </main>
  );
}
`,
          },
          note: "Here the parent owns \"where focus goes back to\", and Escape is handled with React's <code>onKeyDown</code> on the wrapper, which works because focus is always inside the dialog. React events bubble through portals to their React parent, even though the DOM node lives elsewhere.",
        },
      ],
      traps: [
        {
          files: {
            "Modal.jsx": `import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
export default function Modal({ title, onClose, children }) {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  return createPortal(
    <div>
      <div data-testid="backdrop" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">{title}</h2>{children}<button ref={closeRef} onClick={onClose}>Close</button></div>
    </div>,
    document.body
  );
}
`,
            "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";
export default function App() {
  const [selected, setSelected] = useState(null);
  return (
    <main>
      {products.slice(0, 3).map((p) => <div key={p.id}><h3>{p.name}</h3><button aria-label={"Quick view " + p.name} onClick={() => setSelected(p)}>Quick view</button></div>)}
      {selected && <Modal title={selected.name} onClose={() => setSelected(null)}><p>{formatPrice(selected.price)}</p></Modal>}
    </main>
  );
}
`,
          },
        },
      ],
      explain: "The trap looks right in the preview, but keyboard users lose their place: after closing, focus falls back to <code>&lt;body&gt;</code> and they have to tab from the top of the page again.",
    },

    // ------------------------------------------------------------------ 5
    {
      id: "w13-05",
      title: "BOSS: Checkout wizard",
      difficulty: 4,
      prompt: `<p>Build a three-step checkout in <code>App.jsx</code>. The current step is shown in an <code>&lt;h2&gt;</code>: <b>Step 1 of 3: Address</b>, <b>Step 2 of 3: Shipping</b>, <b>Step 3 of 3: Review</b>.</p>
<ul>
<li><b>Step 1:</b> inputs labelled <b>Full name</b> and <b>City</b>. <b>Next</b> only continues when both are filled in (spaces alone don't count); otherwise show <b>Please fill in all fields.</b> in a <code>role="alert"</code> element.</li>
<li><b>Step 2:</b> two radio buttons whose labels start with <b>Standard</b> and <b>Express</b> (for example "Standard ($4.99)"), none selected at first. <b>Next</b> without a choice shows <b>Please choose a shipping method.</b> in a <code>role="alert"</code>. A <b>Back</b> button returns to step 1 with the values still filled in.</li>
<li><b>Step 3:</b> shows the name, the city and the chosen method (<b>Standard</b> or <b>Express</b>), with <b>Back</b> and <b>Place order</b> buttons.</li>
<li><b>Place order</b> replaces the wizard with <b>Thank you, {name}!</b></li>
<li>The error message disappears when you move to another step.</li>
</ul>`,
      hint: [
        "Keep everything in <code>App</code>: <code>step</code> (0, 1, 2), one <code>form</code> object <code>{ name, city, shipping }</code>, an <code>error</code> string and a <code>done</code> flag. Values survive Back because they never live in the step's own state.",
        "<code>next()</code> validates the current step, sets the error or moves on. Check with <code>.trim()</code>.",
      ],
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [step, setStep] = useState(0);
  // TODO: form values, validation errors, the three steps, Back/Next, Place order
  return (
    <main className="mx-auto max-w-md p-6">
      <h2 className="text-xl font-semibold">Step 1 of 3: Address</h2>
      <button onClick={() => setStep(step + 1)}>Next</button>
    </main>
  );
}
`,
      },
      tests: `
const heading = () => screen.getByRole("heading", { level: 2 });
async function fillAddress(name = "Ada Lovelace", city = "London") {
  await user.type(screen.getByLabelText("Full name"), name);
  await user.type(screen.getByLabelText("City"), city);
  await user.click(screen.getByRole("button", { name: "Next" }));
}
test("step 1 requires both fields", async () => {
  render(<App />);
  expect(heading()).toHaveTextContent("Step 1 of 3: Address");
  await user.type(screen.getByLabelText("Full name"), "Ada");
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Please fill in all fields.");
  expect(heading()).toHaveTextContent("Step 1 of 3: Address");
});
test("spaces alone don't count as filled in", async () => {
  render(<App />);
  await fillAddress("   ", "   ");
  expect(screen.getByRole("alert")).toHaveTextContent("Please fill in all fields.");
});
test("a valid address moves to step 2 and clears the error", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Next" }));
  await fillAddress();
  expect(heading()).toHaveTextContent("Step 2 of 3: Shipping");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("radio", { name: /^Standard/ })).not.toBeChecked();
  expect(screen.getByRole("radio", { name: /^Express/ })).not.toBeChecked();
});
test("step 2 requires a shipping method", async () => {
  render(<App />);
  await fillAddress();
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Please choose a shipping method.");
});
test("Back keeps what was typed", async () => {
  render(<App />);
  await fillAddress();
  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(heading()).toHaveTextContent("Step 1 of 3: Address");
  expect(screen.getByLabelText("Full name")).toHaveValue("Ada Lovelace");
  expect(screen.getByLabelText("City")).toHaveValue("London");
});
test("review shows the choices, and Place order says thank you", async () => {
  render(<App />);
  await fillAddress();
  await user.click(screen.getByRole("radio", { name: /^Express/ }));
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(heading()).toHaveTextContent("Step 3 of 3: Review");
  const main = document.body;
  expect(main).toHaveTextContent("Ada Lovelace");
  expect(main).toHaveTextContent("London");
  expect(main).toHaveTextContent("Express");
  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByRole("radio", { name: /^Express/ })).toBeChecked();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(screen.getByText("Thank you, Ada Lovelace!")).toBeInTheDocument();
});`,
      solutions: [
        {
          label: "one form object in App",
          files: {
            "App.jsx": `import { useState } from "react";

const STEPS = ["Address", "Shipping", "Review"];
const SHIPPING = {
  standard: { label: "Standard", price: "$4.99" },
  express: { label: "Express", price: "$14.99" },
};

export default function App() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: "", city: "", shipping: "" });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function next() {
    if (step === 0 && (!form.name.trim() || !form.city.trim())) return setError("Please fill in all fields.");
    if (step === 1 && !form.shipping) return setError("Please choose a shipping method.");
    setError("");
    setStep(step + 1);
  }
  function back() {
    setError("");
    setStep(step - 1);
  }

  if (done) {
    return (
      <main className="mx-auto max-w-md p-6">
        <p role="status" className="rounded-xl bg-green-50 p-6 text-center text-lg font-semibold text-green-800">
          Thank you, {form.name}!
        </p>
      </main>
    );
  }

  const input = "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2";
  return (
    <main className="mx-auto max-w-md space-y-5 p-6">
      <h2 className="text-xl font-semibold">
        Step {step + 1} of 3: {STEPS[step]}
      </h2>
      <div className="h-1.5 rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-blue-600" style={{ width: ((step + 1) / 3) * 100 + "%" }} />
      </div>

      {step === 0 && (
        <div className="space-y-3">
          <div>
            <label htmlFor="name" className="text-sm font-medium">Full name</label>
            <input id="name" value={form.name} onChange={update("name")} className={input} />
          </div>
          <div>
            <label htmlFor="city" className="text-sm font-medium">City</label>
            <input id="city" value={form.city} onChange={update("city")} className={input} />
          </div>
        </div>
      )}

      {step === 1 && (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">Shipping method</legend>
          {Object.entries(SHIPPING).map(([value, option]) => (
            <label key={value} className="flex items-center gap-3 rounded-lg border p-3">
              <input type="radio" name="shipping" value={value} checked={form.shipping === value} onChange={update("shipping")} />
              {option.label} ({option.price})
            </label>
          ))}
        </fieldset>
      )}

      {step === 2 && (
        <dl className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-4 text-sm">
          <dt className="text-slate-500">Name</dt>
          <dd className="col-span-2">{form.name}</dd>
          <dt className="text-slate-500">City</dt>
          <dd className="col-span-2">{form.city}</dd>
          <dt className="text-slate-500">Shipping</dt>
          <dd className="col-span-2">{SHIPPING[form.shipping].label}</dd>
        </dl>
      )}

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-between">
        {step > 0 ? <button onClick={back} className="rounded-lg border px-4 py-2">Back</button> : <span />}
        {step < 2 ? (
          <button onClick={next} className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white">Next</button>
        ) : (
          <button onClick={() => setDone(true)} className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white">Place order</button>
        )}
      </div>
    </main>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState, type ChangeEvent } from "react";

const STEPS = ["Address", "Shipping", "Review"] as const;
type ShippingKey = "standard" | "express";
const SHIPPING: Record<ShippingKey, { label: string; price: string }> = {
  standard: { label: "Standard", price: "$4.99" },
  express: { label: "Express", price: "$14.99" },
};
type Form = { name: string; city: string; shipping: ShippingKey | "" };

export default function App() {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [form, setForm] = useState<Form>({ name: "", city: "", shipping: "" });
  const [error, setError] = useState<string>("");
  const [done, setDone] = useState<boolean>(false);

  const update = (field: keyof Form) => (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value });

  function next() {
    if (step === 0 && (!form.name.trim() || !form.city.trim())) return setError("Please fill in all fields.");
    if (step === 1 && !form.shipping) return setError("Please choose a shipping method.");
    setError("");
    setStep((step + 1) as 1 | 2);
  }
  function back() {
    setError("");
    setStep((step - 1) as 0 | 1);
  }

  if (done) return <p role="status" className="p-6 text-lg font-semibold">Thank you, {form.name}!</p>;

  return (
    <main className="mx-auto max-w-md space-y-5 p-6">
      <h2 className="text-xl font-semibold">
        Step {step + 1} of 3: {STEPS[step]}
      </h2>
      {step === 0 && (
        <div className="space-y-3">
          <label htmlFor="name" className="block text-sm font-medium">Full name</label>
          <input id="name" value={form.name} onChange={update("name")} className="w-full rounded-lg border px-3 py-2" />
          <label htmlFor="city" className="block text-sm font-medium">City</label>
          <input id="city" value={form.city} onChange={update("city")} className="w-full rounded-lg border px-3 py-2" />
        </div>
      )}
      {step === 1 && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Shipping method</legend>
          {(Object.keys(SHIPPING) as ShippingKey[]).map((key) => (
            <label key={key} className="flex items-center gap-3 rounded-lg border p-3">
              <input type="radio" name="shipping" value={key} checked={form.shipping === key} onChange={update("shipping")} />
              {SHIPPING[key].label} ({SHIPPING[key].price})
            </label>
          ))}
        </fieldset>
      )}
      {step === 2 && form.shipping && (
        <dl className="text-sm">
          <dt>Name</dt>
          <dd>{form.name}</dd>
          <dt>City</dt>
          <dd>{form.city}</dd>
          <dt>Shipping</dt>
          <dd>{SHIPPING[form.shipping].label}</dd>
        </dl>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-between">
        {step > 0 ? <button onClick={back}>Back</button> : <span />}
        {step < 2 ? <button onClick={next}>Next</button> : <button onClick={() => setDone(true)}>Place order</button>}
      </div>
    </main>
  );
}
`,
          },
          note: "Each step's inputs unmount when you leave the step, but the values live in <code>App</code>, so Back shows them again. <code>update(field)</code> returns a handler, which keeps the JSX short.",
        },
        {
          label: "useReducer state machine",
          files: {
            "App.jsx": `import { useReducer } from "react";

const TITLES = ["Address", "Shipping", "Review"];
const initial = { step: 0, values: { name: "", city: "", shipping: "" }, error: "", done: false };

function validate(step, v) {
  if (step === 0 && (!v.name.trim() || !v.city.trim())) return "Please fill in all fields.";
  if (step === 1 && !v.shipping) return "Please choose a shipping method.";
  return "";
}

function reducer(state, action) {
  switch (action.type) {
    case "change":
      return { ...state, values: { ...state.values, [action.field]: action.value } };
    case "next": {
      const error = validate(state.step, state.values);
      return error ? { ...state, error } : { ...state, error: "", step: state.step + 1 };
    }
    case "back":
      return { ...state, error: "", step: state.step - 1 };
    case "submit":
      return { ...state, done: true };
    default:
      return state;
  }
}

export default function App() {
  const [{ step, values, error, done }, dispatch] = useReducer(reducer, initial);
  const field = (name) => ({
    id: name,
    value: values[name],
    onChange: (e) => dispatch({ type: "change", field: name, value: e.target.value }),
  });

  if (done) return <p>Thank you, {values.name}!</p>;

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h2 className="text-xl font-semibold">
        Step {step + 1} of 3: {TITLES[step]}
      </h2>
      {step === 0 && (
        <>
          <label htmlFor="name">Full name</label>
          <input {...field("name")} />
          <label htmlFor="city">City</label>
          <input {...field("city")} />
        </>
      )}
      {step === 1 &&
        ["Standard", "Express"].map((label) => (
          <label key={label} className="block">
            <input
              type="radio"
              name="shipping"
              checked={values.shipping === label}
              onChange={() => dispatch({ type: "change", field: "shipping", value: label })}
            />{" "}
            {label}
          </label>
        ))}
      {step === 2 && (
        <ul>
          <li>{values.name}</li>
          <li>{values.city}</li>
          <li>{values.shipping}</li>
        </ul>
      )}
      {error && <p role="alert">{error}</p>}
      {step > 0 && <button onClick={() => dispatch({ type: "back" })}>Back</button>}
      {step < 2 ? (
        <button onClick={() => dispatch({ type: "next" })}>Next</button>
      ) : (
        <button onClick={() => dispatch({ type: "submit" })}>Place order</button>
      )}
    </main>
  );
}
`,
          },
          note: "A reducer makes the rules explicit: \"next\" either sets an error or advances, and nothing else can change the step. The <code>validate</code> function is plain JavaScript, easy to test on its own.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
function Address({ onNext }) {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  return (
    <div>
      <label htmlFor="n">Full name</label><input id="n" value={name} onChange={(e) => setName(e.target.value)} />
      <label htmlFor="c">City</label><input id="c" value={city} onChange={(e) => setCity(e.target.value)} />
      {error && <p role="alert">{error}</p>}
      <button onClick={() => (name.trim() && city.trim() ? onNext({ name, city }) : setError("Please fill in all fields."))}>Next</button>
    </div>
  );
}
export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({});
  const [shipping, setShipping] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  if (done) return <p>Thank you, {data.name}!</p>;
  return (
    <main>
      <h2>Step {step + 1} of 3: {["Address", "Shipping", "Review"][step]}</h2>
      {step === 0 && <Address onNext={(d) => { setData(d); setStep(1); }} />}
      {step === 1 && (
        <div>
          <label><input type="radio" checked={shipping === "Standard"} onChange={() => setShipping("Standard")} />Standard</label>
          <label><input type="radio" checked={shipping === "Express"} onChange={() => setShipping("Express")} />Express</label>
          {error && <p role="alert">{error}</p>}
          <button onClick={() => setStep(0)}>Back</button>
          <button onClick={() => (shipping ? (setError(""), setStep(2)) : setError("Please choose a shipping method."))}>Next</button>
        </div>
      )}
      {step === 2 && (
        <div>
          <p>{data.name} {data.city} {shipping}</p>
          <button onClick={() => setStep(1)}>Back</button>
          <button onClick={() => setDone(true)}>Place order</button>
        </div>
      )}
    </main>
  );
}
`,
          },
        },
      ],
      explain: "The trap keeps the address in the step component's own state. It works going forward, but pressing Back remounts the step and the typed values are lost. State that must outlive a component belongs in its parent.",
    },

    // ------------------------------------------------------------------ 6
    {
      id: "w13-06",
      title: "BOSS: Sign-in flow",
      difficulty: 4,
      prompt: `<p>Add accounts to ShopVerse. The fake API's <code>login(email, password)</code> resolves with <code>{ id, name, email }</code> or rejects with <b>Wrong email or password</b>. The password is always <code>secret</code> (try <code>aarav@example.com</code>).</p>
<ul>
<li><b>auth.jsx</b> exports <code>AuthProvider</code> and <code>useAuth()</code>, which returns <code>{ user, login, logout }</code>. <code>user</code> is <code>null</code> when signed out. <code>useAuth</code> throws an error if used outside the provider.</li>
<li><b>Signed out:</b> <code>LoginForm</code> shows inputs labelled <b>Email</b> and <b>Password</b> (<code>type="password"</code>) and a <b>Sign in</b> submit button. While signing in, the button is disabled and reads <b>Signing in...</b>. A failure shows the error message in a <code>role="alert"</code> element.</li>
<li><b>Signed in:</b> instead of the form, show an <code>&lt;h2&gt;</code> <b>Account</b>, the text <b>Signed in as {name}</b>, and a <b>Sign out</b> button that returns to the form.</li>
</ul>`,
      hint: [
        "<code>AuthProvider</code> holds <code>user</code> in state; its <code>login</code> awaits the API's <code>login</code> and then calls <code>setUser</code>. Let errors propagate to the caller.",
        "<code>LoginForm</code> owns <code>pending</code> and <code>error</code>: <code>e.preventDefault()</code>, set pending, <code>try { await login(...) } catch (err) { setError(err.message); setPending(false); }</code>.",
        "In <code>App</code>, a small component inside the provider picks the view: <code>user ? &lt;Account /&gt; : &lt;LoginForm /&gt;</code>.",
      ],
      files: {
        "App.jsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";

function Account() {
  // TODO: <h2>Account</h2>, "Signed in as {name}", Sign out button
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <main className="mx-auto max-w-sm p-6">
        <LoginForm />
      </main>
    </AuthProvider>
  );
}
`,
        "auth.jsx": `import { createContext, useContext } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // TODO: user state, login (via shopverse), logout
  return children;
}

export function useAuth() {
  // TODO: throw when there's no provider
  return useContext(AuthContext) || {};
}
`,
        "LoginForm.jsx": `export default function LoginForm() {
  // TODO: Email, Password, Sign in / Signing in..., error alert
  return (
    <form className="space-y-3">
      <button>Sign in</button>
    </form>
  );
}
`,
      },
      tests: `
import { useAuth } from "./auth";
async function signIn(email, password) {
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}
test("shows the sign-in form when signed out", () => {
  render(<App />);
  expect(screen.getByLabelText("Email")).toBeInTheDocument();
  expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Account" })).toBeNull();
});
test("a wrong password shows an error and stays signed out", async () => {
  render(<App />);
  await signIn("aarav@example.com", "nope");
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password");
  expect(screen.queryByRole("heading", { name: "Account" })).toBeNull();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
});
test("the button is disabled while signing in", async () => {
  render(<App />);
  api.setDelay(250);
  await signIn("aarav@example.com", "secret");
  expect(screen.getByRole("button", { name: "Signing in..." })).toBeDisabled();
  expect(await screen.findByRole("heading", { name: "Account" }, { timeout: 2000 })).toBeInTheDocument();
});
test("signing in shows the account page", async () => {
  render(<App />);
  await signIn("aarav@example.com", "secret");
  expect(await screen.findByRole("heading", { name: "Account" })).toBeInTheDocument();
  expect(screen.getByText("Signed in as Aarav Sharma")).toBeInTheDocument();
  expect(api.calls("login")[0].args[0]).toBe("aarav@example.com");
  expect(screen.queryByLabelText("Password")).toBeNull();
});
test("Sign out returns to the form", async () => {
  render(<App />);
  await signIn("emma@example.com", "secret");
  await screen.findByText("Signed in as Emma Johansson");
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  expect(screen.queryByText(/Signed in as/)).toBeNull();
});
test("useAuth throws outside AuthProvider", () => {
  let caught = null;
  function Probe() {
    try {
      useAuth();
    } catch (e) {
      caught = e;
    }
    return null;
  }
  render(<Probe />);
  expect(caught).toBeInstanceOf(Error);
});`,
      solutions: [
        {
          label: "context with user state",
          files: {
            "auth.jsx": `import { createContext, useContext, useState } from "react";
import { login as apiLogin } from "shopverse";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  async function login(email, password) {
    const signedIn = await apiLogin(email, password); // throws on failure
    setUser(signedIn);
    return signedIn;
  }
  function logout() {
    setUser(null);
  }

  return <AuthContext value={{ user, login, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
`,
            "LoginForm.jsx": `import { useState } from "react";
import { useAuth } from "./auth";

export default function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      await login(email, password);
      // on success this component unmounts, so there's nothing else to do
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  const input = "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2";
  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Sign in to ShopVerse</h2>
      <div>
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-medium">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50">
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
`,
            "App.jsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";

function Account() {
  const { user, logout } = useAuth();
  return (
    <section className="space-y-3 rounded-2xl border p-6">
      <h2 className="text-lg font-semibold">Account</h2>
      <p className="text-slate-600">Signed in as {user.name}</p>
      <button onClick={logout} className="rounded-lg border px-4 py-2 text-sm">Sign out</button>
    </section>
  );
}

function Screen() {
  const { user } = useAuth();
  return user ? <Account /> : <LoginForm />;
}

export default function App() {
  return (
    <AuthProvider>
      <main className="mx-auto max-w-sm p-6">
        <Screen />
      </main>
    </AuthProvider>
  );
}
`,
          },
          ts: {
            "auth.tsx": `import { createContext, useContext, useState, type ReactNode } from "react";
import { login as apiLogin } from "shopverse";

export type User = { id: number; name: string; email: string };
type AuthValue = {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  async function login(email: string, password: string): Promise<User> {
    const signedIn: User = await apiLogin(email, password);
    setUser(signedIn);
    return signedIn;
  }

  return <AuthContext value={{ user, login, logout: () => setUser(null) }}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
`,
            "LoginForm.tsx": `import { useState, type FormEvent } from "react";
import { useAuth } from "./auth";

export default function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [pending, setPending] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border p-6">
      <label htmlFor="email" className="block text-sm font-medium">Email</label>
      <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border px-3 py-2" />
      <label htmlFor="password" className="block text-sm font-medium">Password</label>
      <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border px-3 py-2" />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
`,
            "App.tsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";

function Account() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <section className="space-y-3 rounded-2xl border p-6">
      <h2 className="text-lg font-semibold">Account</h2>
      <p>Signed in as {user.name}</p>
      <button onClick={logout}>Sign out</button>
    </section>
  );
}

function Screen() {
  const { user } = useAuth();
  return user ? <Account /> : <LoginForm />;
}

export default function App() {
  return (
    <AuthProvider>
      <main className="mx-auto max-w-sm p-6">
        <Screen />
      </main>
    </AuthProvider>
  );
}
`,
          },
          note: "The provider only knows <i>who</i> is signed in; the form owns its own pending and error state. Because <code>login</code> re-throws, the form can react to failures without the provider knowing anything about forms.",
        },
        {
          label: "status lives in the provider (reducer)",
          files: {
            "auth.jsx": `import { createContext, useContext, useReducer } from "react";
import { login as apiLogin } from "shopverse";

const AuthContext = createContext(null);
const initial = { status: "signedOut", user: null, error: "" };

function reducer(state, action) {
  switch (action.type) {
    case "start":
      return { status: "pending", user: null, error: "" };
    case "success":
      return { status: "signedIn", user: action.user, error: "" };
    case "failure":
      return { status: "signedOut", user: null, error: action.error };
    case "logout":
      return initial;
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);
  async function login(email, password) {
    dispatch({ type: "start" });
    try {
      const user = await apiLogin(email, password);
      dispatch({ type: "success", user });
    } catch (err) {
      dispatch({ type: "failure", error: err.message });
    }
  }
  const value = { ...state, login, logout: () => dispatch({ type: "logout" }) };
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
`,
            "LoginForm.jsx": `import { useAuth } from "./auth";

export default function LoginForm() {
  const { login, status, error } = useAuth();
  const pending = status === "pending";

  function handleSubmit(e) {
    e.preventDefault();
    const { email, password } = e.currentTarget.elements; // inputs by their name
    login(email.value, password.value);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" />
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={pending}>{pending ? "Signing in..." : "Sign in"}</button>
    </form>
  );
}
`,
            "App.jsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";

function Screen() {
  const { user, logout } = useAuth();
  if (!user) return <LoginForm />;
  return (
    <section>
      <h2>Account</h2>
      <p>Signed in as {user.name}</p>
      <button onClick={logout}>Sign out</button>
    </section>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <main className="p-6">
        <Screen />
      </main>
    </AuthProvider>
  );
}
`,
          },
          note: "Here the provider is a small state machine (<code>signedOut → pending → signedIn</code>) and the form is uncontrolled, reading values from <code>form.elements</code> by input name. Good when several parts of the app need to know a sign-in is in progress, such as a spinner in the header.",
        },
      ],
      traps: [
        {
          files: {
            "auth.jsx": `import { createContext, useContext, useState } from "react";
import { login as apiLogin } from "shopverse";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  async function login(email, password) {
    setUser({ email, name: email });
    apiLogin(email, password).then(setUser).catch(() => {});
  }
  return <AuthContext value={{ user, login, logout: () => setUser(null) }}>{children}</AuthContext>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
`,
            "LoginForm.jsx": `import { useState } from "react";
import { useAuth } from "./auth";
export default function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); login(email, password); }}>
      <label htmlFor="e">Email</label><input id="e" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="p">Password</label><input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button>Sign in</button>
    </form>
  );
}
`,
            "App.jsx": `import { AuthProvider, useAuth } from "./auth";
import LoginForm from "./LoginForm";
function Screen() {
  const { user, logout } = useAuth();
  return user ? <section><h2>Account</h2><p>Signed in as {user.name}</p><button onClick={logout}>Sign out</button></section> : <LoginForm />;
}
export default function App() {
  return <AuthProvider><Screen /></AuthProvider>;
}
`,
          },
        },
      ],
      explain: "The trap signs the user in <i>before</i> the server answers. Showing an account page for a wrong password is a security bug, not just a UI bug: only trust the server's response.",
    },

    // ------------------------------------------------------------------ 7
    {
      id: "w13-07",
      title: "Load more, without duplicates",
      difficulty: 3,
      prompt: `<p>Show the catalogue 8 products at a time with <code>fetchProducts({ page, pageSize: 8 })</code>.</p>
<ul>
<li>Products appear in a <code>&lt;ul aria-label="Products"&gt;</code>, one <code>&lt;li&gt;</code> each (name and price).</li>
<li>A <b>Load more</b> button fetches the next page and <b>appends</b> it to the list.</li>
<li>While a page is loading (including the first), the button is disabled and reads <b>Loading...</b></li>
<li>When every product is shown, replace the button with <b>You've seen all 24 products.</b> (use the <code>total</code> from the response).</li>
<li>Each page is requested <b>exactly once</b>, even if the button is clicked twice in a row.</li>
</ul>`,
      hint: [
        "State: <code>page</code>, <code>items</code>, <code>total</code> and <code>loading</code>. An effect on <code>[page]</code> fetches that page and appends with <code>setItems(prev =&gt; [...prev, ...res.items])</code>.",
        "Set <code>loading</code> to true in the click handler as well as in the effect, so the button is disabled immediately and a second click does nothing.",
        "In development, React's Strict Mode runs effects twice: use an <code>ignore</code> flag so only one response is appended.",
      ],
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";

export const PAGE_SIZE = 8;

export default function App() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetchProducts({ page: 1, pageSize: PAGE_SIZE }).then((res) => setItems(res.items));
  }, []);

  // TODO: Load more (append the next page), Loading..., the end message, no duplicate requests
  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <ul aria-label="Products" className="divide-y rounded-xl border">
        {items.map((p) => (
          <li key={p.id} className="flex justify-between px-4 py-2">
            <span>{p.name}</span>
            <span>{formatPrice(p.price)}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
`,
      },
      tests: `
const items = () => within(screen.getByRole("list", { name: "Products" })).queryAllByRole("listitem");
test("loads the first 8 products", async () => {
  render(<App />);
  await waitFor(() => expect(items()).toHaveLength(8));
  expect(screen.getByRole("button", { name: "Load more" })).toBeEnabled();
});
test("the button shows Loading... and is disabled while fetching", async () => {
  api.setDelay(250);
  render(<App />);
  expect(screen.getByRole("button", { name: "Loading..." })).toBeDisabled();
  await waitFor(() => expect(items()).toHaveLength(8), { timeout: 2000 });
});
test("Load more appends the next page", async () => {
  render(<App />);
  await waitFor(() => expect(items()).toHaveLength(8));
  await user.click(screen.getByRole("button", { name: "Load more" }));
  await waitFor(() => expect(items()).toHaveLength(16));
  expect(items()[0]).toHaveTextContent("Nova X1 Smartphone");
  expect(items()[8]).toHaveTextContent("StudioMax Speakers");
});
test("after the last page the button is replaced by a message", async () => {
  render(<App />);
  await waitFor(() => expect(items()).toHaveLength(8));
  await user.click(screen.getByRole("button", { name: "Load more" }));
  await waitFor(() => expect(items()).toHaveLength(16));
  await user.click(screen.getByRole("button", { name: "Load more" }));
  expect(await screen.findByText("You've seen all 24 products.")).toBeInTheDocument();
  expect(items()).toHaveLength(24);
  expect(screen.queryByRole("button")).toBeNull();
});
test("each page is requested exactly once, even on a double click", async () => {
  render(<App />);
  await waitFor(() => expect(items()).toHaveLength(8));
  const button = screen.getByRole("button", { name: "Load more" });
  fireEvent.click(button);
  fireEvent.click(button);
  await waitFor(() => expect(items()).toHaveLength(16));
  await sleep(100);
  expect(api.calls("fetchProducts").map((c) => c.args.page)).toEqual([1, 2]);
  expect(items()).toHaveLength(16);
});`,
      solutions: [
        {
          label: "page state + effect",
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";

export const PAGE_SIZE = 8;

export default function App() {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    fetchProducts({ page, pageSize: PAGE_SIZE }).then((res) => {
      if (ignore) return;
      setItems((prev) => (page === 1 ? res.items : [...prev, ...res.items]));
      setTotal(res.total);
      setLoading(false);
    });
    return () => {
      ignore = true; // Strict Mode's second run, or an outdated page
    };
  }, [page]);

  function loadMore() {
    setLoading(true); // disable the button right away
    setPage((p) => p + 1);
  }

  const hasMore = total === null || items.length < total;

  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <ul aria-label="Products" className="divide-y rounded-xl border">
        {items.map((p) => (
          <li key={p.id} className="flex justify-between px-4 py-2">
            <span>{p.name}</span>
            <span className="font-medium">{formatPrice(p.price)}</span>
          </li>
        ))}
      </ul>
      {hasMore ? (
        <button
          onClick={loadMore}
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50"
        >
          {loading ? "Loading..." : "Load more"}
        </button>
      ) : (
        <p className="text-center text-sm text-slate-500">You've seen all {total} products.</p>
      )}
    </main>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";

export const PAGE_SIZE = 8;

type Product = { id: number; name: string; price: number };
type PageResult = { items: Product[]; total: number };

export default function App() {
  const [page, setPage] = useState<number>(1);
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    fetchProducts({ page, pageSize: PAGE_SIZE }).then((res: PageResult) => {
      if (ignore) return;
      setItems((prev) => (page === 1 ? res.items : [...prev, ...res.items]));
      setTotal(res.total);
      setLoading(false);
    });
    return () => {
      ignore = true;
    };
  }, [page]);

  function loadMore() {
    setLoading(true);
    setPage((p) => p + 1);
  }

  const hasMore = total === null || items.length < total;

  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <ul aria-label="Products" className="divide-y rounded-xl border">
        {items.map((p) => (
          <li key={p.id} className="flex justify-between px-4 py-2">
            <span>{p.name}</span>
            <span className="font-medium">{formatPrice(p.price)}</span>
          </li>
        ))}
      </ul>
      {hasMore ? (
        <button onClick={loadMore} disabled={loading} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
          {loading ? "Loading..." : "Load more"}
        </button>
      ) : (
        <p className="text-center text-sm text-slate-500">You've seen all {total} products.</p>
      )}
    </main>
  );
}
`,
          },
          note: "Disabling the button stops double clicks, and the <code>ignore</code> flag stops Strict Mode's double effect from appending the same page twice in development.",
        },
        {
          label: "fetch in the click handler, guard with a ref",
          files: {
            "App.jsx": `import { useEffect, useRef, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";

export const PAGE_SIZE = 8;

export default function App() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(null);
  const [loading, setLoading] = useState(false);
  const inFlight = useRef(false);
  const nextPage = useRef(1);

  async function loadNext() {
    if (inFlight.current) return; // a request is already running
    inFlight.current = true;
    setLoading(true);
    const res = await fetchProducts({ page: nextPage.current, pageSize: PAGE_SIZE });
    nextPage.current += 1;
    setItems((prev) => [...prev, ...res.items]);
    setTotal(res.total);
    setLoading(false);
    inFlight.current = false;
  }

  // first page; the ref guard also makes this safe under Strict Mode
  useEffect(() => {
    loadNext();
  }, []);

  const done = total !== null && items.length >= total;
  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <ul aria-label="Products">
        {items.map((p) => (
          <li key={p.id}>
            {p.name} {formatPrice(p.price)}
          </li>
        ))}
      </ul>
      {done ? (
        <p>You've seen all {total} products.</p>
      ) : (
        <button onClick={loadNext} disabled={loading || total === null}>
          {loading || total === null ? "Loading..." : "Load more"}
        </button>
      )}
    </main>
  );
}
`,
          },
          note: "Fetching from the event handler is what the React docs recommend for user-triggered requests. A ref, unlike state, updates instantly, so it blocks a second call even before React re-renders.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";
export default function App() {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    fetchProducts({ page, pageSize: 8 }).then((res) => {
      setItems((prev) => [...prev, ...res.items]);
      setTotal(res.total);
      setLoading(false);
    });
  }, [page]);
  const hasMore = total === null || items.length < total;
  return (
    <main>
      <ul aria-label="Products">{items.map((p) => <li key={p.id}>{p.name} {formatPrice(p.price)}</li>)}</ul>
      {hasMore ? <button onClick={() => setPage((p) => p + 1)}>{loading ? "Loading..." : "Load more"}</button> : <p>You've seen all {total} products.</p>}
    </main>
  );
}
`,
          },
        },
      ],
    },

    // ------------------------------------------------------------------ 8
    {
      id: "w13-08",
      title: "BOSS: Reviews with optimistic posting",
      difficulty: 4,
      prompt: `<p>Show the reviews for product 1 and let shoppers add one. New reviews should appear <b>instantly</b>, before the server confirms them, and disappear again if the request fails.</p>
<p><code>reviewsApi.js</code> is finished: <code>postReview(review)</code> waits like a real request and resolves with the saved review (with a new <code>id</code>), or rejects when the server is down.</p>
<ul>
<li>While loading, show <b>Loading reviews...</b>; then a <code>&lt;ul aria-label="Reviews"&gt;</code> with one <code>&lt;li&gt;</code> per review containing the author, the text and the rating as <b>(5/5)</b>. Load them with <code>fetchReviews(1)</code>.</li>
<li>A form with a <code>&lt;textarea&gt;</code> labelled <b>Your review</b>, a <code>&lt;select&gt;</code> labelled <b>Rating</b> (options 5 down to 1, default 5) and a <b>Post review</b> button. Empty or blank text is ignored.</li>
<li>On submit: immediately add the review (author <b>You</b>) to the list with the text <b>(sending...)</b> in its item, and clear the textarea.</li>
<li>When <code>postReview</code> succeeds, the item stays and <b>(sending...)</b> disappears.</li>
<li>When it fails, remove the item, show <b>Could not post your review.</b> in a <code>role="alert"</code> element, and put the text back in the textarea so nothing is lost.</li>
</ul>`,
      hint: [
        "Give the optimistic review a temporary id (<code>\"temp-\" + Date.now()</code>) and <code>pending: true</code>, and add it with a functional update.",
        "On success, replace the item with that temp id by the saved review. On failure, filter it out, set the error and call <code>setText(body)</code>.",
        "Alternative: React 19's <code>useOptimistic</code> shows the pending item while a transition runs, and drops it automatically when the transition ends.",
      ],
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";

export default function App() {
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    fetchReviews(1).then(setReviews);
  }, []);

  // TODO: the list, the form, optimistic add, rollback on failure
  return (
    <main className="mx-auto max-w-lg p-6">
      <h1 className="text-xl font-bold">Reviews</h1>
    </main>
  );
}
`,
        "reviewsApi.js": `import { fetchCategories } from "shopverse";

// A pretend endpoint: it waits like a real request and fails when the server is down.
export async function postReview(review) {
  await fetchCategories();
  return { ...review, id: Math.floor(Math.random() * 1000000000) };
}
`,
      },
      tests: `
const list = () => screen.getByRole("list", { name: "Reviews" });
const entries = () => within(list()).getAllByRole("listitem");
async function ready() {
  render(<App />);
  await waitFor(() => expect(entries()).toHaveLength(2));
}
test("loads the reviews for product 1", async () => {
  render(<App />);
  expect(screen.getByText("Loading reviews...")).toBeInTheDocument();
  await waitFor(() => expect(entries()).toHaveLength(2));
  expect(list()).toHaveTextContent("Best phone I have owned.");
  expect(entries()[0]).toHaveTextContent("Aarav");
  expect(entries()[0]).toHaveTextContent("(5/5)");
});
test("a new review appears immediately, marked as sending", async () => {
  await ready();
  api.setDelay(400);
  await user.type(screen.getByLabelText("Your review"), "Love the camera");
  await user.selectOptions(screen.getByLabelText("Rating"), "4");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  const item = within(list()).getByText(/Love the camera/).closest("li");
  expect(item).toHaveTextContent("(sending...)");
  expect(item).toHaveTextContent("You");
  expect(item).toHaveTextContent("(4/5)");
  expect(screen.getByLabelText("Your review")).toHaveValue("");
  await waitFor(() => expect(within(list()).getByText(/Love the camera/).closest("li")).not.toHaveTextContent("sending"), { timeout: 2500 });
  expect(entries()).toHaveLength(3);
});
test("a failed post is rolled back and the text restored", async () => {
  await ready();
  api.failNext("Server down");
  await user.type(screen.getByLabelText("Your review"), "Not saved");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not post your review.");
  await waitFor(() => expect(entries()).toHaveLength(2));
  expect(within(list()).queryByText(/Not saved/)).toBeNull();
  expect(screen.getByLabelText("Your review")).toHaveValue("Not saved");
});
test("blank reviews are ignored", async () => {
  await ready();
  await user.type(screen.getByLabelText("Your review"), "   ");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  expect(entries()).toHaveLength(2);
  expect(api.calls("fetchCategories")).toHaveLength(0);
});`,
      solutions: [
        {
          label: "manual optimistic update with rollback",
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";

const PRODUCT_ID = 1;

export default function App() {
  const [reviews, setReviews] = useState(null);
  const [text, setText] = useState("");
  const [rating, setRating] = useState("5");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    fetchReviews(PRODUCT_ID).then((list) => {
      if (!ignore) setReviews(list);
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    const review = { productId: PRODUCT_ID, author: "You", rating: Number(rating), text: body };
    const tempId = "temp-" + Date.now();

    // 1. show it right away
    setReviews((list) => [...list, { ...review, id: tempId, pending: true }]);
    setText("");
    setError("");
    try {
      // 2. swap in the saved version
      const saved = await postReview(review);
      setReviews((list) => list.map((r) => (r.id === tempId ? saved : r)));
    } catch {
      // 3. roll back and give the text back
      setReviews((list) => list.filter((r) => r.id !== tempId));
      setError("Could not post your review.");
      setText(body);
    }
  }

  return (
    <main className="mx-auto max-w-lg space-y-5 p-6">
      <h1 className="text-xl font-bold">Reviews</h1>
      {reviews === null ? (
        <p className="text-slate-500">Loading reviews...</p>
      ) : (
        <ul aria-label="Reviews" className="space-y-2">
          {reviews.map((r) => (
            <li key={r.id} className={"rounded-lg border p-3 " + (r.pending ? "opacity-60" : "")}>
              <b>{r.author}</b>: {r.text} <span className="text-sm text-slate-500">({r.rating}/5)</span>
              {r.pending && <span className="ml-2 text-xs text-slate-400">(sending...)</span>}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border p-4">
        <div>
          <label htmlFor="review" className="text-sm font-medium">Your review</label>
          <textarea id="review" value={text} onChange={(e) => setText(e.target.value)} rows={3} className="mt-1 block w-full rounded-lg border px-3 py-2" />
        </div>
        <div className="flex items-end justify-between">
          <div>
            <label htmlFor="rating" className="text-sm font-medium">Rating</label>
            <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)} className="mt-1 block rounded-lg border px-2 py-1">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={String(n)}>{n}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white">Post review</button>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      </form>
    </main>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState, type FormEvent } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";

const PRODUCT_ID = 1;

type Review = { id: number | string; productId: number; author: string; rating: number; text: string; pending?: boolean };

export default function App() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [text, setText] = useState<string>("");
  const [rating, setRating] = useState<string>("5");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let ignore = false;
    fetchReviews(PRODUCT_ID).then((list: Review[]) => {
      if (!ignore) setReviews(list);
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    const review = { productId: PRODUCT_ID, author: "You", rating: Number(rating), text: body };
    const tempId = "temp-" + Date.now();
    setReviews((list) => [...(list ?? []), { ...review, id: tempId, pending: true }]);
    setText("");
    setError("");
    try {
      const saved: Review = await postReview(review);
      setReviews((list) => (list ?? []).map((r) => (r.id === tempId ? saved : r)));
    } catch {
      setReviews((list) => (list ?? []).filter((r) => r.id !== tempId));
      setError("Could not post your review.");
      setText(body);
    }
  }

  return (
    <main className="mx-auto max-w-lg space-y-5 p-6">
      <h1 className="text-xl font-bold">Reviews</h1>
      {reviews === null ? (
        <p>Loading reviews...</p>
      ) : (
        <ul aria-label="Reviews" className="space-y-2">
          {reviews.map((r) => (
            <li key={r.id} className={"rounded-lg border p-3 " + (r.pending ? "opacity-60" : "")}>
              <b>{r.author}</b>: {r.text} ({r.rating}/5)
              {r.pending && <span className="ml-2 text-xs"> (sending...)</span>}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <label htmlFor="review" className="block text-sm font-medium">Your review</label>
        <textarea id="review" value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-lg border px-3 py-2" />
        <label htmlFor="rating" className="block text-sm font-medium">Rating</label>
        <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={String(n)}>{n}</option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-white">Post review</button>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      </form>
    </main>
  );
}
`,
          },
          note: "Three steps: show, confirm, or roll back. Every update is functional (<code>setReviews(list =&gt; …)</code>) because other changes can happen while the request is in flight.",
        },
        {
          label: "React 19 useOptimistic",
          files: {
            "App.jsx": `import { startTransition, useEffect, useOptimistic, useState } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";

export default function App() {
  const [reviews, setReviews] = useState(null);
  const [optimistic, addOptimistic] = useOptimistic(reviews || [], (list, draft) => [...list, draft]);
  const [text, setText] = useState("");
  const [rating, setRating] = useState("5");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReviews(1).then(setReviews);
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    const review = { productId: 1, author: "You", rating: Number(rating), text: body };
    setText("");
    setError("");
    startTransition(async () => {
      // shown only while this transition is running
      addOptimistic({ ...review, id: "temp", pending: true });
      try {
        const saved = await postReview(review);
        startTransition(() => setReviews((list) => [...list, saved]));
      } catch {
        startTransition(() => {
          setError("Could not post your review.");
          setText(body);
        });
      }
    });
  }

  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <h1 className="text-xl font-bold">Reviews</h1>
      {reviews === null ? (
        <p>Loading reviews...</p>
      ) : (
        <ul aria-label="Reviews">
          {optimistic.map((r) => (
            <li key={r.id}>
              {r.author}: {r.text} ({r.rating}/5){r.pending ? " (sending...)" : ""}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit}>
        <label htmlFor="review">Your review</label>
        <textarea id="review" value={text} onChange={(e) => setText(e.target.value)} />
        <label htmlFor="rating">Rating</label>
        <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)}>
          {["5", "4", "3", "2", "1"].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        <button type="submit">Post review</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </main>
  );
}
`,
          },
          note: "<code>useOptimistic</code> overlays the draft on the real list only while the transition is pending. When it ends, React shows the real state again: with the saved review on success, or without the draft on failure. No manual rollback needed.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";
export default function App() {
  const [reviews, setReviews] = useState(null);
  const [text, setText] = useState("");
  const [rating, setRating] = useState("5");
  const [error, setError] = useState("");
  useEffect(() => { fetchReviews(1).then(setReviews); }, []);
  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setReviews([...reviews, { id: "temp", author: "You", text, rating: Number(rating), pending: true }]);
    setText("");
    try {
      const saved = await postReview({ author: "You", text, rating: Number(rating) });
      setReviews([...reviews, saved]);
    } catch {
      setError("Could not post your review.");
    }
  }
  return (
    <main>
      {reviews === null ? <p>Loading reviews...</p> : <ul aria-label="Reviews">{reviews.map((r) => <li key={r.id}>{r.author}: {r.text} ({r.rating}/5){r.pending && " (sending...)"}</li>)}</ul>}
      <form onSubmit={handleSubmit}>
        <label htmlFor="r">Your review</label><textarea id="r" value={text} onChange={(e) => setText(e.target.value)} />
        <label htmlFor="s">Rating</label><select id="s" value={rating} onChange={(e) => setRating(e.target.value)}>{["5", "4", "3", "2", "1"].map((n) => <option key={n}>{n}</option>)}</select>
        <button type="submit">Post review</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </main>
  );
}
`,
          },
        },
      ],
      explain: "The trap forgets the rollback: when the post fails, the \"(sending...)\" review stays on screen forever and the shopper's text is gone. Optimistic UI is only honest if it can undo itself.",
    },
  ],
});
