import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 1
export const challenge: Challenge = {
  id: "w9-01",
  title: "useToggle",
  difficulty: 1,
  prompt: `<p>The product page shows a <b>Show details</b> button that reveals the returns policy. <code>App.jsx</code> is finished; the logic lives in a custom hook that isn't written yet.</p>
<p>In <code>hooks.js</code>, implement and export <code>useToggle(initial = false)</code>. It returns a tuple <code>[value, toggle]</code>: <code>value</code> starts at <code>initial</code>, and calling <code>toggle()</code> flips it between <code>true</code> and <code>false</code>.</p>
<p>Each component that calls <code>useToggle</code> must get its own, independent value.</p>`,
  hint: [
    "Inside the hook, call <code>useState(initial)</code>.",
    "<code>toggle</code> can be <code>() =&gt; setValue((v) =&gt; !v)</code>. Return <code>[value, toggle]</code>.",
  ],
  files: {
    "App.jsx": `import { useToggle } from "./hooks";

export default function App() {
  const [open, toggle] = useToggle(false);
  return (
    <div className="space-y-3 p-6">
      <button
        onClick={toggle}
        className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      >
        {open ? "Hide details" : "Show details"}
      </button>
      {open && <p className="text-slate-600">Free returns within 30 days.</p>}
    </div>
  );
}
`,
    "hooks.js": `import { useState } from "react";

// Return [value, toggle]. toggle() flips value between true and false.
export function useToggle(initial = false) {
  return [initial, () => {}];
}
`,
  },
  tests: `
import { useToggle } from "./hooks";

function Probe({ initial }) {
  const [on, toggle] = useToggle(initial);
  return <button onClick={toggle}>{on ? "on" : "off"}</button>;
}

test("App: Show details reveals the returns policy", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Show details" }));
  expect(screen.getByText("Free returns within 30 days.")).toBeInTheDocument();
});
test("App: clicking again hides it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Show details" }));
  await user.click(screen.getByRole("button", { name: "Hide details" }));
  expect(screen.queryByText("Free returns within 30 days.")).toBeNull();
});
test("useToggle() starts off by default", () => {
  render(<Probe />);
  expect(screen.getByRole("button")).toHaveTextContent("off");
});
test("useToggle(true) starts on", () => {
  render(<Probe initial={true} />);
  expect(screen.getByRole("button")).toHaveTextContent("on");
});
test("each component gets its own state", async () => {
  render(<><Probe /><Probe /></>);
  const [a, b] = screen.getAllByRole("button");
  await user.click(a);
  expect(a).toHaveTextContent("on");
  expect(b).toHaveTextContent("off");
});`,
  solutions: [
    {
      label: "useState + useCallback",
      files: {
        "hooks.js": `import { useState, useCallback } from "react";

export function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  const toggle = useCallback(() => setValue((v) => !v), []);
  return [value, toggle];
}
`,
      },
      ts: {
        "hooks.ts": `import { useState, useCallback } from "react";

export function useToggle(initial: boolean = false) {
  const [value, setValue] = useState<boolean>(initial);
  const toggle = useCallback(() => setValue((v) => !v), []);
  return [value, toggle] as const; // a readonly tuple: [boolean, () => void]
}
`,
      },
      note: "<code>useCallback</code> keeps <code>toggle</code> the same function on every render, which matters if it's passed to a memoized child (World 10). The functional update <code>(v) =&gt; !v</code> always flips the latest value.",
    },
    {
      label: "useReducer",
      files: {
        "hooks.js": `import { useReducer } from "react";

export function useToggle(initial = false) {
  const [value, toggle] = useReducer((v) => !v, initial);
  return [value, toggle];
}
`,
      },
      note: "A reducer that ignores its action is a neat trick: <code>dispatch</code> is already stable, so no <code>useCallback</code> is needed.",
    },
  ],
  traps: [
    {
      files: {
        "hooks.js": `import { useState } from "react";

let shared = false; // one variable for every component: not real state
export function useToggle(initial = false) {
  const [, force] = useState(0);
  return [shared, () => { shared = !shared; force((n) => n + 1); }];
}
`,
      },
    },
  ],
};
