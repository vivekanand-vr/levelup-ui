import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-09",
  title: "Live product search",
  difficulty: 2,
  prompt: `<p>Import <code>products</code> from <code>"shopverse"</code>. Show an input labelled <b>Search products</b> and a list (<code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> per product name) that filters <b>as you type</b>: keep products whose name contains the text, ignoring upper/lower case.</p>
<p>When nothing matches, show <b>No products match</b> instead of the list.</p>`,
  hint: [
    "Filtering is derived data: <code>products.filter((p) =&gt; p.name.toLowerCase().includes(query.toLowerCase()))</code> on every render.",
    "No extra state is needed for the results.",
  ],
  files: {
    "App.jsx": `import { products } from "shopverse";

export default function App() {
  return (
    <div className="p-6 space-y-3">
      <label className="block">Search products <input className="ml-2 rounded border px-2 py-1" /></label>
      <ul className="list-disc pl-5">
        {products.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
  },
  tests: `
test("shows every product at first", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem")).toHaveLength(24);
});
test("filters as you type, ignoring case", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search products"), "NOVA");
  const items = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(items).toEqual(["Nova X1 Smartphone", "Nova X1 Pro"]);
});
test("shows a message when nothing matches", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search products"), "zzz");
  expect(screen.getByText("No products match")).toBeInTheDocument();
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const results = products.filter((p) => p.name.toLowerCase().includes(q));

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      {results.length === 0 ? (
        <p className="text-slate-500">No products match</p>
      ) : (
        <ul className="list-disc pl-5">
          {results.map((p) => <li key={p.id}>{p.name}</li>)}
        </ul>
      )}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";
import { products } from "shopverse";

type Product = { id: number; name: string };

export default function App() {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const results: Product[] = products.filter((p: Product) => p.name.toLowerCase().includes(q));

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      {results.length === 0 ? (
        <p className="text-slate-500">No products match</p>
      ) : (
        <ul className="list-disc pl-5">
          {results.map((p) => <li key={p.id}>{p.name}</li>)}
        </ul>
      )}
    </div>
  );
}
`,
      },
      note: "The results are computed from <code>query</code> during render. Storing them in a second state would mean keeping two things in sync by hand, which is a classic source of bugs.",
    },
    {
      label: "early return for the empty case",
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

function Results({ items }) {
  if (items.length === 0) return <p>No products match</p>;
  return <ul className="list-disc pl-5">{items.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;
}

export default function App() {
  const [query, setQuery] = useState("");
  const results = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="p-6 space-y-3">
      <label className="block">Search products <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" /></label>
      <Results items={results} />
    </div>
  );
}
`,
      },
      note: "Splitting the results into their own component keeps the conditional out of the main JSX.",
    },
  ],
};
