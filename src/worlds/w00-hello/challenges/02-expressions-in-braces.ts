import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w0-02",
  title: "Expressions in braces",
  difficulty: 1,
  prompt: `<p>The starter defines a <code>product</code> object. Show a paragraph with the text <b>Nova X1 Smartphone costs $699</b>, built from <code>product.name</code> and <code>product.price</code> rather than typed by hand.</p>
<p>The tests also render a different product, so hard-coded text won't pass.</p>`,
  hint: "Inside JSX, <code>{product.name}</code> inserts the value. Text and braces can be mixed: <code>&lt;p&gt;{a} costs ${b}&lt;/p&gt;</code>.",
  files: {
    "App.jsx": `export const product = { name: "Nova X1 Smartphone", price: 699 };

export function ProductLine({ item }) {
  // Show: "<name> costs $<price>"
  return <p>TODO</p>;
}

export default function App() {
  return <ProductLine item={product} />;
}
`,
  },
  tests: `
test("shows the name and price of the product", () => {
  render(<App />);
  expect(screen.getByText("Nova X1 Smartphone costs $699")).toBeInTheDocument();
});
test("uses the data, not hard-coded text", () => {
  const { ProductLine } = mod;
  render(<ProductLine item={{ name: "Yoga Mat", price: 29 }} />);
  expect(screen.getByText("Yoga Mat costs $29")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export const product = { name: "Nova X1 Smartphone", price: 699 };

export function ProductLine({ item }) {
  return <p>{item.name} costs \${item.price}</p>;
}

export default function App() {
  return <ProductLine item={product} />;
}
`,
      },
      note: "The <code>$</code> before <code>{item.price}</code> is plain text; the braces insert the number.",
    },
    {
      label: "template literal",
      files: {
        "App.jsx": `export const product = { name: "Nova X1 Smartphone", price: 699 };

export function ProductLine({ item }) {
  return <p>{\`\${item.name} costs $\${item.price}\`}</p>;
}

export default function App() {
  return <ProductLine item={product} />;
}
`,
      },
      note: "A JavaScript template string inside braces also works. It builds one string, which is handy when you need the text elsewhere too.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export function ProductLine() {\n  return <p>Nova X1 Smartphone costs $699</p>;\n}\nexport default function App() {\n  return <ProductLine />;\n}\n`,
      },
    },
  ],
};
