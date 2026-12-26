import type { Challenge } from "../../types";

const app = (imports: string, add: string, input = "") => `${imports}
let nextId = 2;

export default function App() {
  const [rows, setRows] = useState([{ id: 1, email: "" }]);
  const listRef = useRef(null);
${add}
  return (
    <div className="max-w-sm space-y-3 p-4">
      <h1 className="font-semibold">Share your wishlist</h1>
      <ul ref={listRef} className="space-y-2">
        {rows.map((row, i) => (
          <li key={row.id}>
            <input
              aria-label={"Friend " + (i + 1)}
              placeholder="name@example.com"${input}
              value={row.email}
              onChange={(e) => setRows(rows.map((r) => (r.id === row.id ? { ...r, email: e.target.value } : r)))}
              className="w-full rounded border border-slate-300 px-2 py-1"
            />
          </li>
        ))}
      </ul>
      <button onClick={add} className="rounded bg-slate-200 px-3 py-1">Add a friend</button>
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w24-05",
  title: "Focus the new row",
  difficulty: 2,
  prompt: `<p><b>Add a friend</b> adds an empty row. The new input should have the focus right away, so people can keep typing. The code tries to focus the last input, but it focuses the <i>previous</i> one: when that line runs, React has not updated the DOM yet.</p>
<p>Fix <code>add</code> in <code>App.jsx</code>. When the page opens, nothing should have the focus.</p>`,
  hint: [
    "State updates are applied after the event handler ends. <code>flushSync</code> from <code>react-dom</code> applies them immediately.",
    "<code>flushSync(() =&gt; setRows([...rows, newRow]));</code>, and on the next line the new input exists.",
  ],
  files: {
    "App.jsx": app(
      `import { useRef, useState } from "react";
`,
      `
  function add() {
    setRows([...rows, { id: nextId++, email: "" }]);
    // TODO: the new row is not in the DOM yet
    listRef.current.lastElementChild.querySelector("input").focus();
  }
`,
    ),
  },
  tests: `
test("a new row gets the focus", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add a friend" }));
  expect(screen.getAllByRole("textbox")).toHaveLength(2);
  expect(screen.getByRole("textbox", { name: "Friend 2" })).toHaveFocus();
  await user.keyboard("emma@example.com");
  await user.click(screen.getByRole("button", { name: "Add a friend" }));
  expect(screen.getByRole("textbox", { name: "Friend 3" })).toHaveFocus();
  expect(screen.getByRole("textbox", { name: "Friend 2" })).toHaveValue("emma@example.com");
});
test("nothing is focused when the page opens, and typing keeps the focus where it is", async () => {
  render(<App />);
  expect(screen.getByRole("textbox", { name: "Friend 1" })).not.toHaveFocus();
  await user.click(screen.getByRole("button", { name: "Add a friend" }));
  await user.type(screen.getByRole("textbox", { name: "Friend 1" }), "li");
  expect(screen.getByRole("textbox", { name: "Friend 1" })).toHaveFocus();
});`,
  solutions: [
    {
      label: "flushSync",
      files: {
        "App.jsx": app(
          `import { useRef, useState } from "react";
import { flushSync } from "react-dom";
`,
          `
  function add() {
    flushSync(() => setRows([...rows, { id: nextId++, email: "" }]));
    listRef.current.lastElementChild.querySelector("input").focus();
  }
`,
        ),
      },
      note: "Reads top to bottom: update, then focus. The cost is one synchronous render, which is fine for a click.",
    },
    {
      label: "let the new input focus itself",
      files: {
        "App.jsx": app(
          `import { useRef, useState } from "react";
`,
          `
  function add() {
    setRows([...rows, { id: nextId++, email: "" }]);
  }
`,
          `
              autoFocus={i > 0}`,
        ),
      },
      note: "<code>autoFocus</code> acts when an element is <i>mounted</i>, so existing rows are left alone. Simpler when focus is all you need; <code>flushSync</code> also covers scrolling and measuring.",
    },
  ],
  traps: [
    {
      label: "an effect that focuses after every change",
      files: {
        "App.jsx": app(
          `import { useEffect, useRef, useState } from "react";
`,
          `
  useEffect(() => {
    if (rows.length > 1) listRef.current.lastElementChild.querySelector("input").focus();
  }, [rows]);
  function add() {
    setRows([...rows, { id: nextId++, email: "" }]);
  }
`,
        ),
      },
    },
  ],
};
