import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w3-05",
  title: "Stock label",
  difficulty: 2,
  prompt: `<p>Build <code>StockLabel</code>, which takes a <code>stock</code> number and renders a <code>&lt;span&gt;</code>:</p>
<table>
<tr><th>stock</th><th>text</th><th>class</th></tr>
<tr><td>0</td><td>Sold out</td><td><code>text-red-600</code></td></tr>
<tr><td>1 to 5</td><td>Only N left (e.g. <b>Only 3 left</b>)</td><td><code>text-amber-600</code></td></tr>
<tr><td>more than 5</td><td>In stock</td><td><code>text-green-600</code></td></tr>
</table>`,
  hint: ["Check the cases from the most specific: 0 first, then 5 or less.", 'Watch the boundary: 5 is still "Only 5 left".'],
  files: {
    "App.jsx": `export function StockLabel({ stock }) {
  return <span className="text-green-600">In stock</span>;
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <StockLabel stock={0} />
      <StockLabel stock={3} />
      <StockLabel stock={42} />
    </div>
  );
}
`,
  },
  tests: `
const { StockLabel } = mod;
test("0 is Sold out, in red", () => {
  render(<StockLabel stock={0} />);
  expect(screen.getByText("Sold out")).toHaveClass("text-red-600");
});
test("1 to 5 says how many are left, in amber", () => {
  render(<><StockLabel stock={1} /><StockLabel stock={5} /></>);
  expect(screen.getByText("Only 1 left")).toHaveClass("text-amber-600");
  expect(screen.getByText("Only 5 left")).toHaveClass("text-amber-600");
});
test("more than 5 is In stock, in green", () => {
  render(<StockLabel stock={6} />);
  expect(screen.getByText("In stock")).toHaveClass("text-green-600");
});`,
  solutions: [
    {
      label: "if and early returns",
      files: {
        "App.jsx": `export function StockLabel({ stock }) {
  if (stock === 0) return <span className="text-red-600">Sold out</span>;
  if (stock <= 5) return <span className="text-amber-600">Only {stock} left</span>;
  return <span className="text-green-600">In stock</span>;
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <StockLabel stock={0} />
      <StockLabel stock={3} />
      <StockLabel stock={42} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `export function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) return <span className="text-red-600">Sold out</span>;
  if (stock <= 5) return <span className="text-amber-600">Only {stock} left</span>;
  return <span className="text-green-600">In stock</span>;
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <StockLabel stock={0} />
      <StockLabel stock={3} />
      <StockLabel stock={42} />
    </div>
  );
}
`,
      },
    },
    {
      label: "compute text and class",
      files: {
        "App.jsx": `export function StockLabel({ stock }) {
  const text = stock === 0 ? "Sold out" : stock <= 5 ? "Only " + stock + " left" : "In stock";
  const color = stock === 0 ? "text-red-600" : stock <= 5 ? "text-amber-600" : "text-green-600";
  return <span className={"text-sm font-medium " + color}>{text}</span>;
}

export default function App() {
  return (
    <div className="flex gap-4 p-6">
      <StockLabel stock={0} />
      <StockLabel stock={3} />
      <StockLabel stock={42} />
    </div>
  );
}
`,
      },
      note: "One element with computed values avoids repeating the markup. Nested ternaries get hard to read quickly, so keep them short.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export function StockLabel({ stock }) {
  if (stock === 0) return <span className="text-red-600">Sold out</span>;
  if (stock < 5) return <span className="text-amber-600">Only {stock} left</span>;
  return <span className="text-green-600">In stock</span>;
}
export default function App() { return <StockLabel stock={3} />; }
`,
      },
    },
  ],
};
