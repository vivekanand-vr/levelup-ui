import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-10",
  title: "Transfer list",
  difficulty: 2,
  companies: ["TikTok", "Microsoft"],
  prompt: `<p>Write <code>TransferList</code> in <code>TransferList.jsx</code>. It takes <code>initialLeft</code> and <code>initialRight</code>: arrays of texts, all different.</p>
<ul>
<li>Two lists named <b>Available</b> and <b>Chosen</b>. Every item is a checkbox with its text.</li>
<li><b>Move right</b> and <b>Move left</b> move the ticked items of one side to the end of the other, in list order. They are disabled when nothing on that side is ticked.</li>
<li><b>Move all right</b> and <b>Move all left</b> move everything, ticked or not. They are disabled when that side is empty.</li>
<li>Items that have moved are no longer ticked. Ticks on the other side stay.</li>
</ul>`,
  hint: [`Three pieces of state: left, right, and one set of ticked items. The four buttons are one function with different arguments.`],
  files: {
    "App.jsx": `import TransferList from "./TransferList";

export default function App() {
  return (
    <main className="p-6">
      <TransferList initialLeft={["HTML", "CSS", "JavaScript", "TypeScript"]} initialRight={["React", "Vue"]} />
    </main>
  );
}
`,
    "TransferList.jsx": `export default function TransferList({ initialLeft, initialRight }) {
  // TODO
  return <ul aria-label="Available">{initialLeft.map((text) => <li key={text}>{text}</li>)}</ul>;
}
`,
  },
  tests: `
const texts = (name) => within(screen.getByRole("list", { name })).queryAllByRole("listitem").map((li) => li.textContent.trim());
const button = (name) => screen.getByRole("button", { name });
const tick = (name) => user.click(screen.getByRole("checkbox", { name }));
test("moves the ticked items, in list order", async () => {
  render(<App />);
  expect(button("Move right")).toBeDisabled();
  await tick("JavaScript");
  await tick("HTML");
  await user.click(button("Move right"));
  expect(texts("Available")).toEqual(["CSS", "TypeScript"]);
  expect(texts("Chosen")).toEqual(["React", "Vue", "HTML", "JavaScript"]);
});
test("moved items lose their tick, others keep it", async () => {
  render(<App />);
  await tick("HTML");
  await tick("Vue");
  await user.click(button("Move right"));
  expect(screen.getByRole("checkbox", { name: "HTML" })).not.toBeChecked();
  expect(screen.getByRole("checkbox", { name: "Vue" })).toBeChecked();
  await user.click(button("Move left"));
  expect(texts("Available")).toEqual(["CSS", "JavaScript", "TypeScript", "Vue"]);
});
test("moves everything, and disables what cannot be used", async () => {
  render(<App />);
  await tick("CSS");
  await user.click(button("Move all right"));
  expect(texts("Available")).toEqual([]);
  expect(texts("Chosen")).toHaveLength(6);
  expect(button("Move all right")).toBeDisabled();
  expect(button("Move left")).toBeDisabled();
  await user.click(button("Move all left"));
  expect(texts("Chosen")).toEqual([]);
});`,
  solutions: [
    {
      label: "one move function",
      files: {
        "TransferList.jsx": `import { useState } from "react";

function List({ name, items, ticked, onToggle }) {
  return (
    <ul aria-label={name} className="min-h-48 w-44 rounded-xl border p-3">
      {items.map((text) => (
        <li key={text}>
          <label className="flex gap-2">
            <input type="checkbox" checked={ticked.has(text)} onChange={() => onToggle(text)} />
            {text}
          </label>
        </li>
      ))}
    </ul>
  );
}

export default function TransferList({ initialLeft, initialRight }) {
  const [left, setLeft] = useState(initialLeft);
  const [right, setRight] = useState(initialRight);
  const [ticked, setTicked] = useState(new Set());

  function toggle(text) {
    const next = new Set(ticked);
    if (!next.delete(text)) next.add(text);
    setTicked(next);
  }

  function move(items, direction) {
    const stay = (list) => list.filter((text) => !items.includes(text));
    setLeft(direction === "right" ? stay(left) : [...left, ...items]);
    setRight(direction === "right" ? [...right, ...items] : stay(right));
    setTicked(new Set([...ticked].filter((text) => !items.includes(text))));
  }

  const buttons = [
    ["Move all right", "≫", left, "right"],
    ["Move right", ">", left.filter((t) => ticked.has(t)), "right"],
    ["Move left", "<", right.filter((t) => ticked.has(t)), "left"],
    ["Move all left", "≪", right, "left"],
  ];

  return (
    <div className="flex items-center gap-4">
      <List name="Available" items={left} ticked={ticked} onToggle={toggle} />
      <div className="flex flex-col gap-2">
        {buttons.map(([label, icon, items, direction]) => (
          <button
            key={label}
            aria-label={label}
            disabled={items.length === 0}
            onClick={() => move(items, direction)}
            className="rounded border px-3 py-1 disabled:opacity-30"
          >
            {icon}
          </button>
        ))}
      </div>
      <List name="Chosen" items={right} ticked={ticked} onToggle={toggle} />
    </div>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "moved items stay ticked",
      files: {
        "TransferList.jsx": `import { useState } from "react";
export default function TransferList({ initialLeft, initialRight }) {
  const [l, setL] = useState(initialLeft), [r, setR] = useState(initialRight), [t, setT] = useState([]);
  const list = (n, a) => <ul aria-label={n}>{a.map((x) => <li key={x}><label><input type="checkbox" checked={t.includes(x)} onChange={() => setT(t.includes(x) ? t.filter((y) => y !== x) : [...t, x])} />{x}</label></li>)}</ul>;
  const lt = l.filter((x) => t.includes(x)), rt = r.filter((x) => t.includes(x));
  const mv = (i, right) => { setL(right ? l.filter((x) => !i.includes(x)) : [...l, ...i]); setR(right ? [...r, ...i] : r.filter((x) => !i.includes(x))); };
  return (<>{list("Available", l)}<button disabled={!l.length} onClick={() => mv(l, true)}>Move all right</button><button disabled={!lt.length} onClick={() => mv(lt, true)}>Move right</button><button disabled={!rt.length} onClick={() => mv(rt, false)}>Move left</button><button disabled={!r.length} onClick={() => mv(r, false)}>Move all left</button>{list("Chosen", r)}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> four buttons without four handlers, and disabled states that follow from the data.`,
};
