import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w0-03",
  title: "Two siblings, no wrapper",
  difficulty: 1,
  prompt: `<p>Return an <code>&lt;h1&gt;</code> <b>Today's deals</b> followed by a <code>&lt;p&gt;</code> <b>New offers every morning.</b></p>
<p>Don't wrap them in a <code>&lt;div&gt;</code>: both elements must sit directly in the page.</p>`,
  hint: "Use a fragment: <code>&lt;&gt; … &lt;/&gt;</code>.",
  files: {
    "App.jsx": `export default function App() {
  return <h1>Today's deals</h1>;
}
`,
  },
  tests: `
test("renders the heading and the paragraph", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Today's deals" })).toBeInTheDocument();
  expect(screen.getByText("New offers every morning.")).toBeInTheDocument();
});
test("no wrapper element: exactly two top-level elements", () => {
  const { container } = render(<App />);
  expect(container.children).toHaveLength(2);
  expect(container.children[0].tagName).toBe("H1");
  expect(container.children[1].tagName).toBe("P");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export default function App() {\n  return (\n    <>\n      <h1>Today's deals</h1>\n      <p>New offers every morning.</p>\n    </>\n  );\n}\n`,
      },
    },
    {
      label: "Fragment by name",
      files: {
        "App.jsx": `import { Fragment } from "react";\n\nexport default function App() {\n  return (\n    <Fragment>\n      <h1>Today's deals</h1>\n      <p>New offers every morning.</p>\n    </Fragment>\n  );\n}\n`,
      },
      note: "<code>&lt;&gt;</code> is short for <code>&lt;Fragment&gt;</code>. The long form is needed when the fragment needs a <code>key</code> (World 3).",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export default function App() {\n  return (\n    <div>\n      <h1>Today's deals</h1>\n      <p>New offers every morning.</p>\n    </div>\n  );\n}\n`,
      },
    },
  ],
};
