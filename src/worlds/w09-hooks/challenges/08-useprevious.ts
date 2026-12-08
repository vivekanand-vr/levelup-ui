import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 8
export const challenge: Challenge = {
  id: "w9-08",
  title: "usePrevious",
  difficulty: 2,
  prompt: `<p>A price tracker wants to show how a number changed. Implement <code>usePrevious(value)</code> in <code>hooks.js</code>: it returns the value from the <b>previous render</b>, or <code>undefined</code> on the first render.</p>
<p>The app shows <b>Count: 0</b> and <b>Previous: none</b> at first, and an <b>Increment</b> button. After one click it shows <b>Count: 1</b> and <b>Previous: 0</b>.</p>`,
  hint: [
    "Keep the old value in a <code>useRef()</code>: refs survive renders without causing them.",
    "Return <code>ref.current</code>, and update <code>ref.current = value</code> in an effect, which runs <i>after</i> the render.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { usePrevious } from "./hooks";

export default function App() {
  const [count, setCount] = useState(0);
  const previous = usePrevious(count);
  return (
    <div className="space-y-2 p-6">
      <p className="text-2xl font-bold">Count: {count}</p>
      <p className="text-slate-500">Previous: {previous === undefined ? "none" : previous}</p>
      <button onClick={() => setCount((c) => c + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Increment
      </button>
    </div>
  );
}
`,
    "hooks.js": `import { useRef, useEffect } from "react";

// Return the value from the previous render (undefined on the first render).
export function usePrevious(value) {
  return value;
}
`,
  },
  tests: `
test("first render: no previous value", () => {
  render(<App />);
  expect(screen.getByText("Count: 0")).toBeInTheDocument();
  expect(screen.getByText("Previous: none")).toBeInTheDocument();
});
test("after one click, previous is 0", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Increment" }));
  expect(screen.getByText("Count: 1")).toBeInTheDocument();
  expect(screen.getByText("Previous: 0")).toBeInTheDocument();
});
test("after three clicks, previous is 2", async () => {
  render(<App />);
  for (let i = 0; i < 3; i++) await user.click(screen.getByRole("button", { name: "Increment" }));
  expect(screen.getByText("Count: 3")).toBeInTheDocument();
  expect(screen.getByText("Previous: 2")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "ref updated in an effect",
      files: {
        "hooks.js": `import { useRef, useEffect } from "react";

export function usePrevious(value) {
  const ref = useRef(undefined);
  useEffect(() => {
    ref.current = value; // runs after the render, ready for next time
  }, [value]);
  return ref.current;
}
`,
      },
      ts: {
        "hooks.ts": `import { useRef, useEffect } from "react";

export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}
`,
      },
      note: "The classic version. During render the ref still holds the old value; the effect updates it afterwards. React's docs discourage reading refs during render in general, which is why the second way exists.",
    },
    {
      label: "state that tracks changes",
      files: {
        "hooks.js": `import { useState } from "react";

export function usePrevious(value) {
  const [current, setCurrent] = useState(value);
  const [previous, setPrevious] = useState(undefined);

  if (value !== current) {
    // Allowed: updating this component's own state during render, guarded by a condition
    setPrevious(current);
    setCurrent(value);
  }
  return previous;
}
`,
      },
      note: 'This is the pattern React\'s docs recommend for "storing information from previous renders". It returns the previous <i>different</i> value, which is usually what you want.',
    },
  ],
};
