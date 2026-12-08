import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w1-04",
  title: "Header bar with flexbox",
  difficulty: 2,
  prompt: `<p>Lay out the store header in one row:</p>
<ul>
<li>The <code>&lt;header&gt;</code> needs <code>flex</code>, <code>items-center</code> and <code>justify-between</code>, so the logo sits on the left and the navigation on the right.</li>
<li>The <code>&lt;nav&gt;</code> needs <code>flex</code> plus any <code>gap-</code> class (for example <code>gap-4</code>) to space the links.</li>
</ul>`,
  hint: "<code>justify-between</code> pushes the first and last children to the edges.",
  files: {
    "App.jsx": `export default function App() {
  return (
    <header className="border-b border-slate-200 px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <nav>
        <a href="#deals">Deals</a>
        <a href="#orders">Orders</a>
        <a href="#cart">Cart</a>
      </nav>
    </header>
  );
}
`,
  },
  tests: `
test("the header is a flex row with centred items", () => {
  render(<App />);
  expect(screen.getByRole("banner")).toHaveClass("flex", "items-center");
});
test("logo and navigation are pushed apart", () => {
  render(<App />);
  expect(screen.getByRole("banner")).toHaveClass("justify-between");
});
test("the navigation is a flex row with a gap", () => {
  render(<App />);
  const nav = screen.getByRole("navigation");
  expect(nav).toHaveClass("flex");
  expect(nav.className).toMatch(/(^|\\s)gap-\\d+(\\.\\d+)?(\\s|$)/);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export default function App() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
      <span className="text-lg font-bold">ShopVerse</span>
      <nav className="flex gap-4">
        <a href="#deals">Deals</a>
        <a href="#orders">Orders</a>
        <a href="#cart">Cart</a>
      </nav>
    </header>
  );
}
`,
      },
      note: "<code>gap</code> is the modern way to space flex and grid children. Older code uses margins on every child (<code>space-x-4</code> does that for you).",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export default function App() {\n  return (\n    <header className="flex items-center justify-between px-6 py-4">\n      <span>ShopVerse</span>\n      <nav className="space-x-4">\n        <a href="#deals">Deals</a>\n        <a href="#orders">Orders</a>\n        <a href="#cart">Cart</a>\n      </nav>\n    </header>\n  );\n}\n`,
      },
    },
  ],
};
