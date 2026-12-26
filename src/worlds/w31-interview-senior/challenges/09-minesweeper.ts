import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-09",
  title: "Minesweeper",
  difficulty: 4,
  companies: ["Uber", "Lyft"],
  prompt: `<p>Write <code>Minesweeper</code> in <code>Minesweeper.jsx</code>. Props: <code>rows</code>, <code>columns</code> and <code>mines</code>, an array of cell indexes (row by row, from 0).</p>
<ul>
<li>Every cell is a button named by position and state: <b>Row 1, column 2: hidden</b>, <b>flagged</b>, <b>empty</b>, <b>mine</b>, or the number of mines around it (<b>3</b>).</li>
<li>Clicking reveals a cell. An <b>empty</b> one also reveals its eight neighbours, and so on.</li>
<li>A right click puts a flag on a hidden cell or removes it. Flagged cells ignore clicks.</li>
<li>Show <b>Mines left: 2</b>: the mines minus the flags.</li>
<li>An element with <code>role="status"</code> says <b>Playing</b>, <b>You lose</b> (all mines are shown) or <b>You win</b> (every cell without a mine is revealed). After that, clicks do nothing.</li>
</ul>`,
  hint: [
    `Work with a queue instead of recursion: take a cell, reveal it, and add its neighbours if it is empty and they are still hidden.`,
    `State: the revealed indexes and the flagged indexes. Numbers, win and loss are calculated from them.`,
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import Minesweeper from "./Minesweeper";

const pickMines = (cells, count) => {
  const mines = new Set();
  while (mines.size < count) mines.add(Math.floor(Math.random() * cells));
  return [...mines];
};

export default function App() {
  const [mines] = useState(() => pickMines(81, 10));
  return (
    <main className="p-6">
      <Minesweeper rows={9} columns={9} mines={mines} />
    </main>
  );
}
`,
    "Minesweeper.jsx": `export default function Minesweeper({ rows, columns, mines }) {
  // TODO
  return <p role="status">Playing</p>;
}
`,
  },
  tests: `
import Minesweeper from "./Minesweeper";
const cell = (r, c) => screen.getByRole("button", { name: new RegExp("^Row " + r + ", column " + c + ":") });
const state = (r, c) => cell(r, c).getAttribute("aria-label").split(": ")[1];
const grid = (rows, cols) => Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => ({ hidden: "#", empty: ".", mine: "*", flagged: "F" })[state(r + 1, c + 1)] ?? state(r + 1, c + 1)).join("")).join("/");
const status = () => screen.getByRole("status").textContent;
const dig = (r, c) => fireEvent.click(cell(r, c));
const flag = (r, c) => fireEvent.contextMenu(cell(r, c));
// * . . .      mines at 0 and 11
// . . . *
// . . . .
const setup = () => render(<Minesweeper rows={3} columns={4} mines={[0, 7]} />);
test("starts hidden", () => {
  setup();
  expect(grid(3, 4)).toBe("####/####/####");
  expect(status()).toBe("Playing");
  expect(screen.getByText("Mines left: 2")).toBeInTheDocument();
});
test("a number reveals one cell, an empty cell its surroundings", () => {
  setup();
  dig(1, 2);
  expect(grid(3, 4)).toBe("#1##/####/####");
  dig(3, 1);
  expect(grid(3, 4)).toBe("#1##/111#/..1#");
  expect(status()).toBe("Playing");
});
test("flags protect a cell and are counted", () => {
  setup();
  flag(1, 1);
  dig(1, 1);
  expect(state(1, 1)).toBe("flagged");
  expect(status()).toBe("Playing");
  expect(screen.getByText("Mines left: 1")).toBeInTheDocument();
  flag(1, 1);
  expect(state(1, 1)).toBe("hidden");
});
test("a mine ends the game", () => {
  setup();
  dig(2, 4);
  expect(status()).toBe("You lose");
  expect(grid(3, 4)).toBe("*###/###*/####");
  dig(3, 1);
  expect(state(3, 1)).toBe("hidden");
});
test("wins when all safe cells are open", () => {
  setup();
  dig(3, 1);
  for (const [r, c] of [[1, 2], [1, 3], [1, 4]]) dig(r, c);
  expect(status()).toBe("Playing");
  dig(3, 4);
  expect(status()).toBe("You win");
});
test("opens a big empty board at once", () => {
  render(<Minesweeper rows={16} columns={16} mines={[255]} />);
  dig(1, 1);
  expect(status()).toBe("You win");
});`,
  followUps: [
    {
      title: "The first click is safe",
      prompt: `<p>Accept <code>mineCount</code> instead of <code>mines</code>: the mines are placed at random <b>after</b> the first click, and never under it. A button <b>New game</b> starts over with new mines.</p>`,
      tests: `
