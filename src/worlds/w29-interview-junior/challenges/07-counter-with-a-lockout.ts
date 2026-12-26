import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-07",
  title: "Counter with a five-second lockout",
  difficulty: 1,
  companies: ["ServiceNow"],
  prompt: `<p>Build a counter with <b>Increase</b> and <b>Decrease</b> buttons and the number in an element with <code>role="status"</code>, starting at 0.</p>
<ul>
<li>After either button is used, <b>both</b> are disabled for five seconds, then enabled again.</li>
<li><code>App</code> takes the lock time as a prop <code>lockMs</code> (default 5000), so tests do not have to wait.</li>
<li>Removing the component during the lock must not leave a timer running.</li>
</ul>`,
  hint: [`A <code>locked</code> state is enough. An effect on <code>[locked]</code> starts the timeout and clears it on cleanup.`],
  files: {
    "App.jsx": `export default function App({ lockMs = 5000 }) {
  // TODO
  return <p role="status">0</p>;
}
`,
  },
  tests: `
const count = () => screen.getByRole("status");
const up = () => screen.getByRole("button", { name: "Increase" });
const down = () => screen.getByRole("button", { name: "Decrease" });
test("counts up, then locks both buttons", async () => {
  render(<App lockMs={5000} />);
  expect(count()).toHaveTextContent(/^0$/);
  await user.click(up());
  expect(count()).toHaveTextContent(/^1$/);
  expect(up()).toBeDisabled();
  expect(down()).toBeDisabled();
  await act(() => sleep(100));
  expect(up()).toBeDisabled();
});
test("unlocks after the lock time", async () => {
  render(<App lockMs={60} />);
  await user.click(down());
  expect(count()).toHaveTextContent(/^-1$/);
  await waitFor(() => expect(down()).toBeEnabled());
  await user.click(down());
  expect(count()).toHaveTextContent(/^-2$/);
  expect(down()).toBeDisabled();
});
test("clears its timer when it is removed", async () => {
  const started = new Set(), cleared = new Set();
  const { setTimeout: realSet, clearTimeout: realClear } = globalThis;
  globalThis.setTimeout = (f, ms, ...rest) => { const id = realSet(f, ms, ...rest); if (ms === 4321) started.add(id); return id; };
  globalThis.clearTimeout = (id) => { cleared.add(id); realClear(id); };
  try {
    const { unmount } = render(<App lockMs={4321} />);
    fireEvent.click(up());
    unmount();
  } finally {
    globalThis.setTimeout = realSet;
    globalThis.clearTimeout = realClear;
  }
  expect(started.size).toBeGreaterThan(0);
  expect([...started].every((id) => cleared.has(id))).toBe(true);
});`,
  solutions: [
    {
      label: "a locked state with an effect",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export default function App({ lockMs = 5000 }) {
  const [count, setCount] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!locked) return;
    const id = setTimeout(() => setLocked(false), lockMs);
    return () => clearTimeout(id);
  }, [locked, lockMs]);

  function change(step) {
    setCount((n) => n + step);
    setLocked(true);
  }

  return (
    <main className="flex items-center justify-center gap-4 p-8">
      <button disabled={locked} onClick={() => change(-1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">
        Decrease
      </button>
      <p role="status" className="w-16 text-center text-4xl font-bold tabular-nums">
        {count}
      </p>
      <button disabled={locked} onClick={() => change(1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">
        Increase
      </button>
    </main>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "the timer is never cleared",
      files: {
        "App.jsx": `import { useState } from "react";
export default function App({ lockMs = 5000 }) {
  const [count, setCount] = useState(0);
  const [locked, setLocked] = useState(false);
  const change = (step) => {
    setCount(count + step);
    setLocked(true);
    setTimeout(() => setLocked(false), lockMs);
  };
  return (
    <>
      <button disabled={locked} onClick={() => change(-1)}>Decrease</button>
      <p role="status">{count}</p>
      <button disabled={locked} onClick={() => change(1)}>Increase</button>
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the cleanup. It is a small question, so they have time to ask what happens when the component goes away.`,
};
