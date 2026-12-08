import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w1-08",
  title: "Stock badge with conditional classes",
  difficulty: 3,
  prompt: `<p>Write the exported <code>StockBadge</code> component. It receives a number <code>stock</code> (read it with <code>function StockBadge({ stock })</code>) and renders a <code>&lt;span&gt;</code>:</p>
<table>
<tr><th>stock</th><th>text</th><th>colour classes</th></tr>
<tr><td>0</td><td><b>Sold out</b></td><td><code>bg-red-100 text-red-700</code></td></tr>
<tr><td>1 to 9</td><td><b>Only N left</b> (for example "Only 3 left")</td><td><code>bg-amber-100 text-amber-800</code></td></tr>
<tr><td>10 or more</td><td><b>In stock</b></td><td><code>bg-green-100 text-green-700</code></td></tr>
</table>
<p>Every badge also has <code>rounded-full px-2 text-xs</code>.</p>`,
  hint: [
    "Compute <code>text</code> and <code>tone</code> with <code>if</code> statements before the <code>return</code>.",
    "Then: <code>className={\`rounded-full px-2 text-xs \${tone}\`}</code>.",
  ],
  files: {
    "App.jsx": `export function StockBadge({ stock }) {
  return <span>In stock</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <StockBadge stock={0} />
      <StockBadge stock={3} />
      <StockBadge stock={42} />
    </div>
  );
}
`,
  },
  tests: `
import { StockBadge } from "./App";
const base = ["rounded-full", "px-2", "text-xs"];
test("0 is Sold out in red", () => {
  render(<StockBadge stock={0} />);
  expect(screen.getByText("Sold out")).toHaveClass(...base, "bg-red-100", "text-red-700");
});
test("3 is Only 3 left in amber", () => {
  render(<StockBadge stock={3} />);
  expect(screen.getByText("Only 3 left")).toHaveClass(...base, "bg-amber-100", "text-amber-800");
});
test("9 is still low stock", () => {
  render(<StockBadge stock={9} />);
  expect(screen.getByText("Only 9 left")).toHaveClass("bg-amber-100");
});
test("10 and more is In stock in green", () => {
  render(<StockBadge stock={10} />);
  expect(screen.getByText("In stock")).toHaveClass(...base, "bg-green-100", "text-green-700");
});
test("only one colour at a time", () => {
  render(<StockBadge stock={0} />);
  expect(screen.getByText("Sold out")).not.toHaveClass("bg-green-100");
  expect(screen.getByText("Sold out")).not.toHaveClass("bg-amber-100");
});`,
  solutions: [
    {
      label: "if statements + template string",
      files: {
        "App.jsx": `export function StockBadge({ stock }) {
  let text = "In stock";
  let tone = "bg-green-100 text-green-700";
  if (stock === 0) {
    text = "Sold out";
    tone = "bg-red-100 text-red-700";
  } else if (stock < 10) {
    text = \`Only \${stock} left\`;
    tone = "bg-amber-100 text-amber-800";
  }
  return <span className={\`rounded-full px-2 text-xs \${tone}\`}>{text}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <StockBadge stock={0} />
      <StockBadge stock={3} />
      <StockBadge stock={42} />
    </div>
  );
}
`,
      },
    },
    {
      label: "lookup object",
      files: {
        "App.jsx": `const TONES = {
  out: "bg-red-100 text-red-700",
  low: "bg-amber-100 text-amber-800",
  ok: "bg-green-100 text-green-700",
};

export function StockBadge({ stock }) {
  const level = stock === 0 ? "out" : stock < 10 ? "low" : "ok";
  const text = { out: "Sold out", low: \`Only \${stock} left\`, ok: "In stock" }[level];
  return <span className={["rounded-full px-2 text-xs", TONES[level]].join(" ")}>{text}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <StockBadge stock={0} />
      <StockBadge stock={3} />
      <StockBadge stock={42} />
    </div>
  );
}
`,
      },
      note: "Full class names live in one object, which Tailwind can find, and the component only picks a key. This scales well when there are many variants.",
    },
  ],
  explain:
    "A tempting shortcut is <code>\`bg-\${colour}-100\`</code>. It would pass these tests (they only read class names), but in a real app the colours would be missing: Tailwind never sees the complete class name in your code, so it never generates the CSS.",
};
