import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 2
export const challenge: Challenge = {
  id: "w10-02",
  title: "Move state down",
  difficulty: 2,
  prompt: `<p>Typing in the search box re-renders the whole product grid on every keystroke (open the Console tab and type to see <code>render ProductGrid</code> pile up).</p>
<p>Restructure the code so that typing in the <b>Search</b> box no longer re-renders <code>ProductGrid</code>. The box must still show <b>Searching for: …</b> with what was typed, and the grid must still be on the page. Keep the <code>console.log("render ProductGrid")</code> line.</p>`,
  hint: [
    'Only the input and the "Searching for" text use <code>query</code>.',
    "Move <code>query</code>, the input and that text into a new <code>SearchBox</code> component, and render <code>&lt;SearchBox /&gt;</code> next to <code>&lt;ProductGrid /&gt;</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function ProductGrid() {
  console.log("render ProductGrid");
  return (
    <ul className="grid grid-cols-2 gap-2">
      {products.slice(0, 6).map((p) => (
        <li key={p.id} className="rounded-lg border border-slate-200 p-3">{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  return (
    <div className="space-y-4 p-6">
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      <p className="text-sm text-slate-500">Searching for: {query}</p>
      <ProductGrid />
    </div>
  );
}
`,
  },
  tests: `
const gridRenders = () => logs.filter((l) => l.text === "render ProductGrid").length;
test("the search box still works", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search"), "air");
  expect(screen.getByText("Searching for: air")).toBeInTheDocument();
});
test("the grid is still shown", () => {
  render(<App />);
  expect(screen.getByText("Nova X1 Smartphone")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(6);
});
test("typing does not re-render ProductGrid", async () => {
  render(<App />);
  expect(gridRenders()).toBe(1);
  await user.type(screen.getByLabelText("Search"), "air");
  expect(gridRenders()).toBe(1);
});`,
  solutions: [
    {
      label: "move state down",
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function ProductGrid() {
  console.log("render ProductGrid");
  return (
    <ul className="grid grid-cols-2 gap-2">
      {products.slice(0, 6).map((p) => (
        <li key={p.id} className="rounded-lg border border-slate-200 p-3">{p.name}</li>
      ))}
    </ul>
  );
}

function SearchBox() {
  const [query, setQuery] = useState("");
  return (
    <>
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      <p className="text-sm text-slate-500">Searching for: {query}</p>
    </>
  );
}

export default function App() {
  return (
    <div className="space-y-4 p-6">
      <SearchBox />
      <ProductGrid />
    </div>
  );
}
`,
      },
      note: "Now the state lives in <code>SearchBox</code>, so a keystroke re-renders only <code>SearchBox</code>. <code>App</code> has no state and never re-renders. No memo needed.",
    },
    {
      label: "React.memo",
      files: {
        "App.jsx": `import { useState, memo } from "react";
import { products } from "shopverse";

export const ProductGrid = memo(function ProductGrid() {
  console.log("render ProductGrid");
  return (
    <ul className="grid grid-cols-2 gap-2">
      {products.slice(0, 6).map((p) => (
        <li key={p.id} className="rounded-lg border border-slate-200 p-3">{p.name}</li>
      ))}
    </ul>
  );
});

export default function App() {
  const [query, setQuery] = useState("");
  return (
    <div className="space-y-4 p-6">
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      <p className="text-sm text-slate-500">Searching for: {query}</p>
      <ProductGrid />
    </div>
  );
}
`,
      },
      note: "Also passes: the grid has no props, so memo always skips it. It works, but the structural fix is simpler and keeps working if someone later passes an inline prop.",
    },
  ],
};
