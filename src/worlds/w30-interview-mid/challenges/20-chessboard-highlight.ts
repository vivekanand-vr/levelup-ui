import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-20",
  title: "Chessboard highlight",
  difficulty: 2,
  companies: ["Amazon", "Intuit"],
  prompt: `<p>Write <code>Chessboard</code> in <code>Chessboard.jsx</code> with <code>size</code> (default 8).</p>
<ul>
<li>A board of <code>size</code> × <code>size</code> buttons named like in chess: the bottom left is <b>a1</b>, the file (letter) grows to the right and the rank (number) grows upwards. The first button in the document is <b>a8</b>.</li>
<li>Dark squares have <code>data-color="dark"</code>, the others <code>"light"</code>. a1 is dark.</li>
<li>Clicking a square selects it (<code>aria-pressed="true"</code>) and deselects the previous one. Clicking it again deselects it.</li>
</ul>`,
  hint: [`One loop over the rows from the top, one over the columns. The colour depends on whether row + column is even.`],
  files: {
    "App.jsx": `import Chessboard from "./Chessboard";

export default function App() {
  return (
    <main className="p-6">
      <Chessboard />
    </main>
  );
}
`,
    "Chessboard.jsx": `export default function Chessboard({ size = 8 }) {
  // TODO
  return <p>{size} by {size}</p>;
}
`,
  },
  tests: `
import Chessboard from "./Chessboard";
const square = (name) => screen.getByLabelText(new RegExp("^" + name + "(,|$)"));
const names = () => screen.getAllByRole("button").map((b) => b.getAttribute("aria-label").split(",")[0]);
const selected = () => screen.getAllByRole("button").filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.getAttribute("aria-label").split(",")[0]);
test("names the squares like a chessboard", () => {
  render(<App />);
  expect(names()).toHaveLength(64);
  expect(names()[0]).toBe("a8");
  expect(names()[7]).toBe("h8");
  expect(names()[56]).toBe("a1");
});
test("colours alternate, on even and odd sizes", () => {
  const { unmount } = render(<App />);
  for (const [n, c] of [["a1", "dark"], ["b1", "light"], ["a2", "light"], ["h8", "dark"], ["h1", "light"]]) expect(square(n)).toHaveAttribute("data-color", c);
  unmount();
  render(<Chessboard size={5} />);
  expect(names()).toHaveLength(25);
  expect(square("a1")).toHaveAttribute("data-color", "dark");
  expect(square("e5")).toHaveAttribute("data-color", "dark");
});
test("selects one square at a time", async () => {
  render(<App />);
  expect(selected()).toEqual([]);
  await user.click(square("e4"));
  await user.click(square("d5"));
  expect(selected()).toEqual(["d5"]);
  await user.click(square("d5"));
  expect(selected()).toEqual([]);
});`,
  followUps: [
    {
      title: "Pieces that move",
      prompt: `<p>The board takes <code>pieces</code>, such as <code>{ b1: "knight", a1: "rook" }</code>. A square with a piece is named <b>b1, knight</b>.</p>
<ul>
<li>Selecting a square with a piece gives every square it can reach <code>data-target="true"</code>.</li>
<li>Clicking a target moves the piece there and clears the selection. Clicking any other square selects that one.</li>
<li>Support the <b>knight</b> and the <b>rook</b>. Pieces never move onto another piece, and a rook cannot jump over one. Put the rules in one place, so that adding a bishop is easy.</li>
</ul>`,
      tests: `
const targets = () => screen.getAllByRole("button").filter((b) => b.getAttribute("data-target") === "true").map((b) => b.getAttribute("aria-label").split(",")[0]).sort();
test("a knight jumps", async () => {
  render(<Chessboard pieces={{ b1: "knight", d2: "rook" }} />);
  await user.click(screen.getByLabelText("b1, knight"));
  expect(targets()).toEqual(["a3", "c3"]);
  await user.click(square("c3"));
  expect(screen.getByLabelText("c3, knight")).toBeInTheDocument();
  expect(square("b1")).toHaveAttribute("aria-label", "b1");
  expect(targets()).toEqual([]);
  expect(selected()).toEqual([]);
});
test("a rook slides until something is in the way", async () => {
  render(<Chessboard size={5} pieces={{ b2: "rook", b4: "knight", d2: "rook" }} />);
  await user.click(screen.getByLabelText("b2, rook"));
  expect(targets()).toEqual(["a2", "b1", "b3", "c2"]);
});
test("clicking elsewhere selects instead of moving", async () => {
  render(<Chessboard pieces={{ a1: "rook" }} />);
  await user.click(screen.getByLabelText("a1, rook"));
  await user.click(square("c3"));
  expect(selected()).toEqual(["c3"]);
  expect(screen.getByLabelText("a1, rook")).toBeInTheDocument();
});`,
    },
  ],
  solutions: [
    {
      label: "rules as data: steps, and whether the piece slides",
      files: {
        "Chessboard.jsx": `import { useState } from "react";

const RULES = {
  knight: { steps: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], slides: false },
  rook: { steps: [[1, 0], [-1, 0], [0, 1], [0, -1]], slides: true },
  // bishop: { steps: [[1, 1], [1, -1], [-1, 1], [-1, -1]], slides: true },
};
const SYMBOL = { knight: "♞", rook: "♜" };

const nameOf = (file, rank) => String.fromCharCode(97 + file) + (rank + 1);
const positionOf = (name) => [name.charCodeAt(0) - 97, Number(name.slice(1)) - 1];

function targetsOf(name, pieces, size) {
  const rule = RULES[pieces[name]];
  if (!rule) return [];
  const targets = [];
  for (const [dx, dy] of rule.steps) {
    let [file, rank] = positionOf(name);
    do {
      file += dx;
      rank += dy;
      const inside = file >= 0 && file < size && rank >= 0 && rank < size;
      if (!inside || pieces[nameOf(file, rank)]) break;
      targets.push(nameOf(file, rank));
    } while (rule.slides);
  }
  return targets;
}

export default function Chessboard({ size = 8, pieces: initialPieces = {} }) {
  const [pieces, setPieces] = useState(initialPieces);
  const [selected, setSelected] = useState(null);
  const targets = selected ? targetsOf(selected, pieces, size) : [];

  function handleClick(name) {
    if (targets.includes(name)) {
      const { [selected]: piece, ...others } = pieces;
      setPieces({ ...others, [name]: piece });
      setSelected(null);
    } else {
      setSelected(name === selected ? null : name);
    }
  }

  const indexes = Array.from({ length: size }, (_, i) => i);
  return (
    <div className="inline-grid border" style={{ gridTemplateColumns: \`repeat(\${size}, 3rem)\` }}>
      {indexes.toReversed().flatMap((rank) =>
        indexes.map((file) => {
          const name = nameOf(file, rank);
          const piece = pieces[name];
          const dark = (file + rank) % 2 === 0;
          return (
            <button
              key={name}
              aria-label={piece ? \`\${name}, \${piece}\` : name}
              aria-pressed={name === selected}
              data-color={dark ? "dark" : "light"}
              data-target={targets.includes(name)}
              onClick={() => handleClick(name)}
              className={
                "size-12 text-3xl data-[target=true]:bg-green-300 aria-pressed:bg-yellow-300 " + (dark ? "bg-amber-700" : "bg-amber-100")
              }
            >
              {SYMBOL[piece]}
            </button>
          );
        }),
      )}
    </div>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "colours by index",
      files: {
        "Chessboard.jsx": `import { useState } from "react";
export default function Chessboard({ size = 8 }) {
  const [s, setS] = useState(null);
  return Array.from({ length: size * size }, (_, i) => {
    const n = String.fromCharCode(97 + (i % size)) + (size - Math.floor(i / size));
    return <button key={n} aria-label={n} aria-pressed={s === n} data-color={i % 2 ? "dark" : "light"} onClick={() => setS(s === n ? null : n)} />;
  });
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> extensibility was the reported point. A new piece should be one line of data, not another <code>if</code>.`,
};
