import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-08",
  title: "ref is just a prop",
  difficulty: 2,
  prompt: `<p>Finish the exported <code>TextField({ label, ref, ...props })</code> so that a <code>ref</code> passed to it reaches the real <code>&lt;input&gt;</code> (React 19: no <code>forwardRef</code> needed). The input must be labelled by <code>label</code>.</p>
<p>In <code>App</code>, render <code>&lt;TextField label="Search" ref={searchRef} /&gt;</code> and a button <b>Focus search</b> that focuses it.</p>`,
  hint: [
    "Put <code>ref={ref}</code> on the <code>&lt;input&gt;</code>.",
    "App: <code>const searchRef = useRef(null);</code> and <code>onClick={() =&gt; searchRef.current.focus()}</code>",
  ],
  files: {
    "App.jsx": `import { useRef } from "react";

export function TextField({ label, ...props }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      <input {...props} className="block w-full rounded-lg border px-3 py-2" />
    </label>
  );
}

export default function App() {
  return (
    <div className="max-w-xs space-y-3 p-6">
      <TextField label="Search" />
      <button className="rounded-lg border px-3 py-1.5">Focus search</button>
    </div>
  );
}
`,
  },
  tests: `
test("a ref passed to TextField points at the input", () => {
  const ref = React.createRef();
  render(<mod.TextField label="Email" ref={ref} />);
  expect(ref.current).toBeTruthy();
  expect(ref.current.tagName).toBe("INPUT");
  expect(ref.current).toBe(screen.getByLabelText("Email"));
});
test("other props reach the input", () => {
  render(<mod.TextField label="Email" placeholder="you@example.com" type="email" />);
  expect(screen.getByLabelText("Email")).toHaveAttribute("placeholder", "you@example.com");
  expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
});
test("Focus search focuses the Search field", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Focus search" }));
  expect(screen.getByLabelText("Search")).toHaveFocus();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useRef } from "react";

export function TextField({ label, ref, ...props }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      <input ref={ref} {...props} className="block w-full rounded-lg border px-3 py-2" />
    </label>
  );
}

export default function App() {
  const searchRef = useRef(null);
  return (
    <div className="max-w-xs space-y-3 p-6">
      <TextField label="Search" ref={searchRef} />
      <button onClick={() => searchRef.current.focus()} className="rounded-lg border px-3 py-1.5">Focus search</button>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useRef } from "react";

type TextFieldProps = { label: string; ref?: React.Ref<HTMLInputElement> } & React.InputHTMLAttributes<HTMLInputElement>;

export function TextField({ label, ref, ...props }: TextFieldProps) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      <input ref={ref} {...props} className="block w-full rounded-lg border px-3 py-2" />
    </label>
  );
}

export default function App() {
  const searchRef = useRef<HTMLInputElement>(null);
  return (
    <div className="max-w-xs space-y-3 p-6">
      <TextField label="Search" ref={searchRef} />
      <button onClick={() => searchRef.current?.focus()} className="rounded-lg border px-3 py-1.5">Focus search</button>
    </div>
  );
}
`,
      },
      note: "In React 19, <code>ref</code> arrives in props like anything else. TypeScript: <code>React.Ref&lt;HTMLInputElement&gt;</code> for the prop, <code>useRef&lt;HTMLInputElement&gt;(null)</code> for the ref.",
    },
    {
      label: "forwardRef (older code)",
      files: {
        "App.jsx": `import { forwardRef, useRef } from "react";

export const TextField = forwardRef(function TextField({ label, ...props }, ref) {
  return (
    <label className="block">
      {label}
      <input ref={ref} {...props} />
    </label>
  );
});

export default function App() {
  const searchRef = useRef(null);
  return (
    <div className="p-6">
      <TextField label="Search" ref={searchRef} />
      <button onClick={() => searchRef.current.focus()}>Focus search</button>
    </div>
  );
}
`,
      },
      note: "<code>forwardRef</code> still works, and you'll see it in many libraries, but it's no longer needed in new code.",
    },
  ],
};
