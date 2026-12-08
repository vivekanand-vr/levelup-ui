import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w3-04",
  title: "Nothing found",
  difficulty: 1,
  prompt: `<p><code>SearchResults</code> gets a <code>results</code> array. If it's empty, render only a paragraph <b>No products found.</b> (no list).
Otherwise render a <code>&lt;ul&gt;</code> with an <code>&lt;li&gt;</code> per result name.</p>`,
  hint: "Start the component with <code>if (results.length === 0) return &lt;p&gt;No products found.&lt;/p&gt;;</code>",
  files: {
    "App.jsx": `export function SearchResults({ results }) {
  return (
    <ul>
      {results.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <SearchResults results={[]} />;
}
`,
  },
  tests: `
test("shows the empty message when there are no results", () => {
  render(<mod.SearchResults results={[]} />);
  expect(screen.getByText("No products found.")).toBeInTheDocument();
});
test("no list when there are no results", () => {
  render(<mod.SearchResults results={[]} />);
  expect(screen.queryByRole("list")).toBeNull();
});
test("shows the results when there are some", () => {
  render(<mod.SearchResults results={[{ id: 1, name: "Yoga Mat" }, { id: 2, name: "Air Fryer 5L" }]} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.queryByText("No products found.")).toBeNull();
});`,
  solutions: [
    {
      label: "early return",
      files: {
        "App.jsx": `export function SearchResults({ results }) {
  if (results.length === 0) {
    return <p className="text-slate-500">No products found.</p>;
  }
  return (
    <ul>
      {results.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <SearchResults results={[]} />;
}
`,
      },
      ts: {
        "App.tsx": `type Result = { id: number; name: string };

export function SearchResults({ results }: { results: Result[] }) {
  if (results.length === 0) {
    return <p className="text-slate-500">No products found.</p>;
  }
  return (
    <ul>
      {results.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <SearchResults results={[]} />;
}
`,
      },
      note: "Early returns keep the main JSX free of conditions. They're ideal for empty, loading and error states.",
    },
    {
      label: "ternary",
      files: {
        "App.jsx": `export function SearchResults({ results }) {
  return results.length ? (
    <ul>
      {results.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  ) : (
    <p>No products found.</p>
  );
}

export default function App() {
  return <SearchResults results={[]} />;
}
`,
      },
    },
  ],
};
