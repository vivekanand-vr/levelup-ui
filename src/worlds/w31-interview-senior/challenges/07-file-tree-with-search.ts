import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-07",
  title: "File tree with search",
  difficulty: 3,
  companies: ["Uber"],
  prompt: `<p>Write <code>FileTree</code> in <code>FileTree.jsx</code>: an editor's sidebar. It takes <code>nodes</code>; a folder has <code>children</code>.</p>
<ul>
<li>Folders are buttons with <code>aria-expanded</code>, closed at first. Files are plain text.</li>
<li>A search box labelled <b>Search files</b> shows only the files whose name contains the text (any case), with their parent folders opened. The matching part of the name is inside a <code>&lt;mark&gt;</code>.</li>
<li>A folder whose own name matches is shown too, marked and closed (unless something inside it matches as well). Opening it then shows everything in it.</li>
<li>Show <b>3 matches</b> (or <b>1 match</b>, <b>No matches</b>), counting files and folders. Without a search text there is no count.</li>
<li>Clearing the search brings back exactly the folders that were open before.</li>
</ul>`,
  hint: [
    `Do not touch the open folders when searching. The search calculates its own result: which nodes match, and which folders have a match inside.`,
    `Walk the tree once and collect both in sets. Then rendering only looks things up.`,
  ],
  files: {
    "App.jsx": `import FileTree from "./FileTree";

const NODES = [
  {
    id: 1,
    name: "src",
    children: [
      { id: 2, name: "App.jsx" },
      { id: 3, name: "cart", children: [{ id: 4, name: "Cart.jsx" }, { id: 5, name: "useTotals.js" }] },
      { id: 6, name: "forms", children: [{ id: 7, name: "Address.jsx" }] },
    ],
  },
  { id: 8, name: "docs", children: [{ id: 9, name: "cart.md" }] },
  { id: 10, name: "package.json" },
];

export default function App() {
  return <FileTree nodes={NODES} />;
}
`,
    "FileTree.jsx": `export default function FileTree({ nodes }) {
  // TODO
  return <input aria-label="Search files" />;
}
`,
  },
  tests: `
const NAMES = ["src", "App.jsx", "cart", "Cart.jsx", "useTotals.js", "forms", "Address.jsx", "docs", "cart.md", "package.json"];
const shown = () => screen.queryAllByRole("listitem").map((l) => (l.querySelector("button, [data-file]") ?? l.firstElementChild ?? l).textContent.replace(/^[^\\w]+/, "").trim()).filter((t) => NAMES.includes(t));
const folder = (name) => screen.getByRole("button", { name });
const expanded = (name) => folder(name).getAttribute("aria-expanded");
const search = async (text) => { const b = screen.getByLabelText("Search files"); await user.clear(b); if (text) await user.type(b, text); };
const marks = () => [...document.querySelectorAll("mark")].map((m) => m.textContent);
test("opens and closes folders", async () => {
  render(<App />);
  expect(shown()).toEqual(["src", "docs", "package.json"]);
  await user.click(folder("src"));
  await user.click(folder("forms"));
  expect(screen.getByText("Address.jsx")).toBeInTheDocument();
  await user.click(folder("src"));
  expect(screen.queryByText("Address.jsx")).toBeNull();
});
test("search opens the parents of a match and marks it", async () => {
  render(<App />);
  await search("ADDR");
  expect(shown()).toEqual(["src", "forms", "Address.jsx"]);
  expect(expanded("forms")).toBe("true");
  expect(marks()).toEqual(["Addr"]);
  expect(screen.getByText("1 match")).toBeInTheDocument();
});
test("folders match too", async () => {
  render(<App />);
  await search("form");
  expect(shown()).toEqual(["src", "forms"]);
  expect(expanded("forms")).toBe("false");
  await user.click(folder("forms"));
  expect(screen.getByText("Address.jsx")).toBeInTheDocument();
  await search("cart");
  expect(shown()).toEqual(["src", "cart", "Cart.jsx", "docs", "cart.md"]);
  expect(marks()).toEqual(["cart", "Cart", "cart"]);
  expect(screen.getByText("3 matches")).toBeInTheDocument();
});
test("clearing brings the open folders back", async () => {
  render(<App />);
  await user.click(folder("src"));
  await search("cart");
  await search("zzz");
  expect(screen.getByText("No matches")).toBeInTheDocument();
  await search("");
  expect(shown()).toEqual(["src", "App.jsx", "cart", "forms", "docs", "package.json"]);
  expect(expanded("cart")).toBe("false");
  expect(screen.queryByText(/match/)).toBeNull();
});`,
  followUps: [
    {
      title: "Ten thousand files",
      prompt: `<p>The search must stay fast with a large tree. Typing a letter may visit every node <b>once</b>, not once per level or per visible row. (The tests count how often <code>children</code> is read.)</p>`,
      tests: `
import FileTree from "./FileTree";
test("a search reads every folder only a few times", async () => {
  let reads = 0;
  const make = (depth, path) => { const node = { id: path, name: "dir-" + path }; const children = depth ? Array.from({ length: 4 }, (_, i) => make(depth - 1, path + i)) : [{ id: path + "f", name: "file-" + path }]; Object.defineProperty(node, "children", { get() { reads++; return children; }, enumerable: true }); return node; };
  render(<FileTree nodes={[make(4, "0")]} />);
  reads = 0;
  fireEvent.change(screen.getByLabelText("Search files"), { target: { value: "file-00000" } });
  await screen.findByText("1 match");
  expect(reads).toBeLessThan(341 * 4);
});`,
    },
  ],
  solutions: [
    {
      label: "one walk, two sets",
      files: {
        "searchTree.js": `/** One walk: which nodes match, and which folders contain a match. */
export function searchTree(nodes, text) {
  const query = text.trim().toLowerCase();
  if (!query) return null;
  const matches = new Set();
  const withMatches = new Set();

  function visit(node) {
    const isMatch = node.name.toLowerCase().includes(query);
    if (isMatch) matches.add(node.id);
    let inside = false;
    for (const child of node.children ?? []) inside = visit(child) || inside;
    if (inside) withMatches.add(node.id);
    return isMatch || inside;
  }
  nodes.forEach(visit);
  return { query, matches, withMatches };
}
`,
        "FileTree.jsx": `import { useMemo, useState } from "react";
import { searchTree } from "./searchTree";

function toggled(set, id) {
  const next = new Set(set);
  if (!next.delete(id)) next.add(id);
  return next;
}

function Name({ name, query }) {
  const start = query ? name.toLowerCase().indexOf(query) : -1;
  if (start === -1) return name;
  const end = start + query.length;
  return (
    <>
      {name.slice(0, start)}
      <mark>{name.slice(start, end)}</mark>
      {name.slice(end)}
    </>
  );
}

function Node({ node, result, openIds, onToggle, showAll }) {
  // Inside a folder that matched by its own name, everything is shown
  const isMatch = result?.matches.has(node.id);
  const hasMatches = result?.withMatches.has(node.id);
  if (result && !showAll && !isMatch && !hasMatches) return null;

  const { children } = node;
  const name = <Name name={node.name} query={result?.query} />;
  if (!children) {
    return (
      <li>
        <span data-file className="pl-4">
          {name}
        </span>
      </li>
    );
  }
  // While searching, openIds holds the folders that were flipped by hand
  const open = result ? hasMatches !== openIds.has(node.id) : openIds.has(node.id);
  return (
    <li>
      <button aria-expanded={open} aria-label={node.name} onClick={() => onToggle(node.id)}>
        <span aria-hidden="true">{open ? "▾ " : "▸ "}</span>
        {name}
      </button>
      {open && (
        <ul className="ml-4">
          {children.map((child) => (
            <Node
              key={child.id}
              node={child}
              result={result}
              openIds={openIds}
              onToggle={onToggle}
              showAll={result && (showAll || (isMatch && !hasMatches))}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function FileTree({ nodes }) {
  const [openIds, setOpenIds] = useState(new Set());
  const [flippedIds, setFlippedIds] = useState(new Set()); // only for the current search
  const [text, setText] = useState("");
  const result = useMemo(() => searchTree(nodes, text), [nodes, text]);
  const count = result?.matches.size;

  return (
    <aside className="w-72 p-4 font-mono text-sm">
      <input
        type="search"
        aria-label="Search files"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setFlippedIds(new Set());
        }}
        className="mb-2 w-full rounded border px-2 py-1"
      />
      {result && <p role="status">{count === 0 ? "No matches" : count === 1 ? "1 match" : \`\${count} matches\`}</p>}
      <ul>
        {nodes.map((node) => (
          <Node
            key={node.id}
            node={node}
            result={result}
            openIds={result ? flippedIds : openIds}
            onToggle={(id) => (result ? setFlippedIds(toggled(flippedIds, id)) : setOpenIds(toggled(openIds, id)))}
          />
        ))}
      </ul>
    </aside>
  );
}
`,
      },
      note: `With 10,000 files, <code>useDeferredValue(text)</code> also keeps the typing smooth. Beyond that, flatten the visible nodes into one list and virtualise it.`,
    },
  ],
  traps: [
    {
      label: "searching opens folders for good",
      files: {
        "FileTree.jsx": `import { useState } from "react";
const has = (n, q) => n.name.toLowerCase().includes(q) || (n.children || []).some((c) => has(c, q));
const cnt = (ns, q) => ns.reduce((s, n) => s + n.name.toLowerCase().includes(q) + cnt(n.children || [], q), 0);
const par = (ns, q) => ns.flatMap((n) => (n.children ? [...(n.children.some((c) => has(c, q)) ? [n.id] : []), ...par(n.children, q)] : []));
export default function FileTree({ nodes }) {
  const [o, setO] = useState([]), [t, setT] = useState("");
  const q = t.toLowerCase(), c = cnt(nodes, q);
  const nm = (n) => { const i = q ? n.toLowerCase().indexOf(q) : -1; return i < 0 ? n : <>{n.slice(0, i)}<mark>{n.slice(i, i + q.length)}</mark>{n.slice(i + q.length)}</>; };
  const draw = (ns, all) => <ul>{ns.filter((n) => !q || all || has(n, q)).map((n) => <li key={n.id}>{n.children ? <button aria-expanded={o.includes(n.id)} onClick={() => setO(o.includes(n.id) ? o.filter((x) => x !== n.id) : [...o, n.id])}>{nm(n.name)}</button> : <span>{nm(n.name)}</span>}{n.children && o.includes(n.id) && draw(n.children, all || (n.name.toLowerCase().includes(q) && !n.children.some((x) => has(x, q))))}</li>)}</ul>;
  return (<><input aria-label="Search files" value={t} onChange={(e) => { setT(e.target.value); if (e.target.value) setO(par(nodes, e.target.value.toLowerCase())); }} />{q && <p>{c ? c + (c === 1 ? " match" : " matches") : "No matches"}</p>}{draw(nodes)}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> search as a view on the tree, not a change to it. "Make the search fast" is the reported follow-up: the slow version asks every folder "is there a match below?" again on every level.`,
};
