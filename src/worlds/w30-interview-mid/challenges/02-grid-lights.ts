import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-02",
  title: "Grid lights",
  difficulty: 2,
  companies: ["Uber", "Rippling"],
  prompt: `<p>Write <code>GridLights</code> in <code>GridLights.jsx</code>. It takes a <code>matrix</code> of 1s and 0s and <code>stepMs</code> (default 300).</p>
<ul>
<li>Each 1 is a cell: a button named <b>Light 1</b>, <b>Light 2</b> …, counted from left to right and top to bottom. Each 0 is an empty gap, not a button.</li>
<li>Clicking a cell switches it on (<code>aria-pressed="true"</code>). Clicking it again does nothing.</li>
<li>When all are on, they switch off one by one, <code>stepMs</code> apart, in the <b>reverse</b> of the order in which they were clicked.</li>
<li>Clicks while they are switching off are ignored. Afterwards the game can start again.</li>
</ul>`,
  hint: [
    `One array holds everything: the cells in the order they were clicked. "On" means "in the array"; switching off removes the last one.`,
  ],
  files: {
    "App.jsx": `import GridLights from "./GridLights";

const SHAPE = [
  [1, 1, 1],
  [1, 0, 1],
  [1, 1, 1],
];

export default function App() {
  return (
    <main className="p-6">
      <GridLights matrix={SHAPE} />
    </main>
  );
}
`,
    "GridLights.jsx": `export default function GridLights({ matrix, stepMs = 300 }) {
  // TODO
  return <p>{matrix.length} rows</p>;
}
`,
  },
  tests: `
import GridLights from "./GridLights";
const light = (n) => screen.getByRole("button", { name: "Light " + n });
const on = () => screen.getAllByRole("button").filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => Number((b.getAttribute("aria-label") || b.textContent).replace("Light ", "")));
const L = [[1, 1], [1, 0]];
test("draws the shape", () => {
  render(<App />);
  expect(screen.getAllByRole("button")).toHaveLength(8);
  expect(on()).toEqual([]);
});
test("clicking switches a light on, once", async () => {
  render(<App />);
  await user.click(light(5));
  await user.click(light(2));
  await user.click(light(5));
  expect(on()).toEqual([2, 5]);
});
test("switches off in reverse order", async () => {
  render(<GridLights matrix={L} stepMs={120} />);
  for (const n of [2, 3, 1]) fireEvent.click(light(n));
  expect(on()).toEqual([1, 2, 3]);
  await waitFor(() => expect(on()).toEqual([2, 3]), { interval: 10 });
  await waitFor(() => expect(on()).toEqual([2]), { interval: 10 });
  await waitFor(() => expect(on()).toEqual([]), { interval: 10 });
});
test("ignores clicks while switching off, then starts again", async () => {
  render(<GridLights matrix={L} stepMs={80} />);
  for (const n of [1, 2, 3]) fireEvent.click(light(n));
  await waitFor(() => expect(on()).toEqual([1, 2]), { interval: 10 });
  fireEvent.click(light(3));
  expect(on()).toEqual([1, 2]);
  await waitFor(() => expect(on()).toEqual([]), { interval: 10 });
  fireEvent.click(light(3));
  await act(() => sleep(120));
  expect(on()).toEqual([3]);
});`,
  solutions: [
    {
      label: "the click order is the state",
      files: {
        "GridLights.jsx": `import { useEffect, useState } from "react";

export default function GridLights({ matrix, stepMs = 300 }) {
  const [order, setOrder] = useState([]); // cell numbers, in the order they were clicked
  const [clearing, setClearing] = useState(false);
  const cells = matrix.flat();
  const total = cells.filter(Boolean).length;

  useEffect(() => {
    if (!clearing) return;
    const id = setInterval(() => setOrder((prev) => prev.slice(0, -1)), stepMs);
    return () => clearInterval(id);
  }, [clearing, stepMs]);

  if (clearing && order.length === 0) setClearing(false); // the last one is off

  function switchOn(n) {
    if (clearing || order.includes(n)) return;
    const next = [...order, n];
    setOrder(next);
    if (next.length === total) setClearing(true);
  }

  let n = 0;
  return (
    <div className="inline-grid gap-3" style={{ gridTemplateColumns: \`repeat(\${matrix[0].length}, 4rem)\` }}>
      {cells.map((cell, i) => {
        if (!cell) return <span key={i} />;
        const number = ++n;
        return (
          <button
            key={i}
            aria-label={\`Light \${number}\`}
            aria-pressed={order.includes(number)}
            onClick={() => switchOn(number)}
            className="size-16 rounded-lg border-2 border-slate-400 transition-colors aria-pressed:bg-green-500"
          />
        );
      })}
    </div>
  );
}
`,
      },
      note: `Setting state during rendering is allowed for this one case: adjusting state when other state has changed. An effect would work as well, with one extra render.`,
    },
  ],
  traps: [
    {
      label: "switches off in the order they were clicked",
      files: {
        "GridLights.jsx": `import { useEffect, useState } from "react";
export default function GridLights({ matrix, stepMs = 300 }) {
  const [order, setOrder] = useState([]);
  const [off, setOff] = useState(false);
  const cells = matrix.flat();
  const total = cells.filter(Boolean).length;
  useEffect(() => { if (!off) return; const id = setInterval(() => setOrder((p) => p.slice(1)), stepMs); return () => clearInterval(id); }, [off]);
  useEffect(() => { if (order.length === total) setOff(true); if (!order.length) setOff(false); }, [order]);
  let n = 0;
  return cells.map((c, i) => { if (!c) return null; const k = ++n; return <button key={i} aria-label={"Light " + k} aria-pressed={order.includes(k)} onClick={() => !off && !order.includes(k) && setOrder([...order, k])} />; });
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the state. A grid of booleans plus a separate list of the order can disagree; one ordered array cannot.`,
};
