import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w3-01",
  title: "The product list",
  difficulty: 1,
  prompt: `<p>Finish <code>ProductList</code>: render a <code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> per item in the <code>items</code> prop, showing the item's <code>name</code>.</p>
<p>Give every <code>&lt;li&gt;</code> a proper <code>key</code> (each item has a unique <code>id</code>). <code>App</code> passes all 24 ShopVerse products.</p>`,
  hint: ["<code>{items.map((p) =&gt; &lt;li key={p.id}&gt;{p.name}&lt;/li&gt;)}</code> inside the <code>&lt;ul&gt;</code>."],
  files: {
    "App.jsx": `import { products } from "shopverse";

export function ProductList({ items }) {
  // One <li> per item, showing item.name
  return (
    <ul>
      <li>{items[0].name}</li>
    </ul>
  );
}

export default function App() {
  return <ProductList items={products} />;
}
`,
  },
  tests: `
const sample = [{ id: 7, name: "Alpha" }, { id: 8, name: "Beta" }, { id: 9, name: "Gamma" }];
test("shows one list item per product", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem")).toHaveLength(24);
});
test("works for any list of items", () => {
  render(<mod.ProductList items={sample} />);
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(3);
  expect(items[0]).toHaveTextContent("Alpha");
  expect(items[2]).toHaveTextContent("Gamma");
});
test("every item has a key (no warning in the console)", () => {
  render(<mod.ProductList items={sample} />);
  expect(logs.some((l) => /unique "key"/.test(l.text))).toBe(false);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { products } from "shopverse";

export function ProductList({ items }) {
  return (
    <ul className="divide-y divide-slate-200">
      {items.map((p) => (
        <li key={p.id} className="px-4 py-2">{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <ProductList items={products} />;
}
`,
      },
      ts: {
        "App.tsx": `import { products } from "shopverse";

type Item = { id: number; name: string };

export function ProductList({ items }: { items: Item[] }) {
  return (
    <ul className="divide-y divide-slate-200">
      {items.map((p) => (
        <li key={p.id} className="px-4 py-2">{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <ProductList items={products} />;
}
`,
      },
      note: "The key comes from the data (<code>p.id</code>), so it stays the same for the same product whatever the order.",
    },
    {
      label: "build the rows first",
      files: {
        "App.jsx": `import { products } from "shopverse";

export function ProductList({ items }) {
  const rows = items.map((p) => <li key={p.id}>{p.name}</li>);
  return <ul>{rows}</ul>;
}

export default function App() {
  return <ProductList items={products} />;
}
`,
      },
      note: "An array of elements is a normal value: store it in a variable and render it later.",
    },
  ],
};
