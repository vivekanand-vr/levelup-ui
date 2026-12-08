import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 7
export const challenge: Challenge = {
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
};
