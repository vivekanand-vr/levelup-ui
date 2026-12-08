import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w1-07",
  title: "Dark mode card",
  difficulty: 2,
  prompt: `<p>Make the order card readable in both themes:</p>
<ul>
<li>The <code>&lt;article&gt;</code>: <code>bg-white</code> and <code>text-slate-900</code> normally; <code>dark:bg-slate-800</code> and <code>dark:text-white</code> in dark mode.</li>
<li>The date paragraph <b>Delivered on 28 Nov</b>: <code>text-slate-500</code>, and <code>dark:text-slate-400</code> in dark mode.</li>
</ul>
<p>Use the moon button above the preview to check both.</p>`,
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="min-h-40 bg-slate-100 p-6 dark:bg-slate-900">
      <article className="rounded-xl p-5 shadow">
        <h2 className="font-semibold">Order #1001</h2>
        <p>Delivered on 28 Nov</p>
      </article>
    </div>
  );
}
`,
  },
  tests: `
test("light colours on the card", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("bg-white", "text-slate-900");
});
test("dark colours on the card", () => {
  render(<App />);
  expect(screen.getByRole("article")).toHaveClass("dark:bg-slate-800", "dark:text-white");
});
test("the date is grey in both themes", () => {
  render(<App />);
  expect(screen.getByText("Delivered on 28 Nov")).toHaveClass("text-slate-500", "dark:text-slate-400");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="min-h-40 bg-slate-100 p-6 dark:bg-slate-900">
      <article className="rounded-xl bg-white p-5 text-slate-900 shadow dark:bg-slate-800 dark:text-white">
        <h2 className="font-semibold">Order #1001</h2>
        <p className="text-slate-500 dark:text-slate-400">Delivered on 28 Nov</p>
      </article>
    </div>
  );
}
`,
      },
      note: "By default Tailwind's <code>dark:</code> follows the operating system setting. This playground (and many real apps with a theme toggle) switch it with a <code>dark</code> class on <code>&lt;html&gt;</code> instead.",
    },
  ],
};
