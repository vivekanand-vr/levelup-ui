import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-04",
  title: "Pick a payment method",
  difficulty: 1,
  prompt: `<p>Show three radio buttons labelled <b>Card</b>, <b>UPI</b> and <b>PayPal</b> (all with the same <code>name</code>). Card is chosen at first. A paragraph says <b>Paying with Card</b>, and updates when another method is picked.</p>`,
  hint: 'One state value; each radio gets <code>checked={method === "UPI"}</code> and an <code>onChange</code> that sets it.',
  files: {
    "App.jsx": `const METHODS = ["Card", "UPI", "PayPal"];

export default function App() {
  return (
    <fieldset className="p-6 space-y-2">
      <legend className="font-semibold">Payment</legend>
      {METHODS.map((m) => (
        <label key={m} className="flex items-center gap-2">
          <input type="radio" name="payment" value={m} />
          {m}
        </label>
      ))}
      <p>Paying with Card</p>
    </fieldset>
  );
}
`,
  },
  tests: `
test("Card is chosen at first", () => {
  render(<App />);
  expect(screen.getByLabelText("Card")).toBeChecked();
  expect(screen.getByText("Paying with Card")).toBeInTheDocument();
});
test("choosing UPI updates the text", async () => {
  render(<App />);
  await user.click(screen.getByLabelText("UPI"));
  expect(screen.getByLabelText("UPI")).toBeChecked();
  expect(screen.getByLabelText("Card")).not.toBeChecked();
  expect(screen.getByText("Paying with UPI")).toBeInTheDocument();
});
test("choosing PayPal updates the text", async () => {
  render(<App />);
  await user.click(screen.getByLabelText("PayPal"));
  expect(screen.getByText("Paying with PayPal")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

const METHODS = ["Card", "UPI", "PayPal"];

export default function App() {
  const [method, setMethod] = useState("Card");
  return (
    <fieldset className="p-6 space-y-2">
      <legend className="font-semibold">Payment</legend>
      {METHODS.map((m) => (
        <label key={m} className="flex items-center gap-2">
          <input
            type="radio"
            name="payment"
            value={m}
            checked={method === m}
            onChange={(e) => setMethod(e.target.value)}
          />
          {m}
        </label>
      ))}
      <p>Paying with {method}</p>
    </fieldset>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

const METHODS = ["Card", "UPI", "PayPal"] as const;
type Method = (typeof METHODS)[number];

export default function App() {
  const [method, setMethod] = useState<Method>("Card");
  return (
    <fieldset className="p-6 space-y-2">
      <legend className="font-semibold">Payment</legend>
      {METHODS.map((m) => (
        <label key={m} className="flex items-center gap-2">
          <input type="radio" name="payment" value={m} checked={method === m} onChange={() => setMethod(m)} />
          {m}
        </label>
      ))}
      <p>Paying with {method}</p>
    </fieldset>
  );
}
`,
      },
      note: 'Radios are controlled through <code>checked</code>, one comparison per radio. In TypeScript, <code>as const</code> plus <code>(typeof METHODS)[number]</code> turns the array into the type <code>"Card" | "UPI" | "PayPal"</code>.',
    },
    {
      label: "set from the loop variable",
      files: {
        "App.jsx": `import { useState } from "react";

const METHODS = ["Card", "UPI", "PayPal"];

export default function App() {
  const [method, setMethod] = useState("Card");
  return (
    <fieldset className="p-6 space-y-2">
      <legend className="font-semibold">Payment</legend>
      {METHODS.map((m) => (
        <label key={m} className="flex items-center gap-2">
          <input type="radio" name="payment" checked={method === m} onChange={() => setMethod(m)} />
          {m}
        </label>
      ))}
      <p>Paying with {method}</p>
    </fieldset>
  );
}
`,
      },
      note: "The handler can close over <code>m</code> instead of reading <code>e.target.value</code>.",
    },
  ],
};
