import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w1-06",
  title: "Button states",
  difficulty: 2,
  prompt: `<p>Style both buttons the same way so they react to the user:</p>
<ul>
<li>Base: <code>bg-blue-600</code>, <code>text-white</code>, <code>rounded-lg</code>, <code>px-4</code>, <code>py-2</code></li>
<li>Hover: <code>hover:bg-blue-700</code></li>
<li>Keyboard focus: <code>focus:ring-2</code></li>
<li>Disabled: <code>disabled:opacity-50</code></li>
</ul>
<p>Also make the <b>Sold out</b> button actually disabled (the <code>disabled</code> attribute), so it can't be clicked.</p>`,
  hint: [
    "State variants are just prefixes: <code>hover:bg-blue-700</code>.",
    "In JSX, <code>&lt;button disabled&gt;</code> is the same as <code>disabled={true}</code>.",
  ],
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <button>Add to cart</button>
      <button>Sold out</button>
    </div>
  );
}
`,
  },
  tests: `
const base = ["bg-blue-600", "text-white", "rounded-lg", "px-4", "py-2"];
const states = ["hover:bg-blue-700", "focus:ring-2", "disabled:opacity-50"];
test("Add to cart has the base and state classes", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Add to cart" })).toHaveClass(...base, ...states);
});
test("Sold out has the base and state classes", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Sold out" })).toHaveClass(...base, ...states);
});
test("Sold out is disabled, Add to cart is not", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <button className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 disabled:opacity-50">
        Add to cart
      </button>
      <button disabled className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 disabled:opacity-50">
        Sold out
      </button>
    </div>
  );
}
`,
      },
    },
    {
      label: "share the class string",
      files: {
        "App.jsx": `const button = "rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 disabled:opacity-50";

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <button className={button}>Add to cart</button>
      <button className={button} disabled>Sold out</button>
    </div>
  );
}
`,
      },
      note: "A constant avoids copy-paste. The even better version is a <code>&lt;Button&gt;</code> component, which you'll write in World 2.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `const b = "rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:ring-2 disabled:opacity-50";\nexport default function App() {\n  return (\n    <div>\n      <button className={b}>Add to cart</button>\n      <button className={b + " opacity-50"}>Sold out</button>\n    </div>\n  );\n}\n`,
      },
    },
  ],
};
