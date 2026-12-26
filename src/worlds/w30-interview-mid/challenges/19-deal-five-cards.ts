import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-19",
  title: "Deal five cards",
  difficulty: 2,
  companies: ["Airbnb"],
  prompt: `<p>Deal a poker hand. For the tests, <code>App</code> takes <code>stepMs</code> (default 400).</p>
<ul>
<li><b>Deal</b> shuffles a full deck of 52 cards and shows five of them face down: five <code>&lt;li&gt;</code>s, each an element with <code>role="img"</code> named <b>Face-down card</b>.</li>
<li>They turn over one by one from left to right, <code>stepMs</code> apart. A visible card is named like <b>Ace of spades</b>, <b>10 of hearts</b> or <b>Queen of clubs</b>.</li>
<li>Deal is disabled while cards are turning over. Dealing again starts a new hand.</li>
<li>Export <code>createDeck()</code> and <code>shuffle(cards)</code> from <code>cards.js</code>. A card is <code>{ rank, suit }</code>, for example <code>{ rank: "Ace", suit: "spades" }</code>. <code>shuffle</code> returns a new array, and every order must be equally likely.</li>
</ul>`,
  hint: [
    `State: the hand and how many cards are revealed. A card is face up when its index is lower than that number.`,
    `Fisher–Yates: walk from the last card to the first and swap each with a random one at or before it. <code>sort(() =&gt; Math.random() - 0.5)</code> is not fair.`,
  ],
  files: {
    "App.jsx": `import { createDeck, shuffle } from "./cards";

export default function App({ stepMs = 400 }) {
  // TODO
  return <button>Deal</button>;
}
`,
    "cards.js": `export const SUITS = ["spades", "hearts", "diamonds", "clubs"];
export const RANKS = ["Ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King"];

export function createDeck() {
  // TODO
  return [];
}

export function shuffle(cards) {
  // TODO
  return cards;
}
`,
  },
  tests: `
import { createDeck, shuffle } from "./cards";
const cards = () => screen.queryAllByRole("img").map((c) => c.getAttribute("aria-label"));
const NAME = /^(Ace|[2-9]|10|Jack|Queen|King) of (spades|hearts|diamonds|clubs)$/;
const down = () => cards().filter((c) => c === "Face-down card").length;
test("a full deck of different cards", () => {
  const deck = createDeck();
  expect(deck).toHaveLength(52);
  expect(new Set(deck.map((c) => c.rank + c.suit)).size).toBe(52);
});
test("shuffle is fair and leaves its input alone", () => {
  const input = ["a", "b", "c"];
  const count = {};
  for (let i = 0; i < 12000; i++) { const s = shuffle(input).join(""); count[s] = (count[s] || 0) + 1; }
  expect(input).toEqual(["a", "b", "c"]);
  expect(Object.keys(count)).toHaveLength(6);
  for (const n of Object.values(count)) { expect(n).toBeGreaterThan(1700); expect(n).toBeLessThan(2300); }
});
test("deals five cards face down and turns them over in order", async () => {
  render(<App stepMs={120} />);
  expect(cards()).toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: "Deal" }));
  expect(down()).toBe(5);
  expect(screen.getByRole("button", { name: "Deal" })).toBeDisabled();
  await waitFor(() => expect(down()).toBe(3), { interval: 5 });
  expect(cards()[0]).toMatch(NAME);
  expect(cards()[1]).toMatch(NAME);
  await waitFor(() => expect(down()).toBe(0));
  expect(new Set(cards()).size).toBe(5);
  cards().forEach((c) => expect(c).toMatch(NAME));
});
test("can deal again", async () => {
  render(<App stepMs={10} />);
  await user.click(screen.getByRole("button", { name: "Deal" }));
  await waitFor(() => { expect(down()).toBe(0); expect(screen.getByRole("button", { name: "Deal" })).toBeEnabled(); });
  fireEvent.click(screen.getByRole("button", { name: "Deal" }));
  expect(cards()).toHaveLength(5);
  expect(down()).toBeGreaterThan(3);
});`,
  solutions: [
    {
      label: "a hand and a count of revealed cards",
      files: {
        "cards.js": `export const SUITS = ["spades", "hearts", "diamonds", "clubs"];
export const RANKS = ["Ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King"];

export const createDeck = () => SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })));

/** Fisher–Yates: every order is equally likely. */
export function shuffle(cards) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
`,
        "App.jsx": `import { useEffect, useState } from "react";
import { createDeck, shuffle } from "./cards";

const HAND = 5;
const SYMBOL = { spades: "♠", hearts: "♥", diamonds: "♦", clubs: "♣" };

function Card({ card, faceUp }) {
  const red = card.suit === "hearts" || card.suit === "diamonds";
  const short = card.rank === "10" ? "10" : card.rank[0];
  return (
    <div
      role="img"
      aria-label={faceUp ? \`\${card.rank} of \${card.suit}\` : "Face-down card"}
      className={
        "grid h-28 w-20 place-items-center rounded-lg border text-2xl font-bold shadow transition-transform duration-300 " +
        (faceUp ? "bg-white " + (red ? "text-red-600" : "text-slate-900") : "-scale-x-100 bg-indigo-700")
      }
    >
      {faceUp && \`\${short}\${SYMBOL[card.suit]}\`}
    </div>
  );
}

export default function App({ stepMs = 400 }) {
  const [hand, setHand] = useState([]);
  const [revealed, setRevealed] = useState(0);
  const dealing = revealed < hand.length;

  useEffect(() => {
    if (!dealing) return;
    const id = setTimeout(() => setRevealed(revealed + 1), stepMs);
    return () => clearTimeout(id);
  }, [dealing, revealed, stepMs]);

  function deal() {
    setHand(shuffle(createDeck()).slice(0, HAND));
    setRevealed(0);
  }

  return (
    <main className="space-y-6 p-6">
      <button onClick={deal} disabled={dealing} className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
        Deal
      </button>
      <ul className="flex gap-3">
        {hand.map((card, i) => (
          <li key={\`\${card.rank}-\${card.suit}\`}>
            <Card card={card} faceUp={i < revealed} />
          </li>
        ))}
      </ul>
    </main>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "a random sort",
      files: {
        "cards.js": `export const SUITS = ["spades", "hearts", "diamonds", "clubs"];
export const RANKS = ["Ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King"];
export const createDeck = () => SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })));
export const shuffle = (c) => [...c].sort(() => Math.random() - 0.5);
`,
        "App.jsx": `import { useEffect, useState } from "react";
import { createDeck, shuffle } from "./cards";
export default function App({ stepMs = 400 }) {
  const [h, setH] = useState([]), [n, setN] = useState(0);
  useEffect(() => { if (n >= h.length) return; const t = setTimeout(() => setN(n + 1), stepMs); return () => clearTimeout(t); }, [n, h]);
  return (<><button disabled={n < h.length} onClick={() => { setH(shuffle(createDeck()).slice(0, 5)); setN(0); }}>Deal</button><ul>{h.map((c, i) => <li key={i}><div role="img" aria-label={i < n ? c.rank + " of " + c.suit : "Face-down card"} /></li>)}</ul></>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> a deck built from data, a correct shuffle, and an animation driven by one number instead of a flag on every card.`,
};
