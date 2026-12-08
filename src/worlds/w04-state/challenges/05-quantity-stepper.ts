import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-05",
  title: "Quantity stepper",
  difficulty: 2,
  prompt: `<p>Build <code>Stepper</code> with props <code>min</code> (default 1), <code>max</code> (default 10) and <code>initial</code> (default 1). It shows:</p>
<ul>
<li>a button with <code>aria-label="Decrease quantity"</code> (text <b>-</b>) and one with <code>aria-label="Increase quantity"</code> (text <b>+</b>);</li>
<li>the value in an <code>&lt;output aria-label="Quantity"&gt;</code>.</li>
</ul>
<p>The value never goes below <code>min</code> or above <code>max</code>, and each button is <b>disabled</b> when its limit is reached.</p>`,
  hint: [
    "<code>disabled={value &lt;= min}</code> on the decrease button.",
    "Clamp too: <code>setValue((v) =&gt; Math.min(max, v + 1))</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export function Stepper({ min = 1, max = 10, initial = 1 }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="inline-flex items-center gap-2">
      <button aria-label="Decrease quantity" onClick={() => setValue(value - 1)} className="h-8 w-8 rounded border">-</button>
      <output aria-label="Quantity" className="w-8 text-center">{value}</output>
      <button aria-label="Increase quantity" onClick={() => setValue(value + 1)} className="h-8 w-8 rounded border">+</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Stepper max={5} />
    </div>
  );
}
`,
  },
  tests: `
const { Stepper } = mod;
const dec = () => screen.getByRole("button", { name: "Decrease quantity" });
const inc = () => screen.getByRole("button", { name: "Increase quantity" });
const out = () => screen.getByLabelText("Quantity");
test("starts at initial with decrease disabled at the minimum", () => {
  render(<Stepper />);
  expect(out()).toHaveTextContent("1");
  expect(dec()).toBeDisabled();
  expect(inc()).toBeEnabled();
});
test("cannot go above max; increase is disabled there", async () => {
  render(<Stepper max={3} />);
  await user.click(inc());
  await user.click(inc());
  expect(out()).toHaveTextContent("3");
  expect(inc()).toBeDisabled();
  await user.click(inc());
  expect(out()).toHaveTextContent("3");
});
test("respects custom min and initial", async () => {
  render(<Stepper min={2} max={4} initial={3} />);
  await user.click(dec());
  expect(out()).toHaveTextContent("2");
  expect(dec()).toBeDisabled();
  await user.click(inc());
  await user.click(inc());
  expect(out()).toHaveTextContent("4");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export function Stepper({ min = 1, max = 10, initial = 1 }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="inline-flex items-center gap-2">
      <button
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => setValue((v) => Math.max(min, v - 1))}
        className="h-8 w-8 rounded border disabled:opacity-40"
      >
        -
      </button>
      <output aria-label="Quantity" className="w-8 text-center">{value}</output>
      <button
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => setValue((v) => Math.min(max, v + 1))}
        className="h-8 w-8 rounded border disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Stepper max={5} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type StepperProps = { min?: number; max?: number; initial?: number };

export function Stepper({ min = 1, max = 10, initial = 1 }: StepperProps) {
  const [value, setValue] = useState(initial);
  const change = (delta: number) => setValue((v) => Math.min(max, Math.max(min, v + delta)));
  return (
    <div className="inline-flex items-center gap-2">
      <button aria-label="Decrease quantity" disabled={value <= min} onClick={() => change(-1)} className="h-8 w-8 rounded border disabled:opacity-40">-</button>
      <output aria-label="Quantity" className="w-8 text-center">{value}</output>
      <button aria-label="Increase quantity" disabled={value >= max} onClick={() => change(1)} className="h-8 w-8 rounded border disabled:opacity-40">+</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Stepper max={5} />
    </div>
  );
}
`,
      },
      note: "Disabling the button is the user-facing rule; clamping in the setter is a safety net. Tailwind's <code>disabled:</code> variant styles the disabled state.",
    },
  ],
};
