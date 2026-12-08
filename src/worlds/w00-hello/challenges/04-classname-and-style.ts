import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w0-04",
  title: "className and style",
  difficulty: 1,
  prompt: `<p>Render a paragraph with the text <b>Free shipping over $50</b>. Give it the CSS class <code>notice</code> and an inline style that makes the text <code>green</code> and <b>bold</b> (<code>fontWeight: "bold"</code>).</p>`,
  hint: [
    '<code>className="notice"</code>, not <code>class</code>.',
    '<code>style={{ color: "green", fontWeight: "bold" }}</code>: CSS properties are camelCase.',
  ],
  files: {
    "App.jsx": `export default function App() {
  return <p>Free shipping over $50</p>;
}
`,
  },
  tests: `
test("has the class notice", () => {
  render(<App />);
  expect(screen.getByText("Free shipping over $50")).toHaveClass("notice");
});
test("is green", () => {
  render(<App />);
  expect(screen.getByText("Free shipping over $50").style.color).toBe("green");
});
test("is bold", () => {
  render(<App />);
  expect(screen.getByText("Free shipping over $50").style.fontWeight).toBe("bold");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export default function App() {\n  return (\n    <p className="notice" style={{ color: "green", fontWeight: "bold" }}>\n      Free shipping over $50\n    </p>\n  );\n}\n`,
      },
    },
    {
      label: "style object in a variable",
      files: {
        "App.jsx": `const noticeStyle = { color: "green", fontWeight: "bold" };\n\nexport default function App() {\n  return (\n    <p className="notice" style={noticeStyle}>\n      Free shipping over $50\n    </p>\n  );\n}\n`,
      },
      note: "Because <code>style</code> takes an object, you can build it anywhere in JavaScript and reuse it.",
    },
  ],
};
