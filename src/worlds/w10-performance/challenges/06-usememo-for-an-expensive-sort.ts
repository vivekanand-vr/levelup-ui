import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 6
export const challenge: Challenge = {
  id: "w10-06",
  title: "useMemo for an expensive sort",
  difficulty: 2,
  prompt: `<p>Sorting the catalog is expensive (imagine 50,000 products). Right now <code>sortProducts</code> runs on every render, even when you only click <b>Toggle dark</b>.</p>
<p>Make sure toggling dark mode doesn't sort again, while changing <b>Sort by</b> (<b>Name</b> or <b>Price</b>) still re-sorts. Keep <code>sortProducts</code> and its <code>console.log("sorting")</code> line. The wrapper (<code>data-testid="page"</code>) must still get the class <code>dark</code> when dark mode is on.</p>`,
  hint: "<code>const sorted = useMemo(() =&gt; sortProducts(products, sortBy), [sortBy]);</code>",
  files: {
    "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function sortProducts(list, sortBy) {
  console.log("sorting");
  return [...list].sort((a, b) =>
    sortBy === "price" ? a.price - b.price || a.id - b.id : a.name.localeCompare(b.name)
  );
}

export default function App() {
  const [sortBy, setSortBy] = useState("name");
  const [dark, setDark] = useState(false);
  const sorted = sortProducts(products, sortBy);

  return (
    <div data-testid="page" className={"space-y-3 p-6 " + (dark ? "dark bg-slate-900 text-white" : "")}>
      <div className="flex gap-3">
        <button onClick={() => setDark(!dark)} className="rounded-md border border-slate-300 px-3 py-1">Toggle dark</button>
        <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1 text-slate-900">
          <option value="name">Name</option>
          <option value="price">Price</option>
        </select>
      </div>
      <ol className="list-decimal pl-6">
        {sorted.slice(0, 5).map((p) => <li key={p.id}>{p.name}</li>)}
      </ol>
    </div>
  );
}
`,
  },
  tests: `
import { products } from "shopverse";
const sorts = () => logs.filter((l) => l.text === "sorting").length;
const firstItem = () => screen.getAllByRole("listitem")[0].textContent;

test("sorts by name at first", () => {
  render(<App />);
  const expected = [...products].sort((a, b) => a.name.localeCompare(b.name))[0].name;
  expect(firstItem()).toBe(expected);
});
test("toggling dark mode does not sort again", async () => {
  render(<App />);
  const before = sorts();
  await user.click(screen.getByRole("button", { name: "Toggle dark" }));
  await user.click(screen.getByRole("button", { name: "Toggle dark" }));
  await user.click(screen.getByRole("button", { name: "Toggle dark" }));
  expect(screen.getByTestId("page")).toHaveClass("dark");
  expect(sorts()).toBe(before);
});
test("changing Sort by re-sorts", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Sort by"), "price");
  expect(firstItem()).toBe("SQL for Beginners");
});`,
  solutions: [
    {
      label: "useMemo",
      files: {
        "App.jsx": `import { useState, useMemo } from "react";
import { products } from "shopverse";

export function sortProducts(list, sortBy) {
  console.log("sorting");
  return [...list].sort((a, b) =>
    sortBy === "price" ? a.price - b.price || a.id - b.id : a.name.localeCompare(b.name)
  );
}

export default function App() {
  const [sortBy, setSortBy] = useState("name");
  const [dark, setDark] = useState(false);
  const sorted = useMemo(() => sortProducts(products, sortBy), [sortBy]);

  return (
    <div data-testid="page" className={"space-y-3 p-6 " + (dark ? "dark bg-slate-900 text-white" : "")}>
      <div className="flex gap-3">
        <button onClick={() => setDark(!dark)} className="rounded-md border border-slate-300 px-3 py-1">Toggle dark</button>
        <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1 text-slate-900">
          <option value="name">Name</option>
          <option value="price">Price</option>
        </select>
      </div>
      <ol className="list-decimal pl-6">
        {sorted.slice(0, 5).map((p) => <li key={p.id}>{p.name}</li>)}
      </ol>
    </div>
  );
}
`,
      },
      note: "<code>products</code> is a module-level constant, so only <code>sortBy</code> needs to be a dependency. If the list came from props or state, it would belong in the array too.",
    },
    {
      label: "lift the theme into a wrapper",
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function sortProducts(list, sortBy) {
  console.log("sorting");
  return [...list].sort((a, b) =>
    sortBy === "price" ? a.price - b.price || a.id - b.id : a.name.localeCompare(b.name)
  );
}

function ThemeShell({ children }) {
  const [dark, setDark] = useState(false);
  return (
    <div data-testid="page" className={"space-y-3 p-6 " + (dark ? "dark bg-slate-900 text-white" : "")}>
      <button onClick={() => setDark(!dark)} className="rounded-md border border-slate-300 px-3 py-1">Toggle dark</button>
      {children}
    </div>
  );
}

function Catalog() {
  const [sortBy, setSortBy] = useState("name");
  const sorted = sortProducts(products, sortBy);
  return (
    <>
      <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}
        className="rounded-md border border-slate-300 px-2 py-1 text-slate-900">
        <option value="name">Name</option>
        <option value="price">Price</option>
      </select>
      <ol className="list-decimal pl-6">
        {sorted.slice(0, 5).map((p) => <li key={p.id}>{p.name}</li>)}
      </ol>
    </>
  );
}

export default function App() {
  return (
    <ThemeShell>
      <Catalog />
    </ThemeShell>
  );
}
`,
      },
      note: "No memoization at all: the theme state moved into a wrapper that receives the catalog as <code>children</code>, so toggling it never re-renders <code>Catalog</code>.",
    },
  ],
};
