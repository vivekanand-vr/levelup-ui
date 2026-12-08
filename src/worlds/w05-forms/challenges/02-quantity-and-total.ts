import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-02",
  title: "Quantity and total",
  difficulty: 1,
  prompt: `<p>AirBuds Wireless cost <b>$99</b>. Add a number input labelled <b>Quantity</b> that starts at <b>1</b>, and a paragraph showing the total with two decimals:</p>
<ul><li>quantity 1: <b>Total: $99.00</b></li><li>quantity 3: <b>Total: $297.00</b></li><li>empty field: <b>Total: $0.00</b></li></ul>`,
  hint: [
    "<code>e.target.value</code> is a string even for number inputs. Keep it as a string in state.",
    "Convert when you calculate: <code>(Number(qty) || 0) * PRICE</code>, then <code>.toFixed(2)</code>.",
  ],
  files: {
    "App.jsx": `const PRICE = 99;

export default function App() {
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Quantity
        <input type="number" min="1" defaultValue={1} className="ml-2 w-20 rounded border px-2 py-1" />
      </label>
      <p>Total: $99.00</p>
    </div>
  );
}
`,
  },
  tests: `
test("starts at quantity 1 and $99.00", () => {
  render(<App />);
  expect(screen.getByLabelText("Quantity")).toHaveValue(1);
  expect(screen.getByText("Total: $99.00")).toBeInTheDocument();
});
test("updates the total for quantity 3", async () => {
  render(<App />);
  const input = screen.getByLabelText("Quantity");
  await user.clear(input);
  await user.type(input, "3");
  expect(screen.getByText("Total: $297.00")).toBeInTheDocument();
});
test("an empty field means $0.00", async () => {
  render(<App />);
  await user.clear(screen.getByLabelText("Quantity"));
  expect(screen.getByText("Total: $0.00")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

const PRICE = 99;

export default function App() {
  const [qty, setQty] = useState("1");
  const total = (Number(qty) || 0) * PRICE;
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Quantity
        <input
          type="number"
          min="1"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="ml-2 w-20 rounded border px-2 py-1"
        />
      </label>
      <p>Total: \${total.toFixed(2)}</p>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

const PRICE = 99;

export default function App() {
  const [qty, setQty] = useState<string>("1");
  const total: number = (Number(qty) || 0) * PRICE;
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Quantity
        <input
          type="number"
          min="1"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="ml-2 w-20 rounded border px-2 py-1"
        />
      </label>
      <p>Total: \${total.toFixed(2)}</p>
    </div>
  );
}
`,
      },
      note: 'Keeping the raw string lets the field be empty while the user types. <code>Number("")</code> is 0, and <code>|| 0</code> also catches <code>NaN</code>.',
    },
    {
      label: "parse with a fallback",
      files: {
        "App.jsx": `import { useState } from "react";

const PRICE = 99;

export default function App() {
  const [qty, setQty] = useState("1");
  const n = parseInt(qty, 10);
  const total = Number.isNaN(n) ? 0 : n * PRICE;
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Quantity
        <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} className="ml-2 w-20 rounded border px-2 py-1" />
      </label>
      <p>Total: \${total.toFixed(2)}</p>
    </div>
  );
}
`,
      },
      note: "<code>parseInt</code> also drops decimals, which suits a quantity.",
    },
  ],
};
