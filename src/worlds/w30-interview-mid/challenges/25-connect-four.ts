import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-25",
  title: "Connect Four",
  difficulty: 3,
  companies: ["Uber"],
  prompt: `<p>Two players drop discs into a board with <b>7 columns and 6 rows</b>. Write <code>findWinner(board)</code> in <code>game.js</code> and the game in <code>App.jsx</code>.</p>
<ul>
<li>Buttons <b>Drop in column 1</b> to <b>7</b>. A disc falls to the lowest free cell. A full column's button is disabled.</li>
<li>Every cell is an element with <code>role="img"</code> named by position and content: <b>Row 6, column 1: red</b>, or <b>empty</b>. Row 1 is at the top.</li>
<li>Red starts. An element with <code>role="status"</code> says <b>Red's turn</b>, <b>Yellow wins</b> or <b>Draw</b>.</li>
<li>Four in a row wins in any direction. All drop buttons are then disabled. <b>New game</b> starts over.</li>
<li><code>findWinner</code> takes an array of rows with <code>"red"</code>, <code>"yellow"</code> or <code>null</code> and returns the winning colour or <code>null</code>.</li>
</ul>`,
  hint: [
    `From every disc, look in four directions only: right, down, and the two diagonals downwards. The other four are the same lines backwards.`,
  ],
  files: {
    "App.jsx": `import { findWinner } from "./game";

export default function App() {
  // TODO
  return <p role="status">Red's turn</p>;
}
`,
    "game.js": `export const ROWS = 6;
export const COLUMNS = 7;

export function findWinner(board) {
  // TODO
  return null;
}
`,
  },
  tests: `
import { findWinner } from "./game";
const B = (...rows) => rows.map((r) => [...r].map((c) => ({ r: "red", y: "yellow", ".": null })[c]));
const drop = (...cols) => { for (const c of cols) fireEvent.click(screen.getByRole("button", { name: "Drop in column " + c })); };
const cell = (r, c) => screen.getByRole("img", { name: new RegExp("^Row " + r + ", column " + c + ":") }).getAttribute("aria-label").split(": ")[1];
const status = () => screen.getByRole("status");
test("findWinner sees every direction", () => {
  const e = ".......";
  expect(findWinner(B(e, e, e, e, e, "...yyyy"))).toBe("yellow");
  expect(findWinner(B("r......", "r......", "r......", "r......", e, e))).toBe("red");
  expect(findWinner(B(e, e, "...r...", "..r....", ".r.....", "r......"))).toBe("red");
  expect(findWinner(B("...y...", "....y..", ".....y.", "......y", e, e))).toBe("yellow");
});
test("findWinner is not fooled", () => {
  const e = ".......";
  expect(findWinner(B(e, e, e, e, e, e))).toBe(null);
  expect(findWinner(B(e, e, e, e, "rrr.rrr", "yyyryyy"))).toBe(null);
  expect(findWinner(B(e, e, e, e, "rr.....", ".....rr"))).toBe(null);
});
test("discs fall and players take turns", () => {
  render(<App />);
  drop(3, 3);
  expect(cell(6, 3)).toBe("red");
  expect(cell(5, 3)).toBe("yellow");
  expect(cell(4, 3)).toBe("empty");
  expect(status()).toHaveTextContent("Red's turn");
  drop(3, 3, 3, 3);
  expect(screen.getByRole("button", { name: "Drop in column 3" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Drop in column 4" })).toBeEnabled();
});
test("a win ends the game, New game starts over", async () => {
  render(<App />);
  drop(1, 2, 1, 2, 1, 2, 1);
  expect(status()).toHaveTextContent("Red wins");
  expect(screen.getByRole("button", { name: "Drop in column 5" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "New game" }));
  expect(status()).toHaveTextContent("Red's turn");
  expect(cell(6, 1)).toBe("empty");
});
test("a full board is a draw", () => {
  render(<App />);
  const pair = (a, b) => drop(a, b, a, b, b, a, b, a, a, b, a, b);
  pair(1, 2);
  pair(3, 4);
  pair(5, 6);
  drop(7, 7, 7, 7, 7, 7);
  expect(status()).toHaveTextContent("Draw");
});`,
  solutions: [
    {
      label: "the board follows from the columns",
      files: {
        "game.js": `export const ROWS = 6;
export const COLUMNS = 7;
const DIRECTIONS = [
  [0, 1], // right
  [1, 0], // down
  [1, 1], // down and right
  [1, -1], // down and left
];

export function findWinner(board) {
  for (let row = 0; row < board.length; row++) {
    for (let column = 0; column < board[row].length; column++) {
      const color = board[row][column];
      if (!color) continue;
      for (const [dr, dc] of DIRECTIONS) {
        // ?. because the line may leave the board
        if ([1, 2, 3].every((i) => board[row + dr * i]?.[column + dc * i] === color)) return color;
      }
    }
  }
  return null;
}
`,
        "App.jsx": `import { useState } from "react";
import { COLUMNS, ROWS, findWinner } from "./game";

const EMPTY = Array.from({ length: ROWS }, () => Array(COLUMNS).fill(null));
const NAMES = { red: "Red", yellow: "Yellow" };
const COLORS = { red: "bg-red-500", yellow: "bg-yellow-400" };

export default function App() {
  const [board, setBoard] = useState(EMPTY);
  const discs = board.flat().filter(Boolean).length;
  const player = discs % 2 === 0 ? "red" : "yellow";
  const winner = findWinner(board);
  const status = winner ? \`\${NAMES[winner]} wins\` : discs === ROWS * COLUMNS ? "Draw" : \`\${NAMES[player]}'s turn\`;

  function drop(column) {
    const row = board.findLastIndex((r) => r[column] === null);
    setBoard(board.with(row, board[row].with(column, player)));
  }

  return (
    <main className="space-y-4 p-6">
      <p role="status" className="text-lg font-bold">
        {status}
      </p>
      <div className="inline-grid grid-cols-7 gap-2 rounded-xl bg-blue-700 p-3">
        {board[0].map((top, column) => (
          <button
            key={column}
            aria-label={\`Drop in column \${column + 1}\`}
            disabled={!!winner || top !== null}
            onClick={() => drop(column)}
            className="text-white disabled:opacity-30"
          >
            ↓
          </button>
        ))}
        {board.flatMap((cells, row) =>
          cells.map((color, column) => (
            <div
              key={\`\${row}-\${column}\`}
              role="img"
              aria-label={\`Row \${row + 1}, column \${column + 1}: \${color ?? "empty"}\`}
              className={\`size-12 rounded-full \${COLORS[color] ?? "bg-blue-900"}\`}
            />
          )),
        )}
      </div>
      <div>
        <button onClick={() => setBoard(EMPTY)} className="rounded border px-3 py-1">
          New game
        </button>
      </div>
    </main>
  );
}
`,
      },
      note: `Checking the whole board takes 42 × 4 short looks: no need for anything cleverer. If the board were huge, you would only check the lines through the last disc.`,
    },
  ],
  traps: [
    {
      label: "forgets one diagonal",
      files: {
        "game.js": `export const ROWS = 6;
export const COLUMNS = 7;
export function findWinner(b) {
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [x, y] of [[0, 1], [1, 0], [1, 1]]) if (b[r][c] && [1, 2, 3].every((i) => b[r + x * i]?.[c + y * i] === b[r][c])) return b[r][c];
  return null;
}
`,
        "App.jsx": `import { useState } from "react";
import { findWinner } from "./game";
const E = Array.from({ length: 6 }, () => Array(7).fill(null));
export default function App() {
  const [b, setB] = useState(E);
  const n = b.flat().filter(Boolean).length, w = findWinner(b), p = n % 2 ? "yellow" : "red";
  return (<><p role="status">{w ? (w === "red" ? "Red" : "Yellow") + " wins" : n === 42 ? "Draw" : (n % 2 ? "Yellow" : "Red") + "'s turn"}</p>{b[0].map((t, c) => <button key={c} aria-label={"Drop in column " + (c + 1)} disabled={!!w || !!t} onClick={() => { const r = b.findLastIndex((x) => !x[c]); setB(b.with(r, b[r].with(c, p))); }} />)}{b.map((x, r) => x.map((v, c) => <i key={c} role="img" aria-label={"Row " + (r + 1) + ", column " + (c + 1) + ": " + (v || "empty")} />))}<button onClick={() => setB(E)}>New game</button></>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the winner check as a function without React, tested on its own. Four directions and an optional chain replace four copies of the same loop.`,
};
