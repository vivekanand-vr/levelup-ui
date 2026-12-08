import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-09",
  title: "Search without extra state",
  difficulty: 2,
  prompt: `<p><code>SearchableList</code> receives <code>items</code> (products with <code>id</code> and <code>name</code>). Add a text field with <code>aria-label="Search"</code>.
Show only the items whose name contains the text (ignoring case) in a <code>&lt;ul&gt;</code>, and a paragraph <b>3 results</b> (or <b>1 result</b>).</p>
<p>Keep only the search text in state and compute the list during render. The tests also change the <code>items</code> prop after the first render, and the list must follow.</p>`,
  hint: [
    "<code>const visible = items.filter((p) =&gt; p.name.toLowerCase().includes(query.toLowerCase()));</code>",
    "Don't copy <code>items</code> into state: <code>useState(items)</code> ignores later prop changes.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function SearchableList({ items }) {
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(items);

  function handleChange(e) {
    setQuery(e.target.value);
    setVisible(items.filter((p) => p.name.toLowerCase().includes(e.target.value.toLowerCase())));
  }

  return (
    <div className="space-y-2 p-6">
      <input aria-label="Search" value={query} onChange={handleChange} className="rounded border px-2 py-1" />
      <ul>
        {visible.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <SearchableList items={products} />;
}
`,
  },
  tests: `
const { SearchableList } = mod;
const a = [{ id: 1, name: "Red Lamp" }, { id: 2, name: "Blue Lamp" }, { id: 3, name: "Rug" }];
test("filters as you type, ignoring case", async () => {
  render(<SearchableList items={a} />);
  await user.type(screen.getByLabelText("Search"), "LAMP");
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Red Lamp", "Blue Lamp"]);
  expect(screen.getByText("2 results")).toBeInTheDocument();
});
test("singular: 1 result", async () => {
  render(<SearchableList items={a} />);
  await user.type(screen.getByLabelText("Search"), "rug");
  expect(screen.getByText("1 result")).toBeInTheDocument();
});
test("follows new items from the parent", async () => {
  const { rerender } = render(<SearchableList items={a} />);
  rerender(<SearchableList items={[...a, { id: 4, name: "Green Lamp" }]} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  expect(screen.getByText("4 results")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function SearchableList({ items }) {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const visible = items.filter((p) => p.name.toLowerCase().includes(q));

  return (
    <div className="space-y-2 p-6">
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="rounded border px-2 py-1"
        placeholder="Search products"
      />
      <p className="text-sm text-slate-500">{visible.length} {visible.length === 1 ? "result" : "results"}</p>
      <ul>
        {visible.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <SearchableList items={products} />;
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";
import { products } from "shopverse";

type Item = { id: number; name: string };

export function SearchableList({ items }: { items: Item[] }) {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const visible = items.filter((p) => p.name.toLowerCase().includes(q));

  return (
    <div className="space-y-2 p-6">
      <input aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} className="rounded border px-2 py-1" />
      <p className="text-sm text-slate-500">{visible.length} {visible.length === 1 ? "result" : "results"}</p>
      <ul>
        {visible.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <SearchableList items={products} />;
}
`,
      },
      note: "One source of truth (the query) and one calculation. Filtering 24 items on every render is instant; World 10 covers what to do when a calculation really is expensive.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
export function SearchableList({ items }) {
  const [all] = useState(items);
  const [query, setQuery] = useState("");
  const visible = all.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div>
      <input aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p>{visible.length} {visible.length === 1 ? "result" : "results"}</p>
      <ul>{visible.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </div>
  );
}
export default function App() { return <SearchableList items={[]} />; }
`,
      },
    },
  ],
};
