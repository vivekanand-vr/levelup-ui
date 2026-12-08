import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w3-02",
  title: "Only one category",
  difficulty: 1,
  prompt: `<p><code>CategoryList</code> receives <code>items</code> and a <code>category</code>. Render a <code>&lt;ul&gt;</code> with an <code>&lt;li&gt;</code> (the product name) for the items <b>in that category only</b>.</p>
<p><code>App</code> shows the <b>Audio</b> products.</p>`,
  hint: "Call <code>items.filter((p) =&gt; p.category === category)</code> before mapping.",
  files: {
    "App.jsx": `import { products } from "shopverse";

export function CategoryList({ items, category }) {
  return (
    <ul>
      {items.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <CategoryList items={products} category="Audio" />;
}
`,
  },
  tests: `
const sample = [
  { id: 1, name: "Red pen", category: "Office" },
  { id: 2, name: "Desk lamp", category: "Home" },
  { id: 3, name: "Blue pen", category: "Office" },
];
test("App shows the 4 Audio products", () => {
  render(<App />);
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(4);
  expect(items[0]).toHaveTextContent("BassPro Headphones");
});
test("filters by the category prop", () => {
  render(<mod.CategoryList items={sample} category="Office" />);
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(items[1]).toHaveTextContent("Blue pen");
  expect(screen.queryByText("Desk lamp")).toBeNull();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { products } from "shopverse";

export function CategoryList({ items, category }) {
  const visible = items.filter((p) => p.category === category);
  return (
    <ul className="list-disc pl-6">
      {visible.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <CategoryList items={products} category="Audio" />;
}
`,
      },
      ts: {
        "App.tsx": `import { products } from "shopverse";

type Item = { id: number; name: string; category: string };

export function CategoryList({ items, category }: { items: Item[]; category: string }) {
  const visible = items.filter((p) => p.category === category);
  return (
    <ul className="list-disc pl-6">
      {visible.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <CategoryList items={products} category="Audio" />;
}
`,
      },
    },
    {
      label: "chained inline",
      files: {
        "App.jsx": `import { products } from "shopverse";

export function CategoryList({ items, category }) {
  return (
    <ul>
      {items
        .filter((p) => p.category === category)
        .map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
    </ul>
  );
}

export default function App() {
  return <CategoryList items={products} category="Audio" />;
}
`,
      },
      note: "Chaining inside the JSX is fine for short pipelines. A named variable reads better once there are several steps.",
    },
  ],
};
