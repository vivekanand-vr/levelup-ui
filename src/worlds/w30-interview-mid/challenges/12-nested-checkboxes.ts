import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-12",
  title: "Nested checkboxes",
  difficulty: 3,
  companies: ["Google", "Deutsche Telekom"],
  prompt: `<p>Write <code>CheckboxTree</code> in <code>CheckboxTree.jsx</code>. It takes <code>items</code>: nodes with <code>id</code>, <code>name</code> and, for groups, <code>children</code> (any depth). <code>onChange(ids)</code> receives the ticked <b>leaves</b>.</p>
<ul>
<li>Every node is a checkbox named by <code>name</code>; children are indented below their group.</li>
<li>Ticking a group ticks everything below it, unticking it clears everything below.</li>
<li>A group is ticked when all of its leaves are, and <b>indeterminate</b> when only some are. Clicking an indeterminate group ticks all of it.</li>
<li><code>onChange</code> gets the ids in the order of the tree.</li>
</ul>`,
  hint: [
    `Store only the ticked leaves. Every group's state is calculated from its leaves, so nothing can get out of sync.`,
    `<code>indeterminate</code> is a DOM property, not an attribute: set it through a ref.`,
  ],
  files: {
    "App.jsx": `import CheckboxTree from "./CheckboxTree";

const FILTERS = [
  {
    id: "electronics",
    name: "Electronics",
    children: [
      { id: "phones", name: "Phones" },
      { id: "audio", name: "Audio", children: [{ id: "headphones", name: "Headphones" }, { id: "speakers", name: "Speakers" }] },
    ],
  },
  { id: "books", name: "Books" },
];

export default function App({ onChange = (ids) => console.log(ids) }) {
  return (
    <main className="p-6">
      <CheckboxTree items={FILTERS} onChange={onChange} />
    </main>
  );
}
`,
    "CheckboxTree.jsx": `export default function CheckboxTree({ items, onChange }) {
  // TODO
  return items.map((item) => <p key={item.id}>{item.name}</p>);
}
`,
  },
  tests: `
const box = (name) => screen.getByRole("checkbox", { name });
const state = (name) => (box(name).indeterminate ? "some" : box(name).checked ? "all" : "none");
test("ticking a group ticks everything below it", async () => {
  const onChange = fn();
  render(<App onChange={onChange} />);
  expect(screen.getAllByRole("checkbox")).toHaveLength(6);
  await user.click(box("Electronics"));
  expect(["Electronics", "Phones", "Audio", "Headphones", "Speakers", "Books"].map(state)).toEqual(["all", "all", "all", "all", "all", "none"]);
  expect(onChange).toHaveBeenCalledWith(["phones", "headphones", "speakers"]);
});
test("groups follow their leaves, at every level", async () => {
  render(<App />);
  await user.click(box("Speakers"));
  expect(["Electronics", "Audio", "Headphones"].map(state)).toEqual(["some", "some", "none"]);
  await user.click(box("Headphones"));
  expect(["Electronics", "Audio"].map(state)).toEqual(["some", "all"]);
  await user.click(box("Phones"));
  expect(state("Electronics")).toBe("all");
  await user.click(box("Headphones"));
  expect(["Electronics", "Audio", "Phones"].map(state)).toEqual(["some", "some", "all"]);
});
test("clicking an indeterminate group ticks all of it, then clears it", async () => {
  const onChange = fn();
  render(<App onChange={onChange} />);
  await user.click(box("Speakers"));
  await user.click(box("Electronics"));
  expect(["Electronics", "Phones", "Audio", "Headphones"].map(state)).toEqual(["all", "all", "all", "all"]);
  await user.click(box("Electronics"));
  expect(["Electronics", "Phones", "Speakers"].map(state)).toEqual(["none", "none", "none"]);
  expect(onChange.mock.calls.at(-1)[0]).toEqual([]);
});`,
  solutions: [
    {
      label: "only the leaves are state",
      files: {
        "CheckboxTree.jsx": `import { useState } from "react";

const leavesOf = (node) => (node.children ? node.children.flatMap(leavesOf) : [node.id]);

function TreeNode({ node, ticked, onToggle }) {
  const leaves = leavesOf(node);
  const count = leaves.filter((id) => ticked.has(id)).length;
  const all = count === leaves.length;

  return (
    <li>
      <label className="flex items-center gap-2 py-0.5">
        <input
          type="checkbox"
          checked={all}
          ref={(el) => {
            if (el) el.indeterminate = count > 0 && !all;
          }}
          onChange={() => onToggle(leaves, !all)}
        />
        {node.name}
      </label>
      {node.children && (
        <ul className="ml-6">
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} ticked={ticked} onToggle={onToggle} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function CheckboxTree({ items, onChange }) {
  const [ticked, setTicked] = useState(new Set());

  function toggle(leaves, on) {
    const next = new Set(ticked);
    leaves.forEach((id) => (on ? next.add(id) : next.delete(id)));
    setTicked(next);
    onChange?.(items.flatMap(leavesOf).filter((id) => next.has(id)));
  }

  return (
    <ul>
      {items.map((node) => (
        <TreeNode key={node.id} node={node} ticked={ticked} onToggle={toggle} />
      ))}
    </ul>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "parents are not updated from below",
      files: {
        "CheckboxTree.jsx": `import { useState } from "react";
const ids = (n) => [n.id, ...(n.children || []).flatMap(ids)];
export default function CheckboxTree({ items, onChange }) {
  const [t, setT] = useState(new Set());
  const toggle = (n) => { const next = new Set(t); const on = !t.has(n.id); ids(n).forEach((i) => (on ? next.add(i) : next.delete(i))); setT(next); onChange?.([...next]); };
  const draw = (ns) => ns.map((n) => <div key={n.id}><label><input type="checkbox" checked={t.has(n.id)} onChange={() => toggle(n)} />{n.name}</label>{n.children && draw(n.children)}</div>);
  return draw(items);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the single source of truth. Storing a state per node means walking up and down the tree on every click, and that is where most attempts break.`,
};