test("the first click never hits a mine", async () => {
  for (let i = 0; i < 5; i++) {
    const { unmount } = render(<Minesweeper rows={3} columns={3} mineCount={8} />);
    expect(screen.getByText("Mines left: 8")).toBeInTheDocument();
    dig(2, 2);
    expect(state(2, 2)).toBe("8");
    expect(status()).toBe("You win");
    unmount();
  }
});
test("New game hides everything again", async () => {
  render(<Minesweeper rows={2} columns={2} mineCount={1} />);
  dig(1, 1);
  await user.click(screen.getByRole("button", { name: "New game" }));
  expect(grid(2, 2)).toBe("##/##");
  expect(status()).toBe("Playing");
});`,
    },
  ],
  solutions: [
    {
      label: "revealed and flagged indexes",
      files: {
        "board.js": `/** The indexes of the up to eight cells around a cell. */
export function neighbours(index, rows, columns) {
  const row = Math.floor(index / columns);
  const column = index % columns;
  const result = [];
  for (let r = Math.max(0, row - 1); r <= Math.min(rows - 1, row + 1); r++) {
    for (let c = Math.max(0, column - 1); c <= Math.min(columns - 1, column + 1); c++) {
      if (r !== row || c !== column) result.push(r * columns + c);
    }
  }
  return result;
}

/** How many mines are around each cell. */
export const countMines = (mines, rows, columns) =>
  Array.from({ length: rows * columns }, (_, i) => neighbours(i, rows, columns).filter((n) => mines.includes(n)).length);

/** Reveals a cell and, from empty cells on, everything around it. */
export function reveal(start, revealed, flagged, counts, rows, columns) {
  const next = new Set(revealed);
  const queue = [start];
  while (queue.length) {
    const index = queue.pop();
    if (next.has(index) || flagged.has(index)) continue;
    next.add(index);
    if (counts[index] === 0) queue.push(...neighbours(index, rows, columns));
  }
  return next;
}

export function placeMines(count, cells, safe) {
  const mines = new Set();
  while (mines.size < Math.min(count, cells - 1)) {
    const index = Math.floor(Math.random() * cells);
    if (index !== safe) mines.add(index);
  }
  return [...mines];
}
`,
        "Minesweeper.jsx": `import { useState } from "react";
import { countMines, placeMines, reveal } from "./board";

const START = { placed: null, revealed: new Set(), flagged: new Set() };
const SYMBOLS = { hidden: "", empty: "", flagged: "🚩", mine: "💣" };

