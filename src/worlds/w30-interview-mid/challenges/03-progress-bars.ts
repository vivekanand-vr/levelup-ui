import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-03",
  title: "Progress bars, three at a time",
  difficulty: 3,
  companies: ["Uber", "MakeMyTrip", "CommerceIQ", "Kotak"],
  prompt: `<p>A button <b>Add</b> starts a progress bar that fills over a few seconds. For the tests, <code>App</code> takes <code>durationMs</code> (default 3000).</p>
<ul>
<li>Every click adds a bar below the others: <code>role="progressbar"</code>, named <b>Bar 1</b>, <b>Bar 2</b> …, with <code>aria-valuenow</code> going from 0 to 100.</li>
<li>At most <b>three</b> bars run at the same time. Later ones wait at 0 and start as soon as one finishes, in order.</li>
</ul>`,
  hint: [
    `Do not store "running". A bar runs when it is one of the first three that are not finished: that is a calculation.`,
    `Keep one list of progress values and one interval that moves the first three unfinished ones.`,
  ],
  files: {
    "App.jsx": `export default function App({ durationMs = 3000 }) {
  // TODO
  return <button>Add</button>;
}
`,
  },
  tests: `
const add = async (n) => { for (let i = 0; i < n; i++) fireEvent.click(screen.getByRole("button", { name: "Add" })); };
const values = () => screen.queryAllByRole("progressbar").map((b) => Math.round(Number(b.getAttribute("aria-valuenow"))));
test("each click adds a bar that fills up", async () => {
  render(<App durationMs={200} />);
  expect(values()).toEqual([]);
  await add(1);
  expect(screen.getByRole("progressbar", { name: "Bar 1" })).toBeInTheDocument();
  expect(values()[0]).toBeLessThan(50);
  await waitFor(() => expect(values()).toEqual([100]));
});
test("three run at once, the others wait at 0", async () => {
  render(<App durationMs={900} />);
  await add(5);
  await waitFor(() => expect(values().slice(0, 3).every((v) => v > 10)).toBe(true));
  expect(values().slice(3)).toEqual([0, 0]);
});
test("waiting bars start in order when others finish", async () => {
  render(<App durationMs={250} />);
  await add(4);
  await waitFor(() => { const v = values(); expect(v[3]).toBeGreaterThan(0); expect(v.filter((x) => x === 100).length).toBeGreaterThan(0); }, { interval: 10 });
  await waitFor(() => expect(values()).toEqual([100, 100, 100, 100]));
});
test("a bar added later still fills", async () => {
  render(<App durationMs={120} />);
  await add(1);
  await waitFor(() => expect(values()).toEqual([100]));
  await add(1);
  expect(values()[1]).toBeLessThan(60);
  await waitFor(() => expect(values()).toEqual([100, 100]));
});`,
  followUps: [
    {
      title: "Pause and resume",
      prompt: `<p>Add a button that reads <b>Pause</b>, or <b>Resume</b> while paused. Pausing freezes every bar where it is; new bars can still be added, but do not start.</p>`,
      tests: `
test("Pause freezes everything, Resume continues", async () => {
  render(<App durationMs={800} />);
  await add(2);
  await waitFor(() => expect(values()[0]).toBeGreaterThan(10));
  fireEvent.click(screen.getByRole("button", { name: "Pause" }));
  await add(1);
  const frozen = values();
  await act(() => sleep(200));
  expect(values()).toEqual(frozen);
  expect(frozen[2]).toBe(0);
  fireEvent.click(screen.getByRole("button", { name: "Resume" }));
  await waitFor(() => expect(values()[2]).toBeGreaterThan(0));
  await waitFor(() => expect(values()).toEqual([100, 100, 100]));
});`,
    },
  ],
  solutions: [
    {
      label: "one interval for all bars",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

const LIMIT = 3;
const TICK = 50;

/** The first LIMIT unfinished bars move forward; everything else stays as it is. */
function advance(bars, step) {
  let running = 0;
  return bars.map((value) => (value < 100 && running++ < LIMIT ? Math.min(100, value + step) : value));
}

export default function App({ durationMs = 3000 }) {
  const [bars, setBars] = useState([]); // one number from 0 to 100 per bar
  const [paused, setPaused] = useState(false);
  const active = !paused && bars.some((value) => value < 100);

  useEffect(() => {
    if (!active) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const step = ((now - last) / durationMs) * 100; // real time, so a late tick does not slow the bar down
      last = now;
      setBars((prev) => advance(prev, step));
    }, Math.min(TICK, durationMs / 10));
    return () => clearInterval(id);
  }, [active, durationMs]);

  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <div className="flex gap-2">
        <button onClick={() => setBars((prev) => [...prev, 0])} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
          Add
        </button>
        <button onClick={() => setPaused(!paused)} className="rounded-lg border px-4 py-2">
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
      {bars.map((value, i) => (
        <div
          key={i}
          role="progressbar"
          aria-label={\`Bar \${i + 1}\`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(value)}
          className="h-4 overflow-hidden rounded-full bg-slate-200"
        >
          <div style={{ width: \`\${value}%\` }} className="h-full bg-green-500" />
        </div>
      ))}
    </main>
  );
}
`,
      },
      note: `The other common answer lets CSS animate each bar and listens for <code>onTransitionEnd</code>. It is smoother and needs fewer renders, but pausing gets harder (<code>animation-play-state</code>).`,
    },
  ],
  traps: [
    {
      label: "no limit",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
export default function App({ durationMs = 3000 }) {
  const [bars, setBars] = useState([]);
  const [paused, setPaused] = useState(false);
  useEffect(() => { if (paused) return; const id = setInterval(() => setBars((p) => p.map((v) => Math.min(100, v + 10))), durationMs / 10); return () => clearInterval(id); }, [paused]);
  return (
    <>
      <button onClick={() => setBars((p) => [...p, 0])}>Add</button>
      <button onClick={() => setPaused(!paused)}>{paused ? "Resume" : "Pause"}</button>
      {bars.map((v, i) => <div key={i} role="progressbar" aria-label={"Bar " + (i + 1)} aria-valuenow={v} />)}
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the limit as a rule in one place. The queue is not a second list: it is simply the unfinished bars after the third.`,
};
