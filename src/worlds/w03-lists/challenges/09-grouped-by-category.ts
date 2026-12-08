import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w3-09",
  title: "Grouped by category",
  difficulty: 3,
  prompt: `<p><code>CategoryGroups</code> takes <code>items</code> and shows them grouped by <code>category</code>, in the order each category first appears.
For each category render an <code>&lt;h3&gt;</code> with the category name, <b>immediately followed by</b> a <code>&lt;ul&gt;</code> listing that category's product names.</p>`,
  hint: [
    "First build the groups: an object like <code>{ Phones: [...], Laptops: [...] }</code> keeps insertion order.",
    "Then <code>Object.entries(groups).map(([category, list]) =&gt; …)</code>. Use <code>&lt;Fragment key={category}&gt;</code> to return the h3 and the ul together.",
  ],
  files: {
    "App.jsx": `import { products } from "shopverse";

export function CategoryGroups({ items }) {
  return (
    <ul>
      {items.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

export default function App() {
  return <CategoryGroups items={products.slice(0, 10)} />;
}
`,
  },
  tests: `
const sample = [
  { id: 1, name: "Pen", category: "Office" },
  { id: 2, name: "Lamp", category: "Home" },
  { id: 3, name: "Stapler", category: "Office" },
  { id: 4, name: "Rug", category: "Home" },
  { id: 5, name: "Ball", category: "Sports" },
];
test("one h3 per category, in order of first appearance", () => {
  render(<mod.CategoryGroups items={sample} />);
  const heads = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
  expect(heads).toEqual(["Office", "Home", "Sports"]);
});
test("each heading is followed by a list of its products", () => {
  render(<mod.CategoryGroups items={sample} />);
  const office = screen.getByRole("heading", { name: "Office" });
  const list = office.nextElementSibling;
  expect(list.tagName).toBe("UL");
  expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Pen", "Stapler"]);
});
test("App groups the first 10 ShopVerse products", () => {
  render(<App />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Phones", "Laptops", "Audio"]);
});`,
  solutions: [
    {
      label: "object + keyed fragments",
      files: {
        "App.jsx": `import { Fragment } from "react";
import { products } from "shopverse";

export function CategoryGroups({ items }) {
  const groups = {};
  for (const p of items) {
    if (!groups[p.category]) groups[p.category] = [];
    groups[p.category].push(p);
  }
  return (
    <div className="p-6">
      {Object.entries(groups).map(([category, list]) => (
        <Fragment key={category}>
          <h3 className="mt-4 font-semibold">{category}</h3>
          <ul className="list-disc pl-6">
            {list.map((p) => (
              <li key={p.id}>{p.name}</li>
            ))}
          </ul>
        </Fragment>
      ))}
    </div>
  );
}

export default function App() {
  return <CategoryGroups items={products.slice(0, 10)} />;
}
`,
      },
      ts: {
        "App.tsx": `import { Fragment } from "react";
import { products } from "shopverse";

type Item = { id: number; name: string; category: string };

export function CategoryGroups({ items }: { items: Item[] }) {
  const groups: Record<string, Item[]> = {};
  for (const p of items) {
    if (!groups[p.category]) groups[p.category] = [];
    groups[p.category].push(p);
  }
  return (
    <div className="p-6">
      {Object.entries(groups).map(([category, list]) => (
        <Fragment key={category}>
          <h3 className="mt-4 font-semibold">{category}</h3>
          <ul className="list-disc pl-6">
            {list.map((p) => (
              <li key={p.id}>{p.name}</li>
            ))}
          </ul>
        </Fragment>
      ))}
    </div>
  );
}

export default function App() {
  return <CategoryGroups items={products.slice(0, 10)} />;
}
`,
      },
      note: "The group lives in a local object you just created, so pushing into it is fine: you're not mutating props or state.",
    },
    {
      label: "unique categories, then filter",
      files: {
        "App.jsx": `import { products } from "shopverse";

export function CategoryGroups({ items }) {
  const categories = [...new Set(items.map((p) => p.category))];
  return (
    <div className="p-6">
      {categories.map((category) => (
        <section key={category}>
          <h3 className="font-semibold">{category}</h3>
          <ul>
            {items
              .filter((p) => p.category === category)
              .map((p) => (
                <li key={p.id}>{p.name}</li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function App() {
  return <CategoryGroups items={products.slice(0, 10)} />;
}
`,
      },
      note: "A <code>Set</code> keeps the first occurrence of each category in order. Filtering once per category is simple; for big lists the one-pass grouping above is faster. Here a <code>&lt;section&gt;</code> wraps each group, so no fragment is needed.",
    },
  ],
};
