import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-03",
  title: "Shipping options",
  difficulty: 2,
  prompt: `<p>Build the shipping picker:</p>
<ul>
<li>a <code>&lt;select&gt;</code> labelled <b>Shipping</b> with two options: <b>Standard</b> (value <code>standard</code>, costs $4.99) and <b>Express</b> (value <code>express</code>, costs $14.99). Standard is selected at first.</li>
<li>a checkbox labelled <b>Gift wrap</b> that adds $2.00, unchecked at first.</li>
<li>a paragraph <b>Shipping cost: $4.99</b> that always shows the current total.</li>
</ul>`,
  hint: [
    "Two pieces of state: the option (string) and gift wrap (boolean).",
    "For the checkbox use <code>checked</code> and <code>e.target.checked</code>, not <code>value</code>.",
  ],
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Shipping
        <select className="ml-2 rounded border px-2 py-1">
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" />
        Gift wrap
      </label>
      <p>Shipping cost: $4.99</p>
    </div>
  );
}
`,
  },
  tests: `
test("standard shipping is the default", () => {
  render(<App />);
  expect(screen.getByLabelText("Shipping")).toHaveValue("standard");
  expect(screen.getByLabelText("Gift wrap")).not.toBeChecked();
  expect(screen.getByText("Shipping cost: $4.99")).toBeInTheDocument();
});
test("express costs $14.99", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Shipping"), "express");
  expect(screen.getByText("Shipping cost: $14.99")).toBeInTheDocument();
});
test("gift wrap adds $2.00", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Shipping"), "express");
  await user.click(screen.getByLabelText("Gift wrap"));
  expect(screen.getByLabelText("Gift wrap")).toBeChecked();
  expect(screen.getByText("Shipping cost: $16.99")).toBeInTheDocument();
  await user.click(screen.getByLabelText("Gift wrap"));
  expect(screen.getByText("Shipping cost: $14.99")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

const RATES = { standard: 4.99, express: 14.99 };

export default function App() {
  const [option, setOption] = useState("standard");
  const [gift, setGift] = useState(false);
  const cost = RATES[option] + (gift ? 2 : 0);
  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Shipping
        <select value={option} onChange={(e) => setOption(e.target.value)} className="ml-2 rounded border px-2 py-1">
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
        Gift wrap
      </label>
      <p>Shipping cost: \${cost.toFixed(2)}</p>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type Option = "standard" | "express";
const RATES: Record<Option, number> = { standard: 4.99, express: 14.99 };

export default function App() {
  const [option, setOption] = useState<Option>("standard");
  const [gift, setGift] = useState<boolean>(false);
  const cost = RATES[option] + (gift ? 2 : 0);
  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Shipping
        <select
          value={option}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setOption(e.target.value as Option)}
          className="ml-2 rounded border px-2 py-1"
        >
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
        Gift wrap
      </label>
      <p>Shipping cost: \${cost.toFixed(2)}</p>
    </div>
  );
}
`,
      },
      note: 'A lookup object (<code>RATES</code>) keeps prices out of the JSX. In TypeScript a union type <code>"standard" | "express"</code> limits the state to valid options; <code>as Option</code> tells TypeScript the select\'s string is one of them.',
    },
    {
      label: "options from data",
      files: {
        "App.jsx": `import { useState } from "react";

const OPTIONS = [
  { value: "standard", label: "Standard", price: 4.99 },
  { value: "express", label: "Express", price: 14.99 },
];

export default function App() {
  const [option, setOption] = useState("standard");
  const [gift, setGift] = useState(false);
  const base = OPTIONS.find((o) => o.value === option).price;
  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Shipping
        <select value={option} onChange={(e) => setOption(e.target.value)} className="ml-2 rounded border px-2 py-1">
          {OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={gift} onChange={() => setGift(!gift)} />
        Gift wrap
      </label>
      <p>Shipping cost: \${(base + (gift ? 2 : 0)).toFixed(2)}</p>
    </div>
  );
}
`,
      },
      note: "Generating the options from an array means adding a third shipping method is a one-line change.",
    },
  ],
};
