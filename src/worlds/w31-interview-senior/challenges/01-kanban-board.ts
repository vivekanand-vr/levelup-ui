import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-01",
  title: "Jira-style Kanban board",
  difficulty: 4,
  companies: ["Uber", "Adobe"],
  prompt: `<p>One hour in the real round. Write <code>Board</code> in <code>Board.jsx</code>. It takes <code>initialCards</code>: <code>{ id, title, column }</code>, where <code>column</code> is <code>"todo"</code>, <code>"doing"</code> or <code>"done"</code>.</p>
<ul>
<li>Three regions (<code>&lt;section aria-label&gt;</code>) named <b>To do</b>, <b>Doing</b> and <b>Done</b>, each with a heading that includes the number of cards: <b>To do (2)</b>. Cards are <code>&lt;li&gt;</code>s.</li>
<li>A card can be dragged into another column with HTML drag and drop (<code>draggable</code>, <code>onDragStart</code>, <code>onDragOver</code>, <code>onDrop</code>). It lands at the end.</li>
<li>In To do, a text box labelled <b>New card</b> adds a card on Enter. Empty titles are ignored.</li>
<li>The board survives a reload: save it in <code>localStorage</code> under <code>board</code>.</li>
</ul>`,
  hint: [
    `<code>onDragOver</code> has to call <code>preventDefault()</code>, or the browser never fires <code>drop</code>.`,
    `Keep one array of cards in display order. A column is a filter. Moving a card means taking it out and putting it back in somewhere else.`,
  ],
  files: {
    "App.jsx": `import Board from "./Board";

const CARDS = [
  { id: "a", title: "Write the brief", column: "todo" },
  { id: "b", title: "Pick colours", column: "todo" },
  { id: "c", title: "Build the header", column: "doing" },
  { id: "d", title: "Set up the project", column: "done" },
];

export default function App() {
  return <Board initialCards={CARDS} />;
}
`,
    "Board.jsx": `export default function Board({ initialCards }) {
  // TODO
  return <p>{initialCards.length} cards</p>;
}
`,
  },
  tests: `
const column = (name) => screen.getByRole("region", { name });
const TITLES = ["Write the brief", "Pick colours", "Build the header", "Set up the project", "Test it"];
const cards = (name) => within(column(name)).queryAllByRole("listitem").map((c) => TITLES.find((t) => c.textContent.includes(t)));
const card = (title) => screen.getAllByRole("listitem").find((c) => c.textContent.includes(title));
const transfer = () => { const d = {}; return { setData: (t, v) => (d[t] = v), getData: (t) => d[t] ?? "", effectAllowed: "", dropEffect: "", types: [] }; };
// a plain Event that carries the data: browsers accept only a real DataTransfer in a DragEvent, and it would start empty each time
const send = (el, type, dataTransfer) => { const e = new Event(type, { bubbles: true, cancelable: true }); Object.defineProperty(e, "dataTransfer", { value: dataTransfer }); return fireEvent(el, e); };
const drag = (title, target) => { const data = transfer(); send(card(title), "dragstart", data); const allowed = !send(target, "dragover", data); if (allowed) send(target, "drop", data); send(card(title), "dragend", data); return allowed; };
const start = () => { localStorage.clear(); return render(<App />); };
test("shows the columns with their counts", () => {
  start();
  expect(cards("To do")).toEqual(["Write the brief", "Pick colours"]);
  expect(cards("Doing")).toEqual(["Build the header"]);
  expect(within(column("To do")).getByRole("heading")).toHaveTextContent("To do (2)");
});
test("a card can be dragged to another column", () => {
  start();
  expect(card("Write the brief")).toHaveAttribute("draggable", "true");
  expect(drag("Write the brief", column("Doing"))).toBe(true);
  expect(cards("To do")).toEqual(["Pick colours"]);
  expect(cards("Doing")).toEqual(["Build the header", "Write the brief"]);
  expect(within(column("Doing")).getByRole("heading")).toHaveTextContent("Doing (2)");
});
test("adds cards", async () => {
  start();
  const box = screen.getByLabelText("New card");
  await user.type(box, "Test it{Enter}");
  expect(cards("To do")).toEqual(["Write the brief", "Pick colours", "Test it"]);
  expect(box).toHaveValue("");
  await user.type(box, "  {Enter}");
  expect(cards("To do")).toHaveLength(3);
});
test("survives a reload", () => {
  const { unmount } = start();
  drag("Set up the project", column("To do"));
  unmount();
  render(<App />);
  expect(cards("To do")).toEqual(["Write the brief", "Pick colours", "Set up the project"]);
});`,
  followUps: [
    {
      title: "Order within a column",
      prompt: `<p>Dropping a card <b>on another card</b> puts it directly before that card, in the same or another column.</p>`,
      tests: `
test("dropping on a card inserts before it", () => {
  start();
  drag("Pick colours", card("Write the brief"));
  expect(cards("To do")).toEqual(["Pick colours", "Write the brief"]);
  drag("Set up the project", card("Write the brief"));
  expect(cards("To do")).toEqual(["Pick colours", "Set up the project", "Write the brief"]);
  expect(cards("Done")).toEqual([]);
});
test("dropping a card on itself changes nothing", () => {
  start();
  drag("Write the brief", card("Write the brief"));
  expect(cards("To do")).toEqual(["Write the brief", "Pick colours"]);
});`,
    },
    {
      title: "Without a mouse, and with a way back",
      prompt: `<ul>
<li>Every card gets buttons <b>Move Pick colours left</b> and <b>Move Pick colours right</b> (with its title), disabled at the edges. They move it to the end of the next column.</li>
<li><b>Undo</b> takes back the last change, as often as there are changes. It is disabled when there are none.</li>
</ul>`,
      tests: `
test("buttons move cards", async () => {
  start();
  const right = () => screen.getByRole("button", { name: "Move Pick colours right" });
  expect(screen.getByRole("button", { name: "Move Pick colours left" })).toBeDisabled();
  await user.click(right());
  expect(cards("Doing")).toEqual(["Build the header", "Pick colours"]);
  await user.click(right());
  expect(cards("Done")).toEqual(["Set up the project", "Pick colours"]);
  expect(right()).toBeDisabled();
});
test("undo goes back step by step", async () => {
  start();
  const undo = () => screen.getByRole("button", { name: "Undo" });
  expect(undo()).toBeDisabled();
  drag("Write the brief", column("Done"));
  await user.type(screen.getByLabelText("New card"), "Test it{Enter}");
  await user.click(undo());
  expect(cards("To do")).toEqual(["Pick colours"]);
  await user.click(undo());
  expect(cards("To do")).toEqual(["Write the brief", "Pick colours"]);
  expect(undo()).toBeDisabled();
});`,
    },
  ],
  solutions: [
    {
      label: "one ordered array and its history",
      files: {
        "moveCard.js": `/** Takes the card out and puts it before \`beforeId\`, or at the end of the column. */
export function moveCard(cards, id, column, beforeId = null) {
  if (id === beforeId) return cards;
  const card = { ...cards.find((c) => c.id === id), column };
  const others = cards.filter((c) => c.id !== id);
  const index = beforeId === null ? others.length : others.findIndex((c) => c.id === beforeId);
  return others.toSpliced(index, 0, card);
}
`,
        "Board.jsx": `import { useEffect, useState } from "react";
import { moveCard } from "./moveCard";

const COLUMNS = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "Doing" },
  { id: "done", title: "Done" },
];
const KEY = "board";

function load(fallback) {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? fallback;
  } catch {
    return fallback;
  }
}

function Card({ card, onDragStart, onDropBefore, onMove }) {
  const index = COLUMNS.findIndex((c) => c.id === card.column);
  return (
    <li
      draggable
      onDragStart={onDragStart}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.stopPropagation(); // or the column would move it to the end as well
        onDropBefore();
      }}
      className="flex cursor-grab items-center gap-2 rounded-lg border bg-white p-3 shadow-sm"
    >
      <button aria-label={\`Move \${card.title} left\`} disabled={index === 0} onClick={() => onMove(COLUMNS[index - 1].id)} className="disabled:opacity-20">
        ←
      </button>
      <span className="flex-1">{card.title}</span>
      <button
        aria-label={\`Move \${card.title} right\`}
        disabled={index === COLUMNS.length - 1}
        onClick={() => onMove(COLUMNS[index + 1].id)}
        className="disabled:opacity-20"
      >
        →
      </button>
    </li>
  );
}

export default function Board({ initialCards }) {
  const [history, setHistory] = useState(() => [load(initialCards)]); // the last entry is the current board
  const [draggedId, setDraggedId] = useState(null);
  const cards = history.at(-1);

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(cards)), [cards]);

  function change(next) {
    if (next !== cards) setHistory([...history, next]);
  }
  function drop(column, beforeId) {
    if (draggedId === null) return;
    change(moveCard(cards, draggedId, column, beforeId));
    setDraggedId(null);
  }

  return (
    <main className="space-y-4 p-6">
      <button disabled={history.length === 1} onClick={() => setHistory(history.slice(0, -1))} className="rounded border px-3 py-1 disabled:opacity-40">
        Undo
      </button>
      <div className="grid grid-cols-3 gap-4">
        {COLUMNS.map((column) => {
          const inColumn = cards.filter((c) => c.column === column.id);
          return (
            <section
              key={column.id}
              aria-label={column.title}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => drop(column.id)}
              className="min-h-64 rounded-xl bg-slate-100 p-3"
            >
              <h2 className="mb-3 font-bold">{\`\${column.title} (\${inColumn.length})\`}</h2>
              <ul className="space-y-2">
                {inColumn.map((card) => (
                  <Card
                    key={card.id}
                    card={card}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", card.id); // Firefox needs some data
                      setDraggedId(card.id);
                    }}
                    onDropBefore={() => drop(column.id, card.id)}
                    onMove={(to) => change(moveCard(cards, card.id, to))}
                  />
                ))}
              </ul>
              {column.id === "todo" && (
                <input
                  aria-label="New card"
                  placeholder="New card"
                  onKeyDown={(e) => {
                    const title = e.target.value.trim();
                    if (e.key !== "Enter" || !title) return;
                    change([...cards, { id: \`card-\${Date.now()}\`, title, column: "todo" }]);
                    e.target.value = "";
                  }}
                  className="mt-3 w-full rounded border px-2 py-1"
                />
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "dragover is not cancelled",
      files: {
        "Board.jsx": `import { useEffect, useState } from "react";
export default function Board({ initialCards }) {
  const [c, setC] = useState(() => JSON.parse(localStorage.getItem("board")) || initialCards), [d, setD] = useState();
  useEffect(() => localStorage.setItem("board", JSON.stringify(c)), [c]);
  return [["todo", "To do"], ["doing", "Doing"], ["done", "Done"]].map(([k, t]) => { const l = c.filter((x) => x.column === k); return (<section key={k} aria-label={t} onDrop={() => setC([...c.filter((x) => x.id !== d), { ...c.find((x) => x.id === d), column: k }])}><h2>{t + " (" + l.length + ")"}</h2>{l.map((x) => <li key={x.id} draggable onDragStart={() => setD(x.id)}>{x.title}</li>)}{k === "todo" && <input aria-label="New card" onKeyDown={(e) => { if (e.key === "Enter" && e.target.value.trim()) { setC([...c, { id: Date.now(), title: e.target.value, column: k }]); e.target.value = ""; } }} />}</section>); });
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the order of the cards in the data. Three arrays, one per column, work until the first reorder; one ordered array and a <code>moveCard</code> function cover every follow-up. HTML drag and drop does not work on touch screens: mention dnd-kit.`,
};
