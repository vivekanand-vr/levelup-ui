import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-10",
  title: "Lift the filter up",
  difficulty: 3,
  prompt: `<p><code>CategoryFilter.jsx</code> keeps its own state, so <code>App</code> never learns which category was picked. Lift the state up:</p>
<ul>
<li><code>CategoryFilter</code> receives <code>value</code> and <code>onChange</code> props. It renders a <code>&lt;select&gt;</code> labelled <b>Category</b> with the option <b>All</b> followed by every category from <code>shopverse</code>. It shows <code>value</code> and calls <code>onChange</code> with the chosen <b>category name</b> (a string, not the event).</li>
<li><code>App</code> owns the state (start with <b>All</b>), shows <b>Showing 24 products</b> and a list item per matching product name.</li>
</ul>`,
  hint: [
    "Delete the <code>useState</code> in CategoryFilter and use the props instead.",
    "<code>onChange={(e) =&gt; onChange(e.target.value)}</code>",
    "In App: <code>&lt;CategoryFilter value={category} onChange={setCategory} /&gt;</code>",
  ],
  files: {
    "App.jsx": `import { products } from "shopverse";
import CategoryFilter from "./CategoryFilter";

export default function App() {
  return (
    <div className="p-6 space-y-3">
      <CategoryFilter />
      <p>Showing {products.length} products</p>
      <ul className="list-disc pl-5">
        {products.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
    "CategoryFilter.jsx": `import { useState } from "react";
import { categories } from "shopverse";

export default function CategoryFilter() {
  const [value, setValue] = useState("All");
  return (
    <label className="block">
      Category
      <select value={value} onChange={(e) => setValue(e.target.value)} className="ml-2 rounded border px-2 py-1">
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
`,
  },
  tests: `
import CategoryFilter from "./CategoryFilter";
test("CategoryFilter shows the value it is given", () => {
  render(<CategoryFilter value="Phones" onChange={() => {}} />);
  expect(screen.getByLabelText("Category")).toHaveValue("Phones");
});
test("CategoryFilter reports the chosen category name", async () => {
  const onChange = fn();
  render(<CategoryFilter value="Phones" onChange={onChange} />);
  await user.selectOptions(screen.getByLabelText("Category"), "Audio");
  expect(onChange).toHaveBeenCalledWith("Audio");
  expect(screen.getByLabelText("Category")).toHaveValue("Phones");
});
test("App filters the list", async () => {
  render(<App />);
  expect(screen.getByText("Showing 24 products")).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText("Category"), "Audio");
  expect(screen.getByText("Showing 4 products")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  await user.selectOptions(screen.getByLabelText("Category"), "All");
  expect(screen.getAllByRole("listitem")).toHaveLength(24);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";
import CategoryFilter from "./CategoryFilter";

export default function App() {
  const [category, setCategory] = useState("All");
  const shown = category === "All" ? products : products.filter((p) => p.category === category);
  return (
    <div className="p-6 space-y-3">
      <CategoryFilter value={category} onChange={setCategory} />
      <p>Showing {shown.length} products</p>
      <ul className="list-disc pl-5">
        {shown.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
        "CategoryFilter.jsx": `import { categories } from "shopverse";

export default function CategoryFilter({ value, onChange }) {
  return (
    <label className="block">
      Category
      <select value={value} onChange={(e) => onChange(e.target.value)} className="ml-2 rounded border px-2 py-1">
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";
import { products } from "shopverse";
import CategoryFilter from "./CategoryFilter";

type Product = { id: number; name: string; category: string };

export default function App() {
  const [category, setCategory] = useState<string>("All");
  const shown: Product[] = category === "All" ? products : products.filter((p: Product) => p.category === category);
  return (
    <div className="p-6 space-y-3">
      <CategoryFilter value={category} onChange={setCategory} />
      <p>Showing {shown.length} products</p>
      <ul className="list-disc pl-5">
        {shown.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
        "CategoryFilter.tsx": `import { categories } from "shopverse";

type Props = { value: string; onChange: (category: string) => void };

export default function CategoryFilter({ value, onChange }: Props) {
  return (
    <label className="block">
      Category
      <select value={value} onChange={(e) => onChange(e.target.value)} className="ml-2 rounded border px-2 py-1">
        <option>All</option>
        {categories.map((c: string) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
`,
      },
      note: "<code>setCategory</code> already has the shape <code>(value) =&gt; void</code>, so it can be passed straight in as <code>onChange</code>. In TypeScript the prop type <code>(category: string) =&gt; void</code> documents that contract.",
    },
  ],
  traps: [
    {
      files: {
        "CategoryFilter.jsx": `import { categories } from "shopverse";

export default function CategoryFilter({ value, onChange }) {
  return (
    <label className="block">
      Category
      <select value={value} onChange={onChange}>
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
`,
      },
    },
  ],
};
