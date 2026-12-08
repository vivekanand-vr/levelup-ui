import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 3
export const challenge: Challenge = {
  id: "w9-03",
  title: "useCounter with limits",
  difficulty: 2,
  prompt: `<p>The quantity picker uses a <code>useCounter</code> hook. Finish it in <code>hooks.js</code>:</p>
<ul>
<li>Signature: <code>useCounter(initial = 0, { min = -Infinity, max = Infinity } = {})</code>.</li>
<li>It returns an <b>object</b> <code>{ count, increment, decrement, reset }</code>.</li>
<li><code>count</code> must never go below <code>min</code> or above <code>max</code>. <code>reset()</code> goes back to <code>initial</code>.</li>
<li>Calling <code>increment()</code> twice in the same click must add 2 (use the latest value, not a stale one).</li>
</ul>
<p>The app (already written) shows <b>Quantity: 1</b> with <b>Decrease</b>, <b>Increase</b> and <b>Reset</b> buttons, limited to 1–5.</p>`,
  hint: ["Use functional updates: <code>setCount((c) =&gt; …)</code>.", "Clamp with <code>Math.min(max, Math.max(min, next))</code>."],
  files: {
    "App.jsx": `import { useCounter } from "./hooks";

export default function App() {
  const { count, increment, decrement, reset } = useCounter(1, { min: 1, max: 5 });
  return (
    <div className="flex items-center gap-3 p-6">
      <button onClick={decrement} className="rounded-md border border-slate-300 px-3 py-1">Decrease</button>
      <p className="w-28 text-center font-medium">Quantity: {count}</p>
      <button onClick={increment} className="rounded-md border border-slate-300 px-3 py-1">Increase</button>
      <button onClick={reset} className="text-sm text-slate-500 underline">Reset</button>
    </div>
  );
}
`,
    "hooks.js": `import { useState } from "react";

// Return { count, increment, decrement, reset }, keeping count between min and max.
export function useCounter(initial = 0, { min = -Infinity, max = Infinity } = {}) {
  const [count, setCount] = useState(initial);
  return {
    count,
    increment: () => setCount(count + 1),
    decrement: () => setCount(count - 1),
    reset: () => {},
  };
}
`,
  },
  tests: `
import { useCounter } from "./hooks";

function Probe() {
  const { count, increment, decrement } = useCounter();
  return (
    <div>
      <p data-testid="n">{count}</p>
      <button onClick={() => { increment(); increment(); }}>plus two</button>
      <button onClick={decrement}>minus</button>
    </div>
  );
}
function Limited() {
  const { count, increment } = useCounter(10, { min: 0, max: 12 });
  return <button onClick={increment}>{count}</button>;
}

test("App starts at Quantity: 1", () => {
  render(<App />);
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
});
test("never goes above max", async () => {
  render(<App />);
  for (let i = 0; i < 6; i++) await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByText("Quantity: 5")).toBeInTheDocument();
});
test("never goes below min", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Decrease" }));
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
});
test("reset goes back to the initial value", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Increase" }));
  await user.click(screen.getByRole("button", { name: "Increase" }));
  await user.click(screen.getByRole("button", { name: "Reset" }));
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
});
test("increment twice in one click adds 2", async () => {
  render(<Probe />);
  await user.click(screen.getByRole("button", { name: "plus two" }));
  expect(screen.getByTestId("n")).toHaveTextContent("2");
});
test("defaults: starts at 0 with no limits", async () => {
  render(<Probe />);
  await user.click(screen.getByRole("button", { name: "minus" }));
  expect(screen.getByTestId("n")).toHaveTextContent("-1");
});
test("custom limits work", async () => {
  render(<Limited />);
  for (let i = 0; i < 4; i++) await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button")).toHaveTextContent("12");
});`,
  solutions: [
    {
      label: "useState with functional updates",
      files: {
        "hooks.js": `import { useState, useCallback } from "react";

export function useCounter(initial = 0, { min = -Infinity, max = Infinity } = {}) {
  const [count, setCount] = useState(initial);
  const clamp = (n) => Math.min(max, Math.max(min, n));

  const increment = useCallback(() => setCount((c) => clamp(c + 1)), [min, max]);
  const decrement = useCallback(() => setCount((c) => clamp(c - 1)), [min, max]);
  const reset = useCallback(() => setCount(initial), [initial]);

  return { count, increment, decrement, reset };
}
`,
      },
      ts: {
        "hooks.ts": `import { useState, useCallback } from "react";

type CounterOptions = { min?: number; max?: number };

export function useCounter(initial: number = 0, { min = -Infinity, max = Infinity }: CounterOptions = {}) {
  const [count, setCount] = useState(initial);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const increment = useCallback(() => setCount((c) => clamp(c + 1)), [min, max]);
  const decrement = useCallback(() => setCount((c) => clamp(c - 1)), [min, max]);
  const reset = useCallback(() => setCount(initial), [initial]);

  return { count, increment, decrement, reset };
}
`,
      },
      note: "<code>setCount(count + 1)</code> twice in one click reads the same <code>count</code> both times, so it only adds 1. The function form <code>(c) =&gt; c + 1</code> always receives the latest value.",
    },
    {
      label: "useReducer",
      files: {
        "hooks.js": `import { useReducer } from "react";

export function useCounter(initial = 0, { min = -Infinity, max = Infinity } = {}) {
  const [count, dispatch] = useReducer((c, action) => {
    if (action === "inc") return Math.min(max, c + 1);
    if (action === "dec") return Math.max(min, c - 1);
    return initial; // "reset"
  }, initial);

  return {
    count,
    increment: () => dispatch("inc"),
    decrement: () => dispatch("dec"),
    reset: () => dispatch("reset"),
  };
}
`,
      },
      note: "A reducer always receives the current state, so it's naturally safe against stale values.",
    },
  ],
  traps: [
    {
      files: {
        "hooks.js": `import { useState } from "react";

export function useCounter(initial = 0, { min = -Infinity, max = Infinity } = {}) {
  const [count, setCount] = useState(initial);
  return {
    count,
    increment: () => setCount(Math.min(max, count + 1)),
    decrement: () => setCount(Math.max(min, count - 1)),
    reset: () => setCount(initial),
  };
}
`,
      },
    },
  ],
};
