import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w0-01",
  title: "Hello, ShopVerse",
  difficulty: 1,
  prompt: `<p>Make <code>App</code> show a main heading (<code>&lt;h1&gt;</code>) with the text <b>Hello, ShopVerse</b>.</p>`,
  hint: "Return <code>&lt;h1&gt;Hello, ShopVerse&lt;/h1&gt;</code> from the component.",
  files: {
    "App.jsx": `export default function App() {
  return <p>Change me</p>;
}
`,
  },
  tests: `
test("shows an h1 heading", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
});
test("the heading says Hello, ShopVerse", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hello, ShopVerse");
});`,
  solutions: [
    { files: { "App.jsx": `export default function App() {\n  return <h1>Hello, ShopVerse</h1>;\n}\n` } },
    {
      label: "with Tailwind styling",
      files: {
        "App.jsx": `export default function App() {\n  return (\n    <h1 className="p-6 text-3xl font-bold text-blue-600">\n      Hello, ShopVerse\n    </h1>\n  );\n}\n`,
      },
      note: "Classes don't change what the tests check, so a styled heading passes too. World 1 covers Tailwind.",
    },
  ],
  traps: [{ files: { "App.jsx": `export default function App() {\n  return <h2>Hello, ShopVerse</h2>;\n}\n` } }],
};
