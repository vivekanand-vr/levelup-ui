import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-24",
  title: "Memory game",
  difficulty: 3,
  companies: ["Uber", "Harness"],
  prompt: `<p>Write <code>MemoryGame</code> in <code>MemoryGame.jsx</code>. Props: <code>symbols</code> (each is on two cards) and <code>hideMs</code> (default 800).</p>
<ul>
<li>Two buttons per symbol, shuffled when a game starts, named <b>Card 1</b>, <b>Card 2</b> … by position. A face-up card shows its symbol as text; a face-down card shows nothing.</li>
<li>Clicking turns a card over. Two equal cards stay open and are disabled. Two different ones turn back after <code>hideMs</code>; until then further clicks are ignored.</li>
<li>Show <b>Moves: 1</b>: every pair turned over is one move. When all pairs are found show <b>Solved in 4 moves!</b> and a button <b>Play again</b>.</li>
</ul>`,
  hint: [
    `State: the shuffled cards, the indexes that are open right now (0 to 2) and the found symbols. A card is face up if its index is open or its symbol is found.`,
  ],
  files: {
    "App.jsx": `import MemoryGame from "./MemoryGame";

export default function App() {
  return (
    <main className="p-6">
      <MemoryGame symbols={["🍎", "🍋", "🍇", "🥝", "🍒", "🥥"]} />
    </main>
  );
}
`,
    "MemoryGame.jsx": `export default function MemoryGame({ symbols, hideMs = 800 }) {
  // TODO
  return <p>Moves: 0</p>;
}
`,
  },
  tests: `
import MemoryGame from "./MemoryGame";
const cards = () => screen.getAllByRole("button", { name: /^Card \\d+/ });
const flip = (i) => fireEvent.click(cards()[i]);
const face = (i) => cards()[i].textContent.trim();
const open = () => cards().map((_, i) => i).filter((i) => face(i));
/** Turns pairs over until every position is known: returns symbol -> [i, j]. */
const learn = async () => { const map = {}; const n = cards().length; for (let i = 0; i < n; i += 2) { flip(i); flip(i + 1); for (const k of [i, i + 1]) (map[face(k)] ??= []).push(k); await waitFor(() => { const up = open(); expect(up.every((k) => up.filter((j) => face(j) === face(k)).length === 2)).toBe(true); }, { interval: 5 }); } return map; };
test("starts face down, and a click shows one card", () => {
  render(<App />);
  expect(cards()).toHaveLength(12);
  expect(open()).toEqual([]);
  flip(3);
  expect(open()).toEqual([3]);
  flip(3);
  expect(open()).toEqual([3]);
  expect(screen.getByText("Moves: 0")).toBeInTheDocument();
});
test("different cards turn back, equal cards stay", async () => {
  render(<MemoryGame symbols={["A", "B", "C"]} hideMs={40} />);
  const map = await learn();
  const [a, b] = Object.values(map);
  const before = open();
  if (!before.includes(a[0]) && !before.includes(b[0])) {
    flip(a[0]);
    flip(b[0]);
    flip(b[1]);
    expect(open().sort()).toEqual([...before, a[0], b[0]].sort());
    await waitFor(() => expect(open()).toEqual(before), { interval: 5 });
  }
  if (!before.includes(a[0])) { flip(a[0]); flip(a[1]); }
  await act(() => sleep(80));
  expect(face(a[0])).toBe(face(a[1]));
  expect(face(a[0])).not.toBe("");
  expect(cards()[a[0]]).toBeDisabled();
});
test("counts the moves and can be played again", async () => {
  render(<MemoryGame symbols={["A", "B"]} hideMs={30} />);
  const map = await learn();
  for (const pair of Object.values(map)) if (!face(pair[0])) pair.forEach(flip);
  const done = await screen.findByText(/^Solved in \\d+ moves!$/);
  expect(["Solved in 2 moves!", "Solved in 4 moves!"].includes(done.textContent)).toBe(true);
  await user.click(screen.getByRole("button", { name: "Play again" }));
  expect(open()).toEqual([]);
  expect(screen.getByText("Moves: 0")).toBeInTheDocument();
});
test("shuffles", () => {
  const orders = new Set();
  for (let g = 0; g < 6; g++) {
    const { unmount } = render(<MemoryGame symbols={["A", "B", "C", "D", "E", "F"]} hideMs={9999} />);
    flip(0);
    flip(1);
    orders.add(face(0) + face(1));
    unmount();
  }
  expect(orders.size).toBeGreaterThan(1);
});`,
  solutions: [
    {
      label: "open cards and found symbols",
      files: {
        "MemoryGame.jsx": `import { useEffect, useState } from "react";

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const newGame = (symbols) => ({ cards: shuffle([...symbols, ...symbols]), open: [], found: [], moves: 0 });

export default function MemoryGame({ symbols, hideMs = 800 }) {
  const [game, setGame] = useState(() => newGame(symbols));
  const { cards, open, found, moves } = game;
  const solved = found.length === symbols.length;

  // Two cards are still open: they were different
  useEffect(() => {
    if (open.length < 2) return;
    const id = setTimeout(() => setGame((g) => ({ ...g, open: [] })), hideMs);
    return () => clearTimeout(id);
  }, [open, hideMs]);

  function flip(i) {
    if (open.length === 2 || open.includes(i)) return;
    if (open.length === 0) return setGame({ ...game, open: [i] });
    const isPair = cards[open[0]] === cards[i];
    setGame({
      ...game,
      moves: moves + 1,
      open: isPair ? [] : [open[0], i],
      found: isPair ? [...found, cards[i]] : found,
    });
  }

  return (
    <section className="space-y-4">
      <p>Moves: {moves}</p>
      <div className="grid w-fit grid-cols-4 gap-2">
        {cards.map((symbol, i) => {
          const isFound = found.includes(symbol);
          const faceUp = isFound || open.includes(i);
          return (
            <button
              key={i}
              aria-label={\`Card \${i + 1}\${faceUp ? \`, \${symbol}\` : ""}\`}
              disabled={isFound}
              onClick={() => flip(i)}
              className={"size-16 rounded-lg border text-3xl " + (faceUp ? "bg-white" : "bg-indigo-600")}
            >
              {faceUp && symbol}
            </button>
          );
        })}
      </div>
      {solved && (
        <div role="status">
          <p className="font-bold">Solved in {moves} moves!</p>
          <button onClick={() => setGame(newGame(symbols))} className="underline">
            Play again
          </button>
        </div>
      )}
    </section>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "a third card can be opened",
      files: {
        "MemoryGame.jsx": `import { useState } from "react";
const mk = (s) => [...s, ...s].map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export default function MemoryGame({ symbols, hideMs = 800 }) {
  const [c, setC] = useState(() => mk(symbols)), [o, setO] = useState([]), [f, setF] = useState([]), [m, setM] = useState(0);
  const flip = (i) => { if (o.includes(i)) return; const n = [...o, i]; setO(n); if (n.length === 2) { setM(m + 1); if (c[n[0]] === c[n[1]]) { setF([...f, c[i]]); setO([]); } else setTimeout(() => setO([]), hideMs); } };
  return (<><p>Moves: {m}</p>{c.map((s, i) => <button key={i} aria-label={"Card " + (i + 1)} disabled={f.includes(s)} onClick={() => flip(i)}>{f.includes(s) || o.includes(i) ? s : ""}</button>)}{f.length === symbols.length && <><p>Solved in {m} moves!</p><button onClick={() => { setC(mk(symbols)); setF([]); setM(0); setO([]); }}>Play again</button></>}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> what happens between the second card and the timeout: a third click, or a new game while the timer runs. Both are safe when the timer belongs to an effect.`,
};
