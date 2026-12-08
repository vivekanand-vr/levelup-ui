import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w7-09",
  title: "BOSS: The checkout stopwatch",
  difficulty: 4,
  prompt: `<p>The warehouse team times how long packing an order takes. Build the stopwatch in <code>App.jsx</code>:</p>
<ul>
<li>A text input labelled <b>Order number</b> that has focus as soon as the page appears.</li>
<li>An element with <code>role="timer"</code> showing the elapsed seconds with one decimal and an <code>s</code>: <b>0.0s</b>, <b>1.3s</b>, … It updates at least every 100 ms while running.</li>
<li>Buttons <b>Start</b>, <b>Stop</b>, <b>Lap</b> and <b>Reset</b>.
  <ul>
  <li><b>Start</b> continues from the current time (after a Stop, it doesn't start over). Clicking Start while already running does nothing: there must never be two timers.</li>
  <li><b>Stop</b> freezes the time.</li>
  <li><b>Lap</b> adds the current time to an ordered list labelled <b>Laps</b> (<code>&lt;ol aria-label="Laps"&gt;</code>) as <b>Lap 1: 2.4s</b>, <b>Lap 2: 3.1s</b>, …</li>
  <li><b>Reset</b> stops the timer, goes back to <b>0.0s</b> and clears the laps.</li>
  </ul></li>
<li>No interval may keep running after Stop, after Reset, or after the stopwatch is removed from the page.</li>
</ul>`,
  hint: [
    "Store the interval id in a ref and guard Start with <code>if (intervalRef.current) return;</code>.",
    "Measure with <code>Date.now()</code> instead of counting ticks: remember when the current run started, plus the time banked from earlier runs.",
    "Clean up on unmount with <code>useEffect(() =&gt; () =&gt; clearInterval(intervalRef.current), [])</code>.",
  ],
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="max-w-sm space-y-4 p-6">
      <label className="block text-sm font-medium">
        Order number
        <input className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>

      <p role="timer" className="text-5xl font-bold tabular-nums">0.0s</p>

      <div className="flex gap-2">
        <button className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white">Start</button>
        <button className="rounded-lg border border-slate-300 px-3 py-1.5">Stop</button>
        <button className="rounded-lg border border-slate-300 px-3 py-1.5">Lap</button>
        <button className="rounded-lg border border-slate-300 px-3 py-1.5">Reset</button>
      </div>

      <ol aria-label="Laps" className="list-decimal pl-5 text-sm"></ol>
    </div>
  );
}
`,
  },
  tests: `
const timerText = () => screen.getByRole("timer").textContent.trim();
const seconds = () => parseFloat(timerText());
const click = (name) => user.click(screen.getByRole("button", { name }));
async function trackIntervals(run) {
  const active = new Set();
  const targets = [globalThis];
  if (typeof window !== "undefined" && window !== globalThis) targets.push(window);
  const saved = targets.map((t) => [t.setInterval, t.clearInterval]);
  targets.forEach((t, i) => {
    const [si, ci] = saved[i];
    t.setInterval = function (...a) { const id = si.apply(t, a); active.add(id); return id; };
    t.clearInterval = function (id) { active.delete(id); return ci.call(t, id); };
  });
  try { await run(active); }
  finally { targets.forEach((t, i) => { t.setInterval = saved[i][0]; t.clearInterval = saved[i][1]; }); }
}
test("the order number input is focused on load", () => {
  render(<App />);
  expect(screen.getByLabelText("Order number")).toHaveFocus();
});
test("starts at 0.0s with no laps", () => {
  render(<App />);
  expect(timerText()).toBe("0.0s");
  expect(within(screen.getByRole("list", { name: "Laps" })).queryAllByRole("listitem")).toHaveLength(0);
});
test("Start makes the time go up", async () => {
  render(<App />);
  await click("Start");
  await waitFor(() => expect(seconds()).toBeGreaterThan(0), { timeout: 2000 });
  expect(timerText()).toMatch(/^[0-9]+[.][0-9]s$/);
  await click("Stop");
});
test("Stop freezes the time", async () => {
  render(<App />);
  await click("Start");
  await sleep(250);
  await click("Stop");
  const frozen = timerText();
  await sleep(300);
  expect(timerText()).toBe(frozen);
});
test("Start after Stop continues instead of starting over", async () => {
  render(<App />);
  await click("Start");
  await sleep(300);
  await click("Stop");
  const first = seconds();
  await click("Start");
  await sleep(300);
  await click("Stop");
  expect(seconds()).toBeGreaterThanOrEqual(first + 0.2);
});
test("clicking Start twice never leaves a second timer running", async () => {
  await trackIntervals(async (active) => {
    render(<App />);
    await click("Start");
    await click("Start");
    await sleep(150);
    await click("Stop");
    expect(active.size).toBe(0);
    const frozen = timerText();
    await sleep(250);
    expect(timerText()).toBe(frozen);
  });
});
test("Lap records the current time in order", async () => {
  render(<App />);
  await click("Start");
  await sleep(250);
  await click("Lap");
  await sleep(200);
  await click("Lap");
  await click("Stop");
  const items = within(screen.getByRole("list", { name: "Laps" })).getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(items[0].textContent.trim()).toMatch(/^Lap 1: [0-9]+[.][0-9]s$/);
  expect(items[1].textContent.trim()).toMatch(/^Lap 2: [0-9]+[.][0-9]s$/);
  const t1 = parseFloat(items[0].textContent.split(":")[1]);
  const t2 = parseFloat(items[1].textContent.split(":")[1]);
  expect(t2).toBeGreaterThan(t1);
});
test("Reset stops, zeroes and clears the laps", async () => {
  await trackIntervals(async (active) => {
    render(<App />);
    await click("Start");
    await sleep(200);
    await click("Lap");
    await click("Reset");
    expect(timerText()).toBe("0.0s");
    expect(within(screen.getByRole("list", { name: "Laps" })).queryAllByRole("listitem")).toHaveLength(0);
    expect(active.size).toBe(0);
    await sleep(250);
    expect(timerText()).toBe("0.0s");
  });
});
test("removing the stopwatch stops its interval", async () => {
  await trackIntervals(async (active) => {
    const { unmount } = render(<App />);
    await click("Start");
    await sleep(100);
    unmount();
    expect(active.size).toBe(0);
  });
});`,
  solutions: [
    {
      label: "refs for the timer, state for the screen",
      files: {
        "App.jsx": `import { useEffect, useRef, useState } from "react";

