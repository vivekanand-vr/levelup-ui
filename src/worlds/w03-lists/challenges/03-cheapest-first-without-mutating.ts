import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w3-03",
  title: "Cheapest first, without mutating",
  difficulty: 2,
  prompt: `<p><code>CheapestFirst</code> renders an <code>&lt;ol&gt;</code> of product names sorted by <code>price</code>, cheapest first. When two prices are equal, the smaller <code>id</code> comes first.</p>
<p>The starter sorts the <code>items</code> prop in place. That changes data the component doesn't own, and the tests pass a <b>frozen</b> array, where an in-place sort throws an error. Sort a copy instead.</p>`,
  hint: ["<code>[...items].sort(…)</code> sorts a copy.", "Comparator: <code>(a, b) =&gt; a.price - b.price || a.id - b.id</code>"],
  files: {
    "App.jsx": `import { products } from "shopverse";

export function CheapestFirst({ items }) {
  const sorted = items.sort((a, b) => a.price - b.price);
  return (
    <ol>
      {sorted.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ol>
  );
}

export default function App() {
  return <CheapestFirst items={[...products]} />;
}
`,
  },
  tests: `
const sample = Object.freeze([
  Object.freeze({ id: 3, name: "Lamp", price: 40 }),
  Object.freeze({ id: 1, name: "Pen", price: 2 }),
  Object.freeze({ id: 4, name: "Mug", price: 12 }),
  Object.freeze({ id: 2, name: "Pad", price: 12 }),
]);
test("sorts by price, cheapest first", () => {
  render(<mod.CheapestFirst items={sample} />);
  const names = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(names[0]).toBe("Pen");
  expect(names[3]).toBe("Lamp");
});
test("equal prices: smaller id first", () => {
  render(<mod.CheapestFirst items={sample} />);
  const names = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(names).toEqual(["Pen", "Pad", "Mug", "Lamp"]);
});
test("leaves the original array untouched", () => {
  const original = [{ id: 1, name: "B", price: 5 }, { id: 2, name: "A", price: 1 }];
  render(<mod.CheapestFirst items={original} />);
  expect(original.map((p) => p.name)).toEqual(["B", "A"]);
});
test("App starts with the cheapest ShopVerse product", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("SQL for Beginners");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { products } from "shopverse";

export function CheapestFirst({ items }) {
  const sorted = [...items].sort((a, b) => a.price - b.price || a.id - b.id);
  return (
    <ol className="list-decimal pl-6">
      {sorted.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ol>
  );
}

export default function App() {
  return <CheapestFirst items={products} />;
}
`,
      },
      ts: {
        "App.tsx": `import { products } from "shopverse";

type Item = { id: number; name: string; price: number };

export function CheapestFirst({ items }: { items: readonly Item[] }) {
  const sorted = [...items].sort((a, b) => a.price - b.price || a.id - b.id);
  return (
    <ol className="list-decimal pl-6">
      {sorted.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ol>
  );
}

export default function App() {
  return <CheapestFirst items={products} />;
}
`,
      },
      note: "<code>a.price - b.price || a.id - b.id</code>: when the prices are equal the first part is 0 (falsy), so the id comparison decides. In TypeScript, <code>readonly Item[]</code> even forbids calling <code>sort</code> on the prop directly.",
    },
    {
      label: "toSorted()",
      files: {
        "App.jsx": `import { products } from "shopverse";

export function CheapestFirst({ items }) {
  const sorted = items.toSorted((a, b) => a.price - b.price || a.id - b.id);
  return (
    <ol>
      {sorted.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ol>
  );
}

export default function App() {
  return <CheapestFirst items={products} />;
}
`,
      },
      note: "<code>toSorted</code> (ES2023) returns a sorted copy. It's supported in all current browsers.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export function CheapestFirst({ items }) {
  const sorted = items.sort((a, b) => a.price - b.price || a.id - b.id);
  return <ol>{sorted.map((p) => <li key={p.id}>{p.name}</li>)}</ol>;
}
export default function App() {
  return <CheapestFirst items={[]} />;
}
`,
      },
    },
  ],
};
