import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w7-03",
  title: "Select the coupon",
  difficulty: 2,
  prompt: `<p>The order confirmation shows a read-only input labelled <b>Your coupon</b> with the value <code>WELCOME10</code>. Clicking the button <b>Select code</b> should:</p>
<ul><li>focus the input and select all of its text (so the customer can press Ctrl+C), and</li>
<li>show the text <b>Press Ctrl+C to copy</b> below it (it isn't shown before the click).</li></ul>`,
  hint: [
    "Call <code>focus()</code> and then <code>select()</code> on the input's ref.",
    "The hint text is shown on screen, so it belongs in <b>state</b>, not in a ref.",
  ],
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="space-y-2 p-6">
      <div className="flex gap-2">
        <input
          readOnly
          aria-label="Your coupon"
          value="WELCOME10"
          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
        />
        <button className="rounded-lg border border-slate-300 px-3 py-2">Select code</button>
      </div>
    </div>
  );
}
`,
  },
  tests: `
test("the copy hint is hidden at first", () => {
  render(<App />);
  expect(screen.queryByText("Press Ctrl+C to copy")).toBeNull();
});
test("Select code focuses the input", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Select code" }));
  expect(screen.getByLabelText("Your coupon")).toHaveFocus();
});
test("Select code selects the whole code", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Select code" }));
  const input = screen.getByLabelText("Your coupon");
  expect(input.selectionStart).toBe(0);
  expect(input.selectionEnd).toBe("WELCOME10".length);
});
test("the copy hint appears after the click", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Select code" }));
  expect(screen.getByText("Press Ctrl+C to copy")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useRef, useState } from "react";

export default function App() {
  const codeRef = useRef(null);
  const [selected, setSelected] = useState(false);

  function selectCode() {
    codeRef.current.focus();
    codeRef.current.select();
    setSelected(true);
  }

  return (
    <div className="space-y-2 p-6">
      <div className="flex gap-2">
        <input
          ref={codeRef}
          readOnly
          aria-label="Your coupon"
          value="WELCOME10"
          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
        />
        <button onClick={selectCode} className="rounded-lg border border-slate-300 px-3 py-2">
          Select code
        </button>
      </div>
      {selected && <p className="text-sm text-slate-500">Press Ctrl+C to copy</p>}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useRef, useState } from "react";

export default function App() {
  const codeRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState(false);

  function selectCode() {
    codeRef.current?.focus();
    codeRef.current?.select();
    setSelected(true);
  }

  return (
    <div className="space-y-2 p-6">
      <div className="flex gap-2">
        <input
          ref={codeRef}
          readOnly
          aria-label="Your coupon"
          value="WELCOME10"
          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
        />
        <button onClick={selectCode} className="rounded-lg border border-slate-300 px-3 py-2">
          Select code
        </button>
      </div>
      {selected && <p className="text-sm text-slate-500">Press Ctrl+C to copy</p>}
    </div>
  );
}
`,
      },
      note: "Two kinds of memory side by side: the ref reaches the DOM node, and state holds what's displayed.",
    },
    {
      label: "setSelectionRange",
      files: {
        "App.jsx": `import { useRef, useState } from "react";

export default function App() {
  const codeRef = useRef(null);
  const [selected, setSelected] = useState(false);

  return (
    <div className="space-y-2 p-6">
      <div className="flex gap-2">
        <input
          ref={codeRef}
          readOnly
          aria-label="Your coupon"
          value="WELCOME10"
          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
        />
        <button
          onClick={() => {
            const input = codeRef.current;
            input.focus();
            input.setSelectionRange(0, input.value.length);
            setSelected(true);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          Select code
        </button>
      </div>
      {selected ? <p className="text-sm text-slate-500">Press Ctrl+C to copy</p> : null}
    </div>
  );
}
`,
      },
      note: '<code>setSelectionRange(start, end)</code> can select just part of the text. <code>select()</code> is the shortcut for "everything".',
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useRef } from "react";

export default function App() {
  const codeRef = useRef(null);
  const shown = useRef(false);
  return (
    <div className="space-y-2 p-6">
      <input ref={codeRef} readOnly aria-label="Your coupon" value="WELCOME10" />
      <button onClick={() => { codeRef.current.focus(); codeRef.current.select(); shown.current = true; }}>Select code</button>
      {shown.current && <p>Press Ctrl+C to copy</p>}
    </div>
  );
}
`,
      },
    },
  ],
};