export default function App() {
  const [elapsed, setElapsed] = useState(0); // ms shown on screen
  const [laps, setLaps] = useState([]);
  const intervalRef = useRef(null);  // id of the running interval
  const startedAtRef = useRef(0);    // Date.now() when the current run began
  const bankedRef = useRef(0);       // ms from earlier runs
  const orderRef = useRef(null);

  useEffect(() => {
    orderRef.current.focus();
    return () => clearInterval(intervalRef.current);
  }, []);

  function start() {
    if (intervalRef.current) return; // already running
    startedAtRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(bankedRef.current + Date.now() - startedAtRef.current);
    }, 50);
  }

  function stop() {
    if (!intervalRef.current) return;
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    bankedRef.current += Date.now() - startedAtRef.current;
    setElapsed(bankedRef.current);
  }

  function lap() {
    const now = intervalRef.current ? bankedRef.current + Date.now() - startedAtRef.current : bankedRef.current;
    setLaps((l) => [...l, now]);
  }

  function reset() {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    bankedRef.current = 0;
    setElapsed(0);
    setLaps([]);
  }

  const format = (ms) => (ms / 1000).toFixed(1) + "s";

  return (
    <div className="max-w-sm space-y-4 p-6">
      <label className="block text-sm font-medium">
        Order number
        <input ref={orderRef} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>

      <p role="timer" className="text-5xl font-bold tabular-nums">{format(elapsed)}</p>

      <div className="flex gap-2">
        <button onClick={start} className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white">Start</button>
        <button onClick={stop} className="rounded-lg border border-slate-300 px-3 py-1.5">Stop</button>
        <button onClick={lap} className="rounded-lg border border-slate-300 px-3 py-1.5">Lap</button>
        <button onClick={reset} className="rounded-lg border border-slate-300 px-3 py-1.5">Reset</button>
      </div>

      <ol aria-label="Laps" className="list-decimal pl-5 text-sm">
        {laps.map((ms, i) => (
          <li key={i}>Lap {i + 1}: {format(ms)}</li>
        ))}
      </ol>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useRef, useState } from "react";

