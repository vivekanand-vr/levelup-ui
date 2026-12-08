import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-03",
  title: "Controlled or uncontrolled? Both.",
  difficulty: 3,
  prompt: `<p>Finish the exported <code>QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 })</code>. It renders a button <b>Decrease</b>, the text <b>Quantity: N</b> and a button <b>Increase</b>.</p>
<ul>
<li><b>Uncontrolled</b> (no <code>value</code> prop): it keeps its own state, starting at <code>defaultValue</code>.</li>
<li><b>Controlled</b> (<code>value</code> passed): it shows <code>value</code> and never changes on its own.</li>
<li>In both modes, clicking calls <code>onChange(next)</code> if it was passed.</li>
<li>Stay within <code>min</code>..<code>max</code>: disable <b>Decrease</b> at <code>min</code> and <b>Increase</b> at <code>max</code>.</li>
</ul>
<p>Then make <code>App</code> control it: AirBuds cost <b>$99</b>; show <b>Total: $99.00</b> and update it as the quantity changes (for example <b>Total: $198.00</b>).</p>`,
  hint: [
    "<code>const isControlled = value !== undefined;</code>",
    "<code>const current = isControlled ? value : inner;</code> and only call <code>setInner</code> when uncontrolled.",
    "App: <code>const [qty, setQty] = useState(1)</code>, then <code>&lt;QuantityPicker value={qty} onChange={setQty} /&gt;</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }) {
  const [qty, setQty] = useState(defaultValue);
  return (
    <div className="inline-flex items-center gap-3">
      <button onClick={() => setQty(qty - 1)}>Decrease</button>
      <span>Quantity: {qty}</span>
      <button onClick={() => setQty(qty + 1)}>Increase</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <QuantityPicker />
      <p>Total: $99.00</p>
    </div>
  );
}
`,
  },
  tests: `
test("uncontrolled: starts at 1 and counts up", async () => {
  render(<mod.QuantityPicker />);
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Increase" }));
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByText("Quantity: 3")).toBeInTheDocument();
});
test("uncontrolled: starts at defaultValue", () => {
  render(<mod.QuantityPicker defaultValue={4} />);
  expect(screen.getByText("Quantity: 4")).toBeInTheDocument();
});
test("controlled: shows value, calls onChange, doesn't change by itself", async () => {
  const onChange = fn();
  render(<mod.QuantityPicker value={5} onChange={onChange} />);
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(onChange).toHaveBeenCalledWith(6);
  expect(screen.getByText("Quantity: 5")).toBeInTheDocument();
});
test("controlled: follows the parent's state", async () => {
  function Parent() {
    const [q, setQ] = React.useState(2);
    return <><mod.QuantityPicker value={q} onChange={setQ} /><p>parent {q}</p></>;
  }
  render(<Parent />);
  await user.click(screen.getByRole("button", { name: "Decrease" }));
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
  expect(screen.getByText("parent 1")).toBeInTheDocument();
});
test("uncontrolled: also calls onChange", async () => {
  const onChange = fn();
  render(<mod.QuantityPicker onChange={onChange} />);
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(onChange).toHaveBeenCalledWith(2);
});
test("disables the buttons at the limits", () => {
  render(<><mod.QuantityPicker defaultValue={1} /><mod.QuantityPicker defaultValue={10} max={10} /></>);
  const dec = screen.getAllByRole("button", { name: "Decrease" });
  const inc = screen.getAllByRole("button", { name: "Increase" });
  expect(dec[0]).toBeDisabled();
  expect(inc[0]).toBeEnabled();
  expect(inc[1]).toBeDisabled();
});
test("App: the total follows the quantity", async () => {
  render(<App />);
  expect(screen.getByText("Total: $99.00")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByText("Total: $198.00")).toBeInTheDocument();
  expect(screen.getByText("Quantity: 2")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;

  function set(next) {
    if (next < min || next > max) return;
    if (!isControlled) setInner(next);
    onChange?.(next);
  }

  return (
    <div className="inline-flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-1.5">
      <button disabled={current <= min} onClick={() => set(current - 1)} className="disabled:opacity-40">Decrease</button>
      <span className="font-medium">Quantity: {current}</span>
      <button disabled={current >= max} onClick={() => set(current + 1)} className="disabled:opacity-40">Increase</button>
    </div>
  );
}

export default function App() {
  const [qty, setQty] = useState(1);
  return (
    <div className="space-y-2 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <QuantityPicker value={qty} onChange={setQty} />
      <p>Total: \${(99 * qty).toFixed(2)}</p>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type QuantityPickerProps = {
  value?: number;
  defaultValue?: number;
  onChange?: (next: number) => void;
  min?: number;
  max?: number;
};

export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }: QuantityPickerProps) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;

  function set(next: number) {
    if (next < min || next > max) return;
    if (!isControlled) setInner(next);
    onChange?.(next);
  }

  return (
    <div className="inline-flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-1.5">
      <button disabled={current <= min} onClick={() => set(current - 1)} className="disabled:opacity-40">Decrease</button>
      <span className="font-medium">Quantity: {current}</span>
      <button disabled={current >= max} onClick={() => set(current + 1)} className="disabled:opacity-40">Increase</button>
    </div>
  );
}

export default function App() {
  const [qty, setQty] = useState(1);
  return (
    <div className="space-y-2 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <QuantityPicker value={qty} onChange={setQty} />
      <p>Total: \${(99 * qty).toFixed(2)}</p>
    </div>
  );
}
`,
      },
      note: "This is the same contract <code>&lt;input&gt;</code> follows with <code>value</code> / <code>defaultValue</code>. In TypeScript, <code>value?: number</code> makes the prop optional.",
    },
    {
      label: "a reusable useControllableState hook",
      files: {
        "App.jsx": `import { useState } from "react";

function useControllableState(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;
  const set = (next) => {
    if (!isControlled) setInner(next);
    onChange?.(next);
  };
  return [current, set];
}

export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }) {
  const [qty, setQty] = useControllableState(value, defaultValue, onChange);
  return (
    <div className="inline-flex items-center gap-3">
      <button disabled={qty <= min} onClick={() => setQty(qty - 1)}>Decrease</button>
      <span>Quantity: {qty}</span>
      <button disabled={qty >= max} onClick={() => setQty(qty + 1)}>Increase</button>
    </div>
  );
}

export default function App() {
  const [qty, setQty] = useState(1);
  return (
    <div className="p-6">
      <QuantityPicker value={qty} onChange={setQty} />
      <p>Total: \${(99 * qty).toFixed(2)}</p>
    </div>
  );
}
`,
      },
      note: "Component libraries (Radix, Chakra, React Aria) ship exactly this hook so every component supports both modes. The disabled buttons already enforce the limits, so the hook needs no range check.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
export function QuantityPicker({ value, defaultValue = 1, onChange, min = 1, max = 10 }) {
  const [qty, setQty] = useState(value ?? defaultValue);
  function set(n) { setQty(n); onChange?.(n); }
  return (
    <div>
      <button disabled={qty <= min} onClick={() => set(qty - 1)}>Decrease</button>
      <span>Quantity: {qty}</span>
      <button disabled={qty >= max} onClick={() => set(qty + 1)}>Increase</button>
    </div>
  );
}
export default function App() {
  const [qty, setQty] = useState(1);
  return <div><QuantityPicker value={qty} onChange={setQty} /><p>Total: \${(99 * qty).toFixed(2)}</p></div>;
}
`,
      },
    },
  ],
};
