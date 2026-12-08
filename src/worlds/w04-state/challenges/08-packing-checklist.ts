import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-08",
  title: "Packing checklist",
  difficulty: 3,
  prompt: `<p>Build <code>Checklist</code> with a prop <code>initialItems</code>: an array of <code>{ id, label, packed }</code>. Render:</p>
<ul>
<li>for each item, a checkbox labelled with its <code>label</code>, checked when <code>packed</code>;</li>
<li>a paragraph <b>2 of 5 packed</b>;</li>
<li>a button <b>Clear packed</b> that removes every packed item.</li>
</ul>
<p>Update items immutably: the tests check that the objects in <code>initialItems</code> are never changed.</p>`,
  hint: [
    "Toggle: <code>items.map((it) =&gt; it.id === id ? { ...it, packed: !it.packed } : it)</code>.",
    "The summary is derived: <code>items.filter((it) =&gt; it.packed).length</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export function Checklist({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  return (
    <div className="space-y-2">
      {items.map((it) => (
        <label key={it.id} className="flex items-center gap-2">
          <input type="checkbox" checked={it.packed} readOnly />
          {it.label}
        </label>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Checklist
        initialItems={[
          { id: 1, label: "Passport", packed: true },
          { id: 2, label: "Charger", packed: false },
          { id: 3, label: "Headphones", packed: false },
        ]}
      />
    </div>
  );
}
`,
  },
  tests: `
const make = () => [
  { id: 1, label: "Passport", packed: true },
  { id: 2, label: "Charger", packed: false },
  { id: 3, label: "Headphones", packed: false },
];
test("shows each item as a checkbox", () => {
  render(<mod.Checklist initialItems={make()} />);
  expect(screen.getByLabelText("Passport")).toBeChecked();
  expect(screen.getByLabelText("Charger")).not.toBeChecked();
  expect(screen.getByText("1 of 3 packed")).toBeInTheDocument();
});
test("ticking items updates the summary", async () => {
  render(<mod.Checklist initialItems={make()} />);
  await user.click(screen.getByLabelText("Charger"));
  expect(screen.getByLabelText("Charger")).toBeChecked();
  expect(screen.getByText("2 of 3 packed")).toBeInTheDocument();
  await user.click(screen.getByLabelText("Passport"));
  expect(screen.getByText("1 of 3 packed")).toBeInTheDocument();
});
test("Clear packed removes the packed items", async () => {
  render(<mod.Checklist initialItems={make()} />);
  await user.click(screen.getByLabelText("Headphones"));
  await user.click(screen.getByRole("button", { name: "Clear packed" }));
  expect(screen.queryByLabelText("Passport")).toBeNull();
  expect(screen.queryByLabelText("Headphones")).toBeNull();
  expect(screen.getByLabelText("Charger")).toBeInTheDocument();
  expect(screen.getByText("0 of 1 packed")).toBeInTheDocument();
});
test("never changes the original objects", async () => {
  const original = make();
  render(<mod.Checklist initialItems={original} />);
  await user.click(screen.getByLabelText("Charger"));
  await user.click(screen.getByLabelText("Passport"));
  expect(original[1].packed).toBe(false);
  expect(original[0].packed).toBe(true);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export function Checklist({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const packed = items.filter((it) => it.packed).length;

  const toggle = (id) =>
    setItems(items.map((it) => (it.id === id ? { ...it, packed: !it.packed } : it)));
  const clearPacked = () => setItems(items.filter((it) => !it.packed));

  return (
    <div className="space-y-2">
      {items.map((it) => (
        <label key={it.id} className="flex items-center gap-2">
          <input type="checkbox" checked={it.packed} onChange={() => toggle(it.id)} />
          <span className={it.packed ? "text-slate-400 line-through" : ""}>{it.label}</span>
        </label>
      ))}
      <p className="text-sm text-slate-500">{packed} of {items.length} packed</p>
      <button onClick={clearPacked} className="rounded border px-3 py-1 text-sm">Clear packed</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Checklist
        initialItems={[
          { id: 1, label: "Passport", packed: true },
          { id: 2, label: "Charger", packed: false },
          { id: 3, label: "Headphones", packed: false },
        ]}
      />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type Item = { id: number; label: string; packed: boolean };

export function Checklist({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState<Item[]>(initialItems);
  const packed = items.filter((it) => it.packed).length;

  const toggle = (id: number) =>
    setItems(items.map((it) => (it.id === id ? { ...it, packed: !it.packed } : it)));
  const clearPacked = () => setItems(items.filter((it) => !it.packed));

  return (
    <div className="space-y-2">
      {items.map((it) => (
        <label key={it.id} className="flex items-center gap-2">
          <input type="checkbox" checked={it.packed} onChange={() => toggle(it.id)} />
          <span className={it.packed ? "text-slate-400 line-through" : ""}>{it.label}</span>
        </label>
      ))}
      <p className="text-sm text-slate-500">{packed} of {items.length} packed</p>
      <button onClick={clearPacked} className="rounded border px-3 py-1 text-sm">Clear packed</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Checklist
        initialItems={[
          { id: 1, label: "Passport", packed: true },
          { id: 2, label: "Charger", packed: false },
          { id: 3, label: "Headphones", packed: false },
        ]}
      />
    </div>
  );
}
`,
      },
      note: "<code>map</code> returns a new array where only the changed item is a new object; the others are reused as they are. Here copying <code>initialItems</code> into state is intended: it's only the starting list.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
export function Checklist({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const toggle = (id) => {
    const it = items.find((x) => x.id === id);
    it.packed = !it.packed;
    setItems([...items]);
  };
  return (
    <div>
      {items.map((it) => (
        <label key={it.id}><input type="checkbox" checked={it.packed} onChange={() => toggle(it.id)} />{it.label}</label>
      ))}
      <p>{items.filter((it) => it.packed).length} of {items.length} packed</p>
      <button onClick={() => setItems(items.filter((it) => !it.packed))}>Clear packed</button>
    </div>
  );
}
export default function App() { return <Checklist initialItems={[]} />; }
`,
      },
    },
  ],
  explain:
    "The trap that mutates <code>it.packed</code> and then copies the array looks like it works on screen. But it silently changed the parent's data, which causes bugs that are very hard to track down later.",
};