export default function App() {
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef(0);
  const bankedRef = useRef(0);
  const orderRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    orderRef.current?.focus();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function start() {
    if (intervalRef.current) return;
    startedAtRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(bankedRef.current + Date.now() - startedAtRef.current);
    }, 50);
  }

  function stop() {
    if (!intervalRef.current) return;
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    bankedRef.current += Date.now() - startedAtRef.current;
    setElapsed(bankedRef.current);
  }

  function lap() {
    const now = intervalRef.current ? bankedRef.current + Date.now() - startedAtRef.current : bankedRef.current;
    setLaps((l) => [...l, now]);
  }

  function reset() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    bankedRef.current = 0;
    setElapsed(0);
    setLaps([]);
  }

  const format = (ms: number) => (ms / 1000).toFixed(1) + "s";

  return (
    <div className="max-w-sm space-y-4 p-6">
      <label className="block text-sm font-medium">
        Order number
        <input ref={orderRef} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>

      <p role="timer" className="text-5xl font-bold tabular-nums">{format(elapsed)}</p>

      <div className="flex gap-2">
        <button onClick={start} className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white">Start</button>
        <button onClick={stop} className="rounded-lg border border-slate-300 px-3 py-1.5">Stop</button>
        <button onClick={lap} className="rounded-lg border border-slate-300 px-3 py-1.5">Lap</button>
        <button onClick={reset} className="rounded-lg border border-slate-300 px-3 py-1.5">Reset</button>
      </div>

      <ol aria-label="Laps" className="list-decimal pl-5 text-sm">
        {laps.map((ms, i) => (
          <li key={i}>Lap {i + 1}: {format(ms)}</li>
        ))}
      </ol>
    </div>
  );
}
`,
      },
      note: "Counting ticks (<code>elapsed + 100</code> every 100 ms) drifts, because timers are never exactly on time and browsers slow them down in background tabs. Comparing timestamps is always accurate.",
    },
    {
      label: "state for the run, a ref only for the interval",
      files: {
        "App.jsx": `import { useEffect, useRef, useState } from "react";

export default function App() {
  const [startedAt, setStartedAt] = useState(null); // null = stopped
  const [banked, setBanked] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [laps, setLaps] = useState([]);
  const intervalRef = useRef(null);

  const elapsed = banked + (startedAt === null ? 0 : now - startedAt);
  const format = (ms) => (Math.max(0, ms) / 1000).toFixed(1) + "s";

  function clearTimer() {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }
  useEffect(() => clearTimer, []);

  function start() {
    if (intervalRef.current) return;
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    intervalRef.current = setInterval(() => setNow(Date.now()), 50);
  }
  function stop() {
    if (!intervalRef.current) return;
    clearTimer();
    setBanked(banked + Date.now() - startedAt);
    setStartedAt(null);
  }
  function lap() {
    const t = banked + (startedAt === null ? 0 : Date.now() - startedAt);
    setLaps([...laps, t]);
  }
  function reset() {
    clearTimer();
    setStartedAt(null);
    setBanked(0);
    setLaps([]);
  }

  return (
    <div className="max-w-sm space-y-4 p-6">
      <label className="block text-sm font-medium">
        Order number
        <input autoFocus className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>

      <p role="timer" className="text-5xl font-bold tabular-nums">{format(elapsed)}</p>

      <div className="flex gap-2">
        <button onClick={start} className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white">Start</button>
        <button onClick={stop} className="rounded-lg border border-slate-300 px-3 py-1.5">Stop</button>
        <button onClick={lap} className="rounded-lg border border-slate-300 px-3 py-1.5">Lap</button>
        <button onClick={reset} className="rounded-lg border border-slate-300 px-3 py-1.5">Reset</button>
      </div>

      <ol aria-label="Laps" className="list-decimal pl-5 text-sm">
        {laps.map((ms, i) => (
          <li key={i}>Lap {i + 1}: {format(ms)}</li>
        ))}
      </ol>
    </div>
  );
}
`,
      },
      note: "Here the start time and banked time are state and the display is <i>derived</i> from them on every render. Only the interval id, which is never displayed, lives in a ref. Both designs are fine; this one keeps more of the logic declarative.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState([]);
  let intervalId = null;
  const format = (ms) => (ms / 1000).toFixed(1) + "s";
  return (
    <div>
      <label>Order number<input autoFocus /></label>
      <p role="timer">{format(elapsed)}</p>
      <button onClick={() => { intervalId = setInterval(() => setElapsed((e) => e + 100), 100); }}>Start</button>
      <button onClick={() => clearInterval(intervalId)}>Stop</button>
      <button onClick={() => setLaps([...laps, elapsed])}>Lap</button>
      <button onClick={() => { clearInterval(intervalId); setElapsed(0); setLaps([]); }}>Reset</button>
      <ol aria-label="Laps">{laps.map((ms, i) => <li key={i}>Lap {i + 1}: {format(ms)}</li>)}</ol>
    </div>
  );
}
`,
      },
    },
  ],
  explain:
    "The trap stores the interval id in <code>let intervalId</code>. The first tick re-renders the component, the new render's <code>intervalId</code> is <code>null</code>, and Stop clears nothing: the stopwatch can never be stopped.",
};
