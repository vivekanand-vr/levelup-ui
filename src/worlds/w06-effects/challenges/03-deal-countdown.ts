import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-03",
  title: "Deal countdown",
  difficulty: 2,
  prompt: `<p>Finish the exported <code>Countdown</code> component. It takes <code>seconds</code> (default 10) and <code>interval</code> (milliseconds per tick, default 1000).</p>
<ul>
<li>It shows <b>Deal ends in 10s</b>, counting down by one every <code>interval</code> ms.</li>
<li>At zero it shows <b>Deal ended</b> and stops.</li>
<li>Use <code>setInterval</code>, and <b>clear it</b> when the countdown ends or the component is removed.</li>
</ul>`,
  hint: [
    "Keep the remaining seconds in state, starting at <code>seconds</code>.",
    "In the effect: <code>const id = setInterval(() =&gt; setLeft((l) =&gt; l - 1), interval); return () =&gt; clearInterval(id);</code>",
    "Stop at zero: make <code>left === 0</code> a dependency and return early when it's true.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export function Countdown({ seconds = 10, interval = 1000 }) {
  const [left, setLeft] = useState(seconds);
  return <p className="font-mono">Deal ends in {left}s</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <Countdown seconds={10} />
    </div>
  );
}
`,
  },
  tests: `
test("starts at the given number of seconds", () => {
  render(<mod.Countdown seconds={3} interval={1000} />);
  expect(screen.getByText("Deal ends in 3s")).toBeInTheDocument();
});
test("counts down and shows Deal ended", async () => {
  render(<mod.Countdown seconds={3} interval={20} />);
  expect(await screen.findByText("Deal ended", {}, { timeout: 2000 })).toBeInTheDocument();
});
test("stops at zero", async () => {
  render(<mod.Countdown seconds={2} interval={20} />);
  await screen.findByText("Deal ended", {}, { timeout: 2000 });
  await sleep(120);
  expect(screen.getByText("Deal ended")).toBeInTheDocument();
  expect(screen.queryByText(/-\\d/)).toBeNull();
});
test("clears the interval when removed", () => {
  const active = new Set();
  const targets = [globalThis, window].filter((t, i, a) => a.indexOf(t) === i);
  const saved = targets.map((t) => [t.setInterval, t.clearInterval]);
  targets.forEach((t, i) => {
    const [si, ci] = saved[i];
    t.setInterval = (f, ms, ...rest) => { const id = si.call(t, f, ms, ...rest); active.add(id); return id; };
    t.clearInterval = (id) => { active.delete(id); return ci.call(t, id); };
  });
  try {
    const { unmount } = render(<mod.Countdown seconds={5} interval={1000} />);
    unmount();
    expect(active.size).toBe(0);
  } finally {
    targets.forEach((t, i) => { t.setInterval = saved[i][0]; t.clearInterval = saved[i][1]; });
  }
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export function Countdown({ seconds = 10, interval = 1000 }) {
  const [left, setLeft] = useState(seconds);
  const done = left <= 0;

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setLeft((l) => l - 1), interval);
    return () => clearInterval(id);
  }, [done, interval]);

  if (done) return <p className="font-mono text-slate-500">Deal ended</p>;
  return <p className="font-mono text-red-600">Deal ends in {left}s</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <Countdown seconds={10} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";

type Props = { seconds?: number; interval?: number };

export function Countdown({ seconds = 10, interval = 1000 }: Props) {
  const [left, setLeft] = useState<number>(seconds);
  const done = left <= 0;

  useEffect(() => {
    if (done) return;
    const id: ReturnType<typeof setInterval> = setInterval(() => setLeft((l) => l - 1), interval);
    return () => clearInterval(id);
  }, [done, interval]);

  if (done) return <p className="font-mono text-slate-500">Deal ended</p>;
  return <p className="font-mono text-red-600">Deal ends in {left}s</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <Countdown seconds={10} />
    </div>
  );
}
`,
      },
      note: "The interval only depends on <code>done</code>, not on <code>left</code>, so it isn't recreated every second; the updater <code>(l) =&gt; l - 1</code> reads the latest value. When <code>done</code> flips to true, the cleanup clears the interval. <code>ReturnType&lt;typeof setInterval&gt;</code> is the portable timer-id type.",
    },
    {
      label: "one timeout per tick",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export function Countdown({ seconds = 10, interval = 1000 }) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft(left - 1), interval);
    return () => clearTimeout(id);
  }, [left, interval]);

  return <p className="font-mono">{left > 0 ? "Deal ends in " + left + "s" : "Deal ended"}</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <Countdown seconds={10} />
    </div>
  );
}
`,
      },
      note: "Here the effect depends on <code>left</code>, so each tick schedules the next one with a fresh <code>setTimeout</code>. Simpler to reason about, at the cost of one timer per second.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export function Countdown({ seconds = 10, interval = 1000 }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), interval);
  }, [interval]);
  return <p>{left > 0 ? "Deal ends in " + left + "s" : "Deal ended"}</p>;
}

export default function App() {
  return <Countdown />;
}
`,
      },
    },
  ],
  explain:
    "The trap never clears its interval. It keeps firing after the deal ends and even after the component is gone, and in StrictMode you'd get two of them.",
};
