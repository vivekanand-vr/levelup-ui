import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w1-01",
  title: "A badge",
  difficulty: 1,
  prompt: `<p>Style the <b>New arrival</b> badge with these classes: <code>bg-blue-600</code>, <code>text-white</code>, <code>px-3</code>, <code>py-1</code> and <code>rounded-full</code>.</p>`,
  hint: "Put all five classes in one <code>className</code> string, separated by spaces.",
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <span>New arrival</span>
    </div>
  );
}
`,
  },
  tests: `
test("uses className, so React logs no warnings", () => {
  render(<App />);
  expect(logs.filter((l) => l.level === "error").map((l) => l.text).join(" ")).toBe("");
});
test("the badge has a blue background and white text", () => {
  render(<App />);
  expect(screen.getByText("New arrival")).toHaveClass("bg-blue-600", "text-white");
});
test("the badge has horizontal and vertical padding", () => {
  render(<App />);
  expect(screen.getByText("New arrival")).toHaveClass("px-3", "py-1");
});
test("the badge is pill-shaped", () => {
  render(<App />);
  expect(screen.getByText("New arrival")).toHaveClass("rounded-full");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="p-6">
      <span className="rounded-full bg-blue-600 px-3 py-1 text-white">New arrival</span>
    </div>
  );
}
`,
      },
      note: "Class order doesn't matter. Many teams sort them (layout, spacing, colour) to make them easier to scan; the official Prettier plugin does this automatically.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export default function App() {\n  return <span class="rounded-full bg-blue-600 px-3 py-1 text-white">New arrival</span>;\n}\n`,
      },
    },
  ],
};