export default function Minesweeper({ rows, columns, mines: fixedMines, mineCount = fixedMines?.length ?? 10 }) {
  const [{ placed, revealed, flagged }, setGame] = useState(START);
  const mines = fixedMines ?? placed ?? []; // none before the first click
  const counts = countMines(mines, rows, columns);
  const cells = rows * columns;

  const lost = mines.some((i) => revealed.has(i));
  const won = !lost && revealed.size === cells - mineCount;
  const over = lost || won;

  function dig(index) {
    if (over || flagged.has(index)) return;
    const currentMines = fixedMines ?? placed ?? placeMines(mineCount, cells, index);
    const currentCounts = countMines(currentMines, rows, columns);
    const next = currentMines.includes(index)
      ? new Set(revealed).add(index)
      : reveal(index, revealed, flagged, currentCounts, rows, columns);
    setGame({ placed: currentMines, revealed: next, flagged });
  }

  function toggleFlag(e, index) {
    e.preventDefault(); // no context menu
    if (over || revealed.has(index)) return;
    const next = new Set(flagged);
    if (!next.delete(index)) next.add(index);
    setGame({ placed, revealed, flagged: next });
  }

  function stateOf(index) {
    if (mines.includes(index) && (lost || revealed.has(index))) return "mine";
    if (revealed.has(index)) return counts[index] === 0 ? "empty" : String(counts[index]);
    return flagged.has(index) ? "flagged" : "hidden";
  }

  return (
    <section className="space-y-3">
      <div className="flex gap-4">
        <p role="status" className="font-bold">
          {lost ? "You lose" : won ? "You win" : "Playing"}
        </p>
        <p>Mines left: {mineCount - flagged.size}</p>
        <button onClick={() => setGame(START)}>New game</button>
      </div>
      <div className="inline-grid gap-px bg-slate-300 p-px" style={{ gridTemplateColumns: \`repeat(\${columns}, 2rem)\` }}>
        {Array.from({ length: cells }, (_, i) => {
          const state = stateOf(i);
          const covered = state === "hidden" || state === "flagged";
          return (
            <button
              key={i}
              aria-label={\`Row \${Math.floor(i / columns) + 1}, column \${(i % columns) + 1}: \${state}\`}
              onClick={() => dig(i)}
              onContextMenu={(e) => toggleFlag(e, i)}
              className={"size-8 font-bold " + (covered ? "bg-slate-200" : "bg-white")}
            >
              {SYMBOLS[state] ?? state}
            </button>
          );
        })}
      </div>
    </section>
  );
}
`,
      },
      note: `<code>mines.includes</code> in a loop is fine for 81 cells. For a huge board, turn the mines into a <code>Set</code> and calculate the counts once in <code>useMemo</code>.`,
    },
  ],
  traps: [
    {
      label: "only four neighbours",
      files: {
        "Minesweeper.jsx": `import { useState } from "react";
export default function Minesweeper({ rows, columns, mines }) {
  const [v, setV] = useState([]), [f, setF] = useState([]);
  const nb = (i) => { const r = Math.floor(i / columns), c = i % columns; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < rows && b < columns).map(([a, b]) => a * columns + b); };
  const n = (i) => nb(i).filter((x) => mines.includes(x)).length;
  const lost = v.some((i) => mines.includes(i)), won = !lost && v.length === rows * columns - mines.length;
  const dig = (i) => { if (lost || won || f.includes(i)) return; const s = new Set(v), q = [i]; while (q.length) { const x = q.pop(); if (s.has(x)) continue; s.add(x); if (!n(x) && !mines.includes(x)) q.push(...nb(x)); } setV([...s]); };
  return (<><p role="status">{lost ? "You lose" : won ? "You win" : "Playing"}</p><p>Mines left: {mines.length - f.length}</p>{Array.from({ length: rows * columns }, (_, i) => <button key={i} aria-label={\`Row \${Math.floor(i / columns) + 1}, column \${(i % columns) + 1}: \` + (mines.includes(i) && lost ? "mine" : v.includes(i) ? n(i) || "empty" : f.includes(i) ? "flagged" : "hidden")} onClick={() => dig(i)} onContextMenu={() => setF(f.includes(i) ? f.filter((x) => x !== i) : [...f, i])} />)}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the flood fill as a function you can test, which is all that Lyft asked for. Watch the edges: with one flat array, the cell after the last column is the first one of the next row, not a neighbour.`,
};
