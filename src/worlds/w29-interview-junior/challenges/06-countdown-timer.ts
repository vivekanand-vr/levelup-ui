import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-06",
  title: "Countdown timer",
  difficulty: 2,
  companies: ["Amazon", "MakeMyTrip"],
  prompt: `<p>Build a countdown timer. For the tests, <code>App</code> takes a prop <code>secondMs</code>: how long one "second" lasts (default 1000).</p>
<ul>
<li>A number box labelled <b>Seconds</b>, starting at 60.</li>
<li>The time left in an element with <code>role="timer"</code>, as minutes and seconds: <b>01:00</b>. Before starting it follows the number box.</li>
<li><b>Start</b> begins the countdown and becomes <b>Pause</b>. After pausing, <b>Start</b> continues from the time that was left.</li>
<li><b>Reset</b> stops and goes back to the full duration.</li>
<li>At zero it stops at <b>00:00</b> and shows <b>Time's up!</b></li>
</ul>`,
  hint: [
    `State: the duration, the seconds left, and whether it is running. An effect that depends on <code>running</code> owns the interval and clears it.`,
    `Stopping at zero can be derived: the interval should exist only while <code>running &amp;&amp; left &gt; 0</code>.`,
  ],
  files: {
    "App.jsx": `export default function App({ secondMs = 1000 }) {
  // TODO
  return <p role="timer">01:00</p>;
}
`,
  },
  tests: `
const timer = () => screen.getByRole("timer");
const press = (name) => user.click(screen.getByRole("button", { name }));
const set = (n) => fireEvent.change(screen.getByLabelText("Seconds"), { target: { value: String(n) } });
const shown = () => { const [m, s] = timer().textContent.split(":").map(Number); return m * 60 + s; };
test("shows minutes and seconds, and follows the number box", () => {
  render(<App />);
  expect(timer()).toHaveTextContent("01:00");
  set(605);
  expect(timer()).toHaveTextContent("10:05");
});
test("counts down to zero and stops there", async () => {
  render(<App secondMs={30} />);
  set(3);
  await press("Start");
  expect(await screen.findByText("Time's up!")).toBeInTheDocument();
  expect(timer()).toHaveTextContent("00:00");
  await act(() => sleep(120));
  expect(timer()).toHaveTextContent("00:00");
});
test("Pause holds the time, Start continues from it", async () => {
  render(<App secondMs={40} />);
  set(50);
  await press("Start");
  await waitFor(() => expect(shown()).toBeLessThan(48));
  await press("Pause");
  const held = shown();
  await act(() => sleep(150));
  expect(shown()).toBe(held);
  await press("Start");
  await waitFor(() => expect(shown()).toBeLessThan(held));
  expect(shown()).toBeGreaterThan(held - 10);
});
test("Reset stops and restores the duration", async () => {
  render(<App secondMs={30} />);
  set(20);
  await press("Start");
  await waitFor(() => expect(shown()).toBeLessThan(19));
  await press("Reset");
  await act(() => sleep(100));
  expect(timer()).toHaveTextContent("00:20");
  expect(screen.getByRole("button", { name: "Start" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "an interval owned by an effect",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

const format = (total) => [Math.floor(total / 60), total % 60].map((n) => String(n).padStart(2, "0")).join(":");

export default function App({ secondMs = 1000 }) {
  const [duration, setDuration] = useState(60);
  const [left, setLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const ticking = running && left > 0;

  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => setLeft((n) => n - 1), secondMs);
    return () => clearInterval(id);
  }, [ticking, secondMs]);

  function reset(seconds) {
    setRunning(false);
    setDuration(seconds);
    setLeft(seconds);
  }

  return (
    <main className="mx-auto max-w-xs space-y-4 p-6 text-center">
      <label className="flex items-center justify-center gap-2">
        Seconds
        <input
          type="number"
          min="1"
          value={duration}
          onChange={(e) => reset(Math.max(0, Math.floor(Number(e.target.value))))}
          className="w-24 rounded border px-2 py-1"
        />
      </label>
      <p role="timer" className="text-6xl font-bold tabular-nums">
        {format(left)}
      </p>
      {left === 0 && <p>Time's up!</p>}
      <div className="flex justify-center gap-2">
        <button
          onClick={() => setRunning(!ticking)}
          disabled={left === 0}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {ticking ? "Pause" : "Start"}
        </button>
        <button onClick={() => reset(duration)} className="rounded-lg border px-4 py-2">
          Reset
        </button>
      </div>
    </main>
  );
}
`,
      },
      note: `An interval can run late, for example in a background tab. When accuracy matters, store the end time and calculate what is left from <code>Date.now()</code> on every tick.`,
    },
  ],
  traps: [
    {
      label: "keeps going below zero",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
export default function App({ secondMs = 1000 }) {
  const [duration, setDuration] = useState(60);
  const [left, setLeft] = useState(60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((n) => n - 1), secondMs);
    return () => clearInterval(id);
  }, [running]);
  const f = (n) => String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
  return (
    <>
      <label>Seconds<input type="number" value={duration} onChange={(e) => { setDuration(+e.target.value); setLeft(+e.target.value); }} /></label>
      <p role="timer">{f(left)}</p>
      {left === 0 && <p>Time's up!</p>}
      <button onClick={() => setRunning(!running)}>{running ? "Pause" : "Start"}</button>
      <button onClick={() => { setRunning(false); setLeft(duration); }}>Reset</button>
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> a cleaned-up interval, the functional update <code>setLeft((n) =&gt; n - 1)</code>, and finishing. Candidates reported running out of time on this one, so get the states right before the styling.`,
};
