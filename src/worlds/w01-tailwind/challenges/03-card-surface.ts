import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w1-03",
  title: "Card surface",
  difficulty: 1,
  prompt: `<p>Turn the <code>&lt;article&gt;</code> into a card with <code>rounded-xl</code>, <code>border</code>, <code>border-slate-200</code>, <code>shadow-md</code> and padding <code>p-6</code>. Also limit its width with <code>max-w-sm</code>.</p>`,
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <article>
        <h2 className="text-lg font-semibold">Espresso Machine</h2>
        <p className="text-slate-500">15-bar pump, steam wand.</p>
      </article>
    </div>
  );
}
`,
  },
  tests: `
test("the card has a rounded border", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("rounded-xl", "border", "border-slate-200");
});
test("the card has a shadow and padding", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("shadow-md", "p-6");
});
test("the card has a maximum width", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("max-w-sm");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <article className="max-w-sm rounded-xl border border-slate-200 p-6 shadow-md">
        <h2 className="text-lg font-semibold">Espresso Machine</h2>
        <p className="text-slate-500">15-bar pump, steam wand.</p>
      </article>
    </div>
  );
}
`,
      },
    },
  ],
};
