import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-04",
  title: "File explorer",
  difficulty: 3,
  companies: ["Atlassian", "PayPal", "Amazon", "Microsoft", "Swiggy", "Kotak", "MakeMyTrip"],
  prompt: `<p>Write <code>FileExplorer</code> in <code>FileExplorer.jsx</code>. It takes <code>data</code>, an array of nodes: a folder has <code>children</code>, a file does not.</p>
<ul>
<li>Folders are buttons named by the folder, with <code>aria-expanded</code>. All start closed; clicking toggles one.</li>
<li>Files are shown as plain text (not buttons). Children are indented below their folder, at any depth.</li>
<li>Within a folder, folders come first, then files, each in alphabetical order. Do not change <code>data</code>.</li>
<li>Each folder remembers whether it was open, even while a folder above it is closed.</li>
</ul>`,
  hint: [
    `Write a <code>Node</code> component that renders itself for every child.`,
    `State inside <code>Node</code> is lost when its parent stops rendering it. Keep the open ids at the top instead.`,
  ],
  files: {
    "App.jsx": `import FileExplorer from "./FileExplorer";

const PROJECT = [
  { id: 1, name: "README.md" },
  {
    id: 2,
    name: "src",
    children: [
      { id: 3, name: "main.jsx" },
      { id: 4, name: "components", children: [{ id: 5, name: "Card.jsx" }, { id: 6, name: "Button.jsx" }] },
    ],
  },
  { id: 7, name: "public", children: [{ id: 8, name: "logo.svg" }] },
];

export default function App() {
  return (
    <main className="p-6">
      <FileExplorer data={PROJECT} />
    </main>
  );
}
`,
    "FileExplorer.jsx": `export default function FileExplorer({ data }) {
  // TODO
  return <p>{data.length} items</p>;
}
`,
  },
  tests: `
import FileExplorer from "./FileExplorer";
const folder = (name) => screen.getByRole("button", { name });
const inOrder = (container, names) => { const all = [...container.querySelectorAll("*")].filter((e) => names.includes(e.textContent.trim()) && ![...e.children].some((c) => names.includes(c.textContent.trim()))); return all.map((e) => e.textContent.trim()); };
test("starts closed, folders first", () => {
  const { container } = render(<App />);
  expect(folder("src")).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("main.jsx")).toBeNull();
  expect(inOrder(container, ["README.md", "src", "public"])).toEqual(["public", "src", "README.md"]);
});
test("opens at any depth, sorted", async () => {
  const { container } = render(<App />);
  await user.click(folder("src"));
  expect(folder("src")).toHaveAttribute("aria-expanded", "true");
  await user.click(folder("components"));
  expect(inOrder(container, ["Button.jsx", "Card.jsx", "main.jsx", "components"])).toEqual(["components", "Button.jsx", "Card.jsx", "main.jsx"]);
  expect(screen.queryByRole("button", { name: "Card.jsx" })).toBeNull();
});
test("remembers open folders inside a closed one", async () => {
  render(<App />);
  await user.click(folder("src"));
  await user.click(folder("components"));
  await user.click(folder("src"));
  expect(screen.queryByText("Card.jsx")).toBeNull();
  await user.click(folder("src"));
  expect(screen.getByText("Card.jsx")).toBeInTheDocument();
});
test("does not change the data", () => {
  const data = [{ id: 1, name: "b" }, { id: 2, name: "a" }];
  render(<FileExplorer data={data} />);
  expect(data.map((d) => d.name)).toEqual(["b", "a"]);
});`,
  followUps: [
    {
      title: "Create, rename, delete",
      prompt: `<p>Every item gets a button <b>Delete</b> + its name and a button <b>Rename</b> + its name; every folder also gets <b>New file in</b> + its name.</p>
<ul>
<li><b>New file in src</b> opens the folder and shows a text box labelled <b>New name</b>; <b>Rename</b> shows the same box filled with the current name. Enter saves the trimmed name, Escape or an empty name cancels.</li>
<li>Deleting a folder deletes what is in it.</li>
</ul>`,
      tests: `
const press = (name) => user.click(screen.getByRole("button", { name }));
test("creates a file in a folder and opens it", async () => {
  render(<App />);
  await press("New file in public");
  await user.type(screen.getByLabelText("New name"), " robots.txt {Enter}");
  expect(screen.getByText("robots.txt")).toBeInTheDocument();
  expect(screen.getByText("logo.svg")).toBeInTheDocument();
  expect(screen.queryByLabelText("New name")).toBeNull();
});
test("renames, and Escape cancels", async () => {
  render(<App />);
  await press("Rename README.md");
  const box = screen.getByLabelText("New name");
  expect(box).toHaveValue("README.md");
  await user.clear(box);
  await user.type(box, "NOTES.md{Enter}");
  expect(screen.getByText("NOTES.md")).toBeInTheDocument();
  await press("Rename src");
  await user.type(screen.getByLabelText("New name"), "xx{Escape}");
  expect(folder("src")).toBeInTheDocument();
});
test("deletes a nested folder with its files", async () => {
  render(<App />);
  await press("src");
  await press("components");
  await press("Delete components");
  expect(screen.queryByText("Card.jsx")).toBeNull();
  expect(screen.getByText("main.jsx")).toBeInTheDocument();
});`,
    },
  ],
  solutions: [
    {
      label: "a recursive component and pure tree functions",
      files: {
        "tree.js": `/** Folders first, then by name. Returns a new array. */
export const sorted = (nodes) => nodes.toSorted((a, b) => !!b.children - !!a.children || a.name.localeCompare(b.name));

/** Replace the node with this id by fn(node); null removes it. Untouched branches keep their identity. */
export function updateNode(nodes, id, fn) {
  return nodes.flatMap((node) => {
    if (node.id === id) return fn(node) ?? [];
    return node.children ? { ...node, children: updateNode(node.children, id, fn) } : node;
  });
}
`,
        "FileExplorer.jsx": `import { useState } from "react";
import { sorted, updateNode } from "./tree";

function NameBox({ initial = "", onSave, onCancel }) {
  return (
    <input
      autoFocus
      aria-label="New name"
      defaultValue={initial}
      onKeyDown={(e) => {
        const name = e.target.value.trim();
        if (e.key === "Escape" || (e.key === "Enter" && !name)) onCancel();
        else if (e.key === "Enter") onSave(name);
      }}
      className="rounded border px-1"
    />
  );
}

function Node({ node, ui }) {
  const isFolder = !!node.children;
  const open = isFolder && ui.openIds.has(node.id);
  const { editing } = ui;

  return (
    <li>
      <div className="group flex items-center gap-2 py-0.5">
        {editing?.id === node.id && editing.type === "rename" ? (
          <NameBox initial={node.name} onSave={(name) => ui.rename(node.id, name)} onCancel={ui.stopEditing} />
        ) : isFolder ? (
          <button aria-expanded={open} aria-label={node.name} onClick={() => ui.toggle(node.id)} className="font-medium">
            <span aria-hidden="true">{open ? "▾ " : "▸ "}</span>
            <span>{node.name}</span>
          </button>
        ) : (
          <span className="pl-4">{node.name}</span>
        )}
        <span className="flex gap-1 text-xs text-slate-500">
          {isFolder && (
            <button aria-label={\`New file in \${node.name}\`} onClick={() => ui.startCreate(node.id)}>
              +
            </button>
          )}
          <button aria-label={\`Rename \${node.name}\`} onClick={() => ui.startRename(node.id)}>
            ✎
          </button>
          <button aria-label={\`Delete \${node.name}\`} onClick={() => ui.remove(node.id)}>
            ✕
          </button>
        </span>
      </div>
      {open && (
        <ul className="ml-3 border-l pl-3">
          {editing?.id === node.id && editing.type === "create" && (
            <li>
              <NameBox onSave={(name) => ui.create(node.id, name)} onCancel={ui.stopEditing} />
            </li>
          )}
          {sorted(node.children).map((child) => (
            <Node key={child.id} node={child} ui={ui} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function FileExplorer({ data }) {
  const [nodes, setNodes] = useState(data);
  const [openIds, setOpenIds] = useState(new Set());
  const [editing, setEditing] = useState(null); // { type: "create" | "rename", id }
  const stopEditing = () => setEditing(null);

  const ui = {
    openIds,
    editing,
    stopEditing,
    toggle: (id) => setOpenIds((prev) => (prev.has(id) ? new Set([...prev].filter((x) => x !== id)) : new Set(prev).add(id))),
    startRename: (id) => setEditing({ type: "rename", id }),
    startCreate(id) {
      setOpenIds((prev) => new Set(prev).add(id));
      setEditing({ type: "create", id });
    },
    create(id, name) {
      const file = { id: \`new-\${Date.now()}-\${Math.random()}\`, name };
      setNodes((prev) => updateNode(prev, id, (folder) => ({ ...folder, children: [...folder.children, file] })));
      stopEditing();
    },
    rename(id, name) {
      setNodes((prev) => updateNode(prev, id, (node) => ({ ...node, name })));
      stopEditing();
    },
    remove: (id) => setNodes((prev) => updateNode(prev, id, () => null)),
  };

  return (
    <ul className="font-mono text-sm">
      {sorted(nodes).map((node) => (
        <Node key={node.id} node={node} ui={ui} />
      ))}
    </ul>
  );
}
`,
      },
      note: `For very large trees, store nodes flat: <code>{ [id]: { name, childIds } }</code>. Renaming then touches one entry, and lazy loading a folder only adds entries.`,
    },
  ],
  traps: [
    {
      label: "open state lives inside each node",
      files: {
        "FileExplorer.jsx": `import { useState } from "react";
function Node({ node }) {
  const [open, setOpen] = useState(false);
  if (!node.children) return <li><span>{node.name}</span></li>;
  return <li><button aria-expanded={open} onClick={() => setOpen(!open)}>{node.name}</button>{open && <List nodes={node.children} />}</li>;
}
const List = ({ nodes }) => <ul>{[...nodes].sort((a, b) => !!b.children - !!a.children || a.name.localeCompare(b.name)).map((n) => <Node key={n.id} node={n} />)}</ul>;
export default function FileExplorer({ data }) { return <List nodes={data} />; }
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> recursion without fuss, and tree updates as small pure functions. PayPal's version added create, rename and delete; the state you chose for the first part decides how hard that is.`,
};
