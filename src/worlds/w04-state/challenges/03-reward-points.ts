import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-03",
  title: "Reward points",
  difficulty: 2,
  prompt: `<p>The <b>+1</b> button works, but <b>+3</b> only adds one point. It calls <code>setPoints(points + 1)</code> three times, and <code>points</code> is the same snapshot in all three calls.</p>
<p>Fix <b>+3</b> so it adds three points. The display reads <b>Points: 0</b>.</p>`,
  hint: "Use the updater form: <code>setPoints((p) =&gt; p + 1)</code>. Each call then receives the latest value.",
  files: {
    "App.jsx": `import { useState } from "react";

export default function App() {
  const [points, setPoints] = useState(0);

  function addOne() {
    setPoints(points + 1);
  }
  function addThree() {
    setPoints(points + 1);
    setPoints(points + 1);
    setPoints(points + 1);
  }

  return (
    <div className="space-y-3 p-6">
      <p className="text-xl font-semibold">Points: {points}</p>
      <div className="flex gap-2">
        <button onClick={addOne} className="rounded border px-3 py-1">+1</button>
        <button onClick={addThree} className="rounded bg-blue-600 px-3 py-1 text-white">+3</button>
      </div>
    </div>
  );
}
`,
  },
  tests: `
const btn = (name) => screen.getByRole("button", { name });
test("+3 adds three points", async () => {
  render(<App />);
  await user.click(btn("+3"));
  expect(screen.getByText("Points: 3")).toBeInTheDocument();
});
test("+1 and +3 work together", async () => {
  render(<App />);
  await user.click(btn("+1"));
  await user.click(btn("+3"));
  await user.click(btn("+3"));
  expect(screen.getByText("Points: 7")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "updater functions",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [points, setPoints] = useState(0);

  function addOne() {
    setPoints((p) => p + 1);
  }
  function addThree() {
    setPoints((p) => p + 1);
    setPoints((p) => p + 1);
    setPoints((p) => p + 1);
  }

  return (
    <div className="space-y-3 p-6">
      <p className="text-xl font-semibold">Points: {points}</p>
      <div className="flex gap-2">
        <button onClick={addOne} className="rounded border px-3 py-1">+1</button>
        <button onClick={addThree} className="rounded bg-blue-600 px-3 py-1 text-white">+3</button>
      </div>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

export default function App() {
  const [points, setPoints] = useState(0);
  const add = (n: number) => {
    for (let i = 0; i < n; i++) setPoints((p: number) => p + 1);
  };

  return (
    <div className="space-y-3 p-6">
      <p className="text-xl font-semibold">Points: {points}</p>
      <div className="flex gap-2">
        <button onClick={() => add(1)} className="rounded border px-3 py-1">+1</button>
        <button onClick={() => add(3)} className="rounded bg-blue-600 px-3 py-1 text-white">+3</button>
      </div>
    </div>
  );
}
`,
      },
      note: "React queues the three updaters and runs them one after another: 0 → 1 → 2 → 3. All of it happens in one re-render thanks to batching.",
    },
    {
      label: "one update",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [points, setPoints] = useState(0);
  return (
    <div className="space-y-3 p-6">
      <p>Points: {points}</p>
      <button onClick={() => setPoints(points + 1)}>+1</button>
      <button onClick={() => setPoints(points + 3)}>+3</button>
    </div>
  );
}
`,
      },
      note: "When you control the code, a single update with the final value is simplest. Updaters matter when several updates to the same state happen in one event.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
export default function App() {
  const [points, setPoints] = useState(0);
  return (
    <div>
      <p>Points: {points}</p>
      <button onClick={() => setPoints(points + 1)}>+1</button>
      <button onClick={() => { setPoints(points + 1); setPoints(points + 1); setPoints(points + 1); }}>+3</button>
    </div>
  );
}
`,
      },
    },
  ],
};
