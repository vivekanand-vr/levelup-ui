import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-02",
  title: "Deferred search",
  difficulty: 2,
  prompt: `<p>Build a product search:</p>
<ul>
<li>A controlled input labelled <b>Search products</b>.</li>
<li>Below it, <code>&lt;ul aria-label="Results"&gt;</code> listing the names of all <code>products</code> (from <code>shopverse</code>) whose name contains the text, ignoring case. An empty search shows all 24.</li>
<li>When nothing matches, show <b>No matches</b> instead of the list.</li>
<li>Filter with a <b>deferred</b> copy of the query (<code>useDeferredValue</code>), and give the list the class <code>opacity-50</code> while it's stale.</li>
</ul>`,
  hint: [
    "<code>const deferredQuery = useDeferredValue(query);</code> and filter with <code>deferredQuery</code>.",
    "<code>const stale = query !== deferredQuery;</code>",
  ],
  files: {
    "App.jsx": `import { useDeferredValue, useMemo, useState } from "react";
import { products } from "shopverse";

export default function App() {
  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="block text-sm font-medium">
        Search products
        <input className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <ul aria-label="Results">
        {products.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
  },
  tests: `
test("shows every product with an empty search", () => {
  render(<App />);
  expect(within(screen.getByRole("list", { name: "Results" })).getAllByRole("listitem")).toHaveLength(24);
});
test("filters by name, ignoring case", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search products"), "AIR");
  await waitFor(() => expect(within(screen.getByRole("list", { name: "Results" })).getAllByRole("listitem")).toHaveLength(3));
  expect(screen.getByText("AirBuds Wireless")).toBeInTheDocument();
  expect(screen.getByText("Air Fryer 5L")).toBeInTheDocument();
  expect(screen.getByText("Ergo Office Chair")).toBeInTheDocument();
  expect(screen.getByLabelText("Search products")).toHaveValue("AIR");
});
test("shows No matches when nothing matches", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search products"), "zzz");
  expect(await screen.findByText("No matches")).toBeInTheDocument();
  expect(screen.queryByRole("list", { name: "Results" })).toBeNull();
});
test("clearing the search shows everything again", async () => {
  render(<App />);
  const input = screen.getByLabelText("Search products");
  await user.type(input, "yoga");
  await waitFor(() => expect(within(screen.getByRole("list", { name: "Results" })).getAllByRole("listitem")).toHaveLength(1));
  await user.clear(input);
  await waitFor(() => expect(within(screen.getByRole("list", { name: "Results" })).getAllByRole("listitem")).toHaveLength(24));
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useDeferredValue, useMemo, useState } from "react";
import { products } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const results = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(deferredQuery.toLowerCase())),
    [deferredQuery]
  );
  const stale = query !== deferredQuery;

  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="block text-sm font-medium">
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      {results.length === 0 ? (
        <p className="text-slate-500">No matches</p>
      ) : (
        <ul aria-label="Results" className={stale ? "opacity-50" : ""}>
          {results.map((p) => <li key={p.id}>{p.name}</li>)}
        </ul>
      )}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useDeferredValue, useMemo, useState } from "react";
import { products } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const results = useMemo(
    () => products.filter((p: { name: string }) => p.name.toLowerCase().includes(deferredQuery.toLowerCase())),
    [deferredQuery]
  );
  const stale = query !== deferredQuery;

  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="block text-sm font-medium">
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      {results.length === 0 ? (
        <p className="text-slate-500">No matches</p>
      ) : (
        <ul aria-label="Results" className={stale ? "opacity-50" : ""}>
          {results.map((p: { id: number; name: string }) => <li key={p.id}>{p.name}</li>)}
        </ul>
      )}
    </div>
  );
}
`,
      },
      note: "The input always uses the latest <code>query</code>, so typing never lags; the list uses <code>deferredQuery</code>, which React may hold back while it's busy.",
    },
    {
      label: "without deferring",
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const results = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="p-6">
      <label>
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {results.length ? (
        <ul aria-label="Results">{results.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      ) : (
        <p>No matches</p>
      )}
    </div>
  );
}
`,
      },
      note: "With 24 products this is just as fast. <code>useDeferredValue</code> pays off when the filtered list is large or each row is expensive to render; with a short list, keep it simple.",
    },
  ],
};
