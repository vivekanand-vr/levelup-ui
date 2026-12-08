import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-10",
  title: "Lifting state up",
  difficulty: 3,
  prompt: `<p><code>CategoryPicker</code> keeps the selected category in its own state, so <code>Summary</code> can't know about it. Lift the state into <code>App</code>:</p>
<ul>
<li>Make <code>CategoryPicker</code> controlled: props <code>categories</code>, <code>selected</code> and <code>onSelect(category)</code>. The selected button has <code>aria-pressed="true"</code>.</li>
<li><code>App</code> owns the selected category and passes it to both children. <code>Summary</code> then shows, for example, <b>Showing Audio (4)</b>: the category and how many ShopVerse products are in it.</li>
</ul>`,
  hint: [
    "In App: <code>const [selected, setSelected] = useState(null);</code>",
    "<code>&lt;CategoryPicker … selected={selected} onSelect={setSelected} /&gt;</code>",
    "Count: <code>products.filter((p) =&gt; p.category === selected).length</code>.",
  ],
  files: {
    "App.jsx": `import { categories } from "shopverse";
import CategoryPicker from "./CategoryPicker";
import Summary from "./Summary";

export default function App() {
  return (
    <div className="space-y-4 p-6">
      <CategoryPicker categories={categories} />
      <Summary category={null} count={0} />
    </div>
  );
}
`,
    "CategoryPicker.jsx": `import { useState } from "react";

export default function CategoryPicker({ categories }) {
  const [selected, setSelected] = useState(null);
  return (
    <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <button
          key={c}
          aria-pressed={selected === c}
          onClick={() => setSelected(c)}
          className={"rounded-full border px-3 py-1 text-sm " + (selected === c ? "border-blue-600 bg-blue-600 text-white" : "")}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
`,
    "Summary.jsx": `export default function Summary({ category, count }) {
  return <p className="text-slate-600">{category ? "Showing " + category + " (" + count + ")" : "Pick a category"}</p>;
}
`,
  },
  tests: `
import CategoryPicker from "./CategoryPicker";
test("App: picking a category updates the summary", async () => {
  render(<App />);
  expect(screen.getByText("Pick a category")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Audio" }));
  expect(screen.getByText("Showing Audio (4)")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Books" }));
  expect(screen.getByText("Showing Books (2)")).toBeInTheDocument();
});
test("App: the picked button is pressed", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Home" }));
  expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Audio" })).toHaveAttribute("aria-pressed", "false");
});
test("CategoryPicker is controlled: it reports clicks with onSelect", async () => {
  const onSelect = fn();
  render(<CategoryPicker categories={["Pens", "Lamps"]} selected={null} onSelect={onSelect} />);
  await user.click(screen.getByRole("button", { name: "Lamps" }));
  expect(onSelect).toHaveBeenCalledWith("Lamps");
});
test("CategoryPicker shows the selected prop", () => {
  render(<CategoryPicker categories={["Pens", "Lamps"]} selected="Pens" onSelect={fn()} />);
  expect(screen.getByRole("button", { name: "Pens" })).toHaveAttribute("aria-pressed", "true");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { categories, products } from "shopverse";
import CategoryPicker from "./CategoryPicker";
import Summary from "./Summary";

export default function App() {
  const [selected, setSelected] = useState(null);
  const count = products.filter((p) => p.category === selected).length;
  return (
    <div className="space-y-4 p-6">
      <CategoryPicker categories={categories} selected={selected} onSelect={setSelected} />
      <Summary category={selected} count={count} />
    </div>
  );
}
`,
        "CategoryPicker.jsx": `export default function CategoryPicker({ categories, selected, onSelect }) {
  return (
    <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <button
          key={c}
          aria-pressed={selected === c}
          onClick={() => onSelect(c)}
          className={"rounded-full border px-3 py-1 text-sm " + (selected === c ? "border-blue-600 bg-blue-600 text-white" : "")}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";
import { categories, products } from "shopverse";
import CategoryPicker from "./CategoryPicker";
import Summary from "./Summary";

export default function App() {
  const [selected, setSelected] = useState<string | null>(null);
  const count = products.filter((p) => p.category === selected).length;
  return (
    <div className="space-y-4 p-6">
      <CategoryPicker categories={categories} selected={selected} onSelect={setSelected} />
      <Summary category={selected} count={count} />
    </div>
  );
}
`,
        "CategoryPicker.tsx": `type Props = {
  categories: string[];
  selected: string | null;
  onSelect: (category: string) => void;
};

export default function CategoryPicker({ categories, selected, onSelect }: Props) {
  return (
    <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <button
          key={c}
          aria-pressed={selected === c}
          onClick={() => onSelect(c)}
          className={"rounded-full border px-3 py-1 text-sm " + (selected === c ? "border-blue-600 bg-blue-600 text-white" : "")}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
`,
      },
      note: "The picker no longer decides anything: it shows <code>selected</code> and calls <code>onSelect</code>. The single source of truth lives in <code>App</code>, so both children always agree. The count is derived, not stored.",
    },
  ],
};
