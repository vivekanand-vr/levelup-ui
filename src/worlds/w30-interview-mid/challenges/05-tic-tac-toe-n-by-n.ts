import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-05",
  title: "Tic-tac-toe, N by N",
  difficulty: 2,
  companies: ["Atlassian", "Microsoft", "Amazon", "X", "TrueFoundry"],
  prompt: `<p>Write <code>TicTacToe</code> in <code>TicTacToe.jsx</code> with a prop <code>size</code> (default 3).</p>
<ul>
<li>A board of <code>size</code> × <code>size</code> buttons named by position: <b>Row 1, column 2</b>. A played cell shows <b>X</b> or <b>O</b>.</li>
<li>X starts. An element with <code>role="status"</code> says <b>X's turn</b>, <b>O wins</b> or <b>Draw</b>.</li>
<li>A full row, column or diagonal wins. Played cells, and all cells after the end, are disabled.</li>
<li><b>New game</b> starts over.</li>
</ul>`,
  hint: [
    `Store the moves in one flat array. Whose turn it is and who won are calculated from it.`,
    `Build the winning lines for any size once: rows, columns and two diagonals, as arrays of indexes.`,
  ],
  files: {
    "App.jsx": `import TicTacToe from "./TicTacToe";

export default function App() {
  return (
    <main className="p-6">
      <TicTacToe size={3} />
    </main>
  );
}
`,
    "TicTacToe.jsx": `export default function TicTacToe({ size = 3 }) {
  // TODO
  return <p role="status">X's turn</p>;
}
`,
  },
  tests: `
import TicTacToe from "./TicTacToe";
const cell = (r, c) => screen.getByLabelText("Row " + r + ", column " + c);
const play = (...moves) => { for (const [r, c] of moves) fireEvent.click(cell(r, c)); };
const status = () => screen.getByRole("status");
test("players take turns", () => {
  render(<App />);
  expect(status()).toHaveTextContent("X's turn");
  play([1, 1]);
  expect(cell(1, 1)).toHaveTextContent("X");
  expect(cell(1, 1)).toBeDisabled();
  expect(status()).toHaveTextContent("O's turn");
});
test("a row wins and ends the game", () => {
  render(<App />);
  play([1, 1], [2, 1], [1, 2], [2, 2], [1, 3]);
  expect(status()).toHaveTextContent("X wins");
  expect(cell(3, 3)).toBeDisabled();
});
test("columns and both diagonals win, on any size", () => {
  const { unmount } = render(<TicTacToe size={4} />);
  play([1, 1], [1, 4], [1, 2], [2, 3], [1, 3], [3, 2], [2, 1], [4, 1]);
  expect(status()).toHaveTextContent("O wins");
  unmount();
  const second = render(<TicTacToe size={4} />);
  play([1, 2], [1, 1], [2, 2], [2, 1], [3, 2], [3, 1]);
  expect(status()).toHaveTextContent("X's turn");
  play([4, 2]);
  expect(status()).toHaveTextContent("X wins");
  second.unmount();
  render(<TicTacToe size={2} />);
  play([1, 1], [1, 2], [2, 2]);
  expect(status()).toHaveTextContent("X wins");
});
test("a full board without a line is a draw, and a win on the last move is a win", async () => {
  render(<App />);
  play([1, 1], [1, 2], [1, 3], [2, 2], [2, 1], [2, 3], [3, 2], [3, 1], [3, 3]);
  expect(status()).toHaveTextContent("Draw");
  await user.click(screen.getByRole("button", { name: "New game" }));
  expect(cell(1, 1)).toHaveTextContent(/^$/);
  play([1, 1], [2, 1], [1, 2], [2, 2], [2, 3], [3, 1], [3, 2], [3, 3], [1, 3]);
  expect(status()).toHaveTextContent("X wins");
});`,
  followUps: [
    {
      title: "Take it back",
      prompt: `<p>Add a button <b>Undo</b> that takes back the last move, also after the game has ended. It is disabled on an empty board.</p>`,
      tests: `
test("undo takes back moves, even the winning one", async () => {
  render(<App />);
  const undo = screen.getByRole("button", { name: "Undo" });
  expect(undo).toBeDisabled();
  play([1, 1], [2, 1], [1, 2], [2, 2], [1, 3]);
  await user.click(undo);
  expect(status()).toHaveTextContent("X's turn");
  expect(cell(1, 3)).toBeEnabled();
  expect(cell(1, 3)).toHaveTextContent(/^$/);
  await user.click(undo);
  expect(status()).toHaveTextContent("O's turn");
});`,
    },
  ],
  solutions: [
    {
      label: "the list of moves is the state",
      files: {
        "TicTacToe.jsx": `import { useMemo, useState } from "react";

function winningLines(size) {
  const range = Array.from({ length: size }, (_, i) => i);
  return [
    ...range.map((row) => range.map((col) => row * size + col)),
    ...range.map((col) => range.map((row) => row * size + col)),
    range.map((i) => i * size + i),
    range.map((i) => i * size + (size - 1 - i)),
  ];
}

export default function TicTacToe({ size = 3 }) {
  const [moves, setMoves] = useState([]); // cell indexes: X played the even ones, O the odd ones
  const lines = useMemo(() => winningLines(size), [size]);

  const board = Array(size * size).fill(null);
  moves.forEach((cell, i) => {
    board[cell] = i % 2 === 0 ? "X" : "O";
  });
  const line = lines.find((l) => board[l[0]] && l.every((cell) => board[cell] === board[l[0]]));
  const turn = moves.length % 2 === 0 ? "X" : "O";
  const over = !!line || moves.length === board.length;
  const status = line ? \`\${board[line[0]]} wins\` : over ? "Draw" : \`\${turn}'s turn\`;

  return (
    <section className="space-y-4">
      <p role="status" className="text-lg font-bold">
        {status}
      </p>
      <div className="inline-grid gap-1" style={{ gridTemplateColumns: \`repeat(\${size}, 4rem)\` }}>
        {board.map((mark, i) => (
          <button
            key={i}
            aria-label={\`Row \${Math.floor(i / size) + 1}, column \${(i % size) + 1}\`}
            disabled={!!mark || over}
            onClick={() => setMoves([...moves, i])}
            className={"size-16 rounded border text-2xl font-bold " + (line?.includes(i) ? "bg-green-200" : "bg-white")}
          >
            {mark}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button disabled={!moves.length} onClick={() => setMoves(moves.slice(0, -1))} className="rounded border px-3 py-1 disabled:opacity-40">
          Undo
        </button>
        <button onClick={() => setMoves([])} className="rounded border px-3 py-1">
          New game
        </button>
      </div>
    </section>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "checks for a draw before a win",
      files: {
        "TicTacToe.jsx": `import { useState } from "react";
export default function TicTacToe({ size = 3 }) {
  const [m, setM] = useState([]);
  const n = [...Array(size).keys()];
  const b = Array(size * size).fill(null);
  m.forEach((c, i) => (b[c] = i % 2 ? "O" : "X"));
  const lines = [...n.map((r) => n.map((c) => r * size + c)), ...n.map((c) => n.map((r) => r * size + c)), n.map((i) => i * size + i), n.map((i) => i * size + size - 1 - i)];
  const w = lines.find((l) => b[l[0]] && l.every((c) => b[c] === b[l[0]]));
  const s = m.length === b.length ? "Draw" : w ? b[w[0]] + " wins" : (m.length % 2 ? "O" : "X") + "'s turn";
  return (
    <>
      <p role="status">{s}</p>
      {b.map((x, i) => <button key={i} aria-label={"Row " + (Math.floor(i / size) + 1) + ", column " + ((i % size) + 1)} disabled={!!x || !!w} onClick={() => setM([...m, i])}>{x}</button>)}
      <button disabled={!m.length} onClick={() => setM(m.slice(0, -1))}>Undo</button>
      <button onClick={() => setM([])}>New game</button>
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> with the moves as the only state, undo is one line. With a board, a turn and a winner in state, it is a small project.`,
};
