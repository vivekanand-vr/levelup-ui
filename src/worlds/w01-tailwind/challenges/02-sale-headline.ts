import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w1-02",
  title: "Sale headline",
  difficulty: 1,
  prompt: `<p>Style the sale banner:</p>
<ul>
<li>The <code>&lt;h1&gt;</code> <b>ShopVerse Sale</b>: <code>text-3xl</code>, <code>font-bold</code>, <code>tracking-tight</code>.</li>
<li>The paragraph <b>Up to 30% off audio</b>: <code>text-lg</code> and <code>text-slate-500</code>.</li>
</ul>`,
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <h1>ShopVerse Sale</h1>
      <p>Up to 30% off audio</p>
    </div>
  );
}
`,
  },
  tests: `
test("the heading is large, bold and tight", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1, name: "ShopVerse Sale" })).toHaveClass("text-3xl", "font-bold", "tracking-tight");
});
test("the paragraph is larger and grey", () => {
  render(<App />);
  expect(screen.getByText("Up to 30% off audio")).toHaveClass("text-lg", "text-slate-500");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold tracking-tight">ShopVerse Sale</h1>
      <p className="text-lg text-slate-500">Up to 30% off audio</p>
    </div>
  );
}
`,
      },
    },
  ],
};
