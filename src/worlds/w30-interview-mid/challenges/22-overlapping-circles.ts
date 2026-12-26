import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-22",
  title: "Overlapping circles",
  difficulty: 2,
  companies: ["Uber"],
  prompt: `<p>Build a drawing area: an element with <code>data-testid="board"</code>.</p>
<ul>
<li>A click draws a circle with radius <b>40</b> around the pointer: an element with <code>data-testid="circle"</code>, placed with <code>left</code> and <code>top</code> in pixels, 80 pixels wide and high.</li>
<li>Circles that overlap another one have <code>data-overlap="true"</code>, all others <code>"false"</code>. Circles that only touch do not overlap.</li>
<li>Show <b>Overlapping: 2</b>, the number of circles that overlap. <b>Undo</b> removes the newest circle, <b>Clear</b> removes all.</li>
</ul>
<p>Positions are measured from the top left corner of the board, wherever it is on the page.</p>`,
  hint: [
    `Two circles overlap when the distance between their centres is smaller than the sum of the radii. <code>Math.hypot(dx, dy)</code> gives the distance.`,
    `<code>e.clientX</code> is measured from the window. Subtract <code>board.getBoundingClientRect().left</code>.`,
  ],
  files: {
    "App.jsx": `export default function App() {
  // TODO
  return <div data-testid="board" className="relative h-96 border" />;
}
`,
  },
  tests: `
const board = () => screen.getByTestId("board");
const circles = () => screen.queryAllByTestId("circle");
const overlap = () => circles().map((c) => c.getAttribute("data-overlap") === "true");
const click = (x, y) => fireEvent.click(board(), { clientX: x, clientY: y });
test("draws a circle around the pointer", () => {
  render(<App />);
  board().getBoundingClientRect = () => ({ left: 100, top: 50, right: 700, bottom: 450, width: 600, height: 400, x: 100, y: 50 });
  click(300, 200);
  expect(circles()).toHaveLength(1);
  const s = circles()[0].style;
  expect([s.left, s.top, s.width, s.height]).toEqual(["160px", "110px", "80px", "80px"]);
});
test("marks every circle that overlaps another", () => {
  render(<App />);
  click(100, 100);
  click(300, 100);
  expect(overlap()).toEqual([false, false]);
  click(150, 100);
  expect(overlap()).toEqual([true, false, true]);
  expect(screen.getByText("Overlapping: 2")).toBeInTheDocument();
});
test("measures real circles, not their boxes", () => {
  render(<App />);
  click(100, 100);
  click(160, 160);
  expect(overlap()).toEqual([false, false]);
  click(180, 100);
  expect(overlap()[0]).toBe(false);
  click(155, 155);
  expect(overlap()).toEqual([true, true, true, true]);
});
test("Undo and Clear update the marks", async () => {
  render(<App />);
  click(100, 100);
  click(120, 100);
  await user.click(screen.getByRole("button", { name: "Undo" }));
  expect(overlap()).toEqual([false]);
  await user.click(screen.getByRole("button", { name: "Clear" }));
  expect(circles()).toHaveLength(0);
  expect(screen.getByText("Overlapping: 0")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "only the centres are state",
      files: {
        "App.jsx": `import { useState } from "react";

const RADIUS = 40;

const overlaps = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 2 * RADIUS;

export default function App() {
  const [circles, setCircles] = useState([]); // centres: { x, y }
  const marked = circles.map((c) => circles.some((other) => other !== c && overlaps(c, other)));

  function draw(e) {
    const box = e.currentTarget.getBoundingClientRect();
    setCircles([...circles, { x: e.clientX - box.left, y: e.clientY - box.top }]);
  }

  return (
    <main className="space-y-3 p-6">
      <div className="flex gap-3">
        <button onClick={() => setCircles(circles.slice(0, -1))} disabled={!circles.length}>
          Undo
        </button>
        <button onClick={() => setCircles([])}>Clear</button>
        <p>Overlapping: {marked.filter(Boolean).length}</p>
      </div>
      <div data-testid="board" onClick={draw} className="relative h-96 overflow-hidden rounded-xl border">
        {circles.map((c, i) => (
          <div
            key={i}
            data-testid="circle"
            data-overlap={marked[i]}
            style={{ left: c.x - RADIUS, top: c.y - RADIUS, width: 2 * RADIUS, height: 2 * RADIUS }}
            className={"pointer-events-none absolute rounded-full opacity-60 " + (marked[i] ? "bg-red-500" : "bg-blue-500")}
          />
        ))}
      </div>
    </main>
  );
}
`,
      },
      note: `Comparing every pair is O(n²): fine for hundreds of circles. For thousands, put the circles into a grid of cells and compare only with the neighbouring cells.`,
    },
  ],
  traps: [
    {
      label: "compares squares instead of circles",
      files: {
        "App.jsx": `import { useState } from "react";
export default function App() {
  const [c, setC] = useState([]);
  const hit = c.map((a) => c.some((b) => b !== a && Math.abs(a.x - b.x) < 80 && Math.abs(a.y - b.y) < 80));
  return (<><button onClick={() => setC(c.slice(0, -1))}>Undo</button><button onClick={() => setC([])}>Clear</button><p>Overlapping: {hit.filter(Boolean).length}</p><div data-testid="board" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setC([...c, { x: e.clientX - r.left, y: e.clientY - r.top }]); }}>{c.map((a, i) => <div key={i} data-testid="circle" data-overlap={hit[i]} style={{ left: a.x - 40, top: a.y - 40, width: 80, height: 80 }} />)}</div></>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> coordinates relative to the board, and the overlap calculated from the positions. Storing an <code>overlap</code> flag on each circle breaks as soon as one is removed.`,
};
