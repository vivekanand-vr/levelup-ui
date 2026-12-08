import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w1-05",
  title: "Responsive product grid",
  difficulty: 2,
  prompt: `<p>Make the product list a responsive grid: <b>1 column</b> on phones, <b>2</b> from the <code>sm</code> breakpoint and <b>4</b> from <code>lg</code>, with <code>gap-4</code> between items.</p>
<p>Exact classes on the <code>&lt;ul&gt;</code>: <code>grid</code>, <code>grid-cols-1</code>, <code>sm:grid-cols-2</code>, <code>lg:grid-cols-4</code>, <code>gap-4</code>.</p>
<p>Drag the preview narrower and wider (or resize the window) to watch it change.</p>`,
  hint: "Mobile first: the unprefixed <code>grid-cols-1</code> is the phone layout; prefixes override it from a width upwards.",
  files: {
    "App.jsx": `const names = ["Nova X1", "AeroBook 14", "AirBuds", "Yoga Mat"];

export default function App() {
  return (
    <ul className="p-6">
      <li className="rounded-lg bg-slate-100 p-4">{names[0]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[1]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[2]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[3]}</li>
    </ul>
  );
}
`,
  },
  tests: `
test("the list is a grid with a gap", () => {
  render(<App />);
  expect(screen.getByRole("list")).toHaveClass("grid", "gap-4");
});
test("one column on phones", () => {
  render(<App />);
  expect(screen.getByRole("list")).toHaveClass("grid-cols-1");
});
test("two columns from sm, four from lg", () => {
  render(<App />);
  expect(screen.getByRole("list")).toHaveClass("sm:grid-cols-2", "lg:grid-cols-4");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `const names = ["Nova X1", "AeroBook 14", "AirBuds", "Yoga Mat"];

export default function App() {
  return (
    <ul className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
      <li className="rounded-lg bg-slate-100 p-4">{names[0]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[1]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[2]}</li>
      <li className="rounded-lg bg-slate-100 p-4">{names[3]}</li>
    </ul>
  );
}
`,
      },
      note: "World 3 replaces the four repeated <code>&lt;li&gt;</code> elements with <code>names.map(...)</code>.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export default function App() {\n  return (\n    <ul className="grid grid-cols-4 gap-4 sm:grid-cols-2 lg:grid-cols-1">\n      <li>Nova X1</li>\n    </ul>\n  );\n}\n`,
      },
    },
  ],
};
