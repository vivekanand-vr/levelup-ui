import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-02",
  title: "Price with a default currency",
  difficulty: 1,
  prompt: `<p>Write the exported <code>Price</code> component with two props: <code>amount</code> (a number) and <code>currency</code> (default <code>"$"</code>). It renders a <code>&lt;span&gt;</code> with the currency followed by the amount with two decimals.</p>
<ul><li><code>&lt;Price amount={5} /&gt;</code> shows <b>$5.00</b></li><li><code>&lt;Price amount={49.5} currency="€" /&gt;</code> shows <b>€49.50</b></li></ul>`,
  hint: 'Defaults go in the destructuring: <code>{ amount, currency = "$" }</code>.',
  files: {
    "App.jsx": `export function Price({ amount }) {
  return <span>{amount}</span>;
}

export default function App() {
  return (
    <p className="p-6">
      <Price amount={699} />
    </p>
  );
}
`,
  },
  tests: `
import { Price } from "./App";
test("uses $ when no currency is given", () => {
  render(<Price amount={5} />);
  expect(screen.getByText("$5.00")).toBeInTheDocument();
});
test("uses the given currency", () => {
  render(<Price amount={49.5} currency="€" />);
  expect(screen.getByText("€49.50")).toBeInTheDocument();
});
test("App shows $699.00", () => {
  render(<App />);
  expect(screen.getByText("$699.00")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export function Price({ amount, currency = "$" }) {\n  return <span>{currency}{amount.toFixed(2)}</span>;\n}\n\nexport default function App() {\n  return (\n    <p className="p-6">\n      <Price amount={699} />\n    </p>\n  );\n}\n`,
      },
      ts: {
        "App.tsx": `type PriceProps = { amount: number; currency?: string };\n\nexport function Price({ amount, currency = "$" }: PriceProps) {\n  return <span>{currency}{amount.toFixed(2)}</span>;\n}\n\nexport default function App() {\n  return (\n    <p className="p-6">\n      <Price amount={699} />\n    </p>\n  );\n}\n`,
      },
      note: "<code>{currency}{amount.toFixed(2)}</code> renders two text pieces side by side. The test still finds <b>$5.00</b> because both pieces end up in the same span.",
    },
    {
      label: "template string",
      files: {
        "App.jsx": `export function Price({ amount, currency = "$" }) {\n  return <span>{\`\${currency}\${amount.toFixed(2)}\`}</span>;\n}\n\nexport default function App() {\n  return (\n    <p className="p-6">\n      <Price amount={699} />\n    </p>\n  );\n}\n`,
      },
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export function Price({ amount, currency }) {\n  return <span>{currency}{amount.toFixed(2)}</span>;\n}\nexport default function App() {\n  return <Price amount={699} />;\n}\n`,
      },
    },
  ],
};
