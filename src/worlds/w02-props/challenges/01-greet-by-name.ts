import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-01",
  title: "Greet by name",
  difficulty: 1,
  prompt: `<p>Finish the exported <code>Greeting</code> component: it takes a <code>name</code> prop and renders a paragraph <b>Hello, NAME!</b> (for example <b>Hello, Aarav!</b>).</p>
<p><code>App</code> should render <code>&lt;Greeting name="Aarav" /&gt;</code>.</p>`,
  hint: "<code>function Greeting({ name })</code>, then <code>&lt;p&gt;Hello, {name}!&lt;/p&gt;</code>.",
  files: {
    "App.jsx": `export function Greeting() {
  return <p>Hello, Aarav!</p>;
}

export default function App() {
  return <Greeting />;
}
`,
  },
  tests: `
import { Greeting } from "./App";
test("App greets Aarav", () => {
  render(<App />);
  expect(screen.getByText("Hello, Aarav!")).toBeInTheDocument();
});
test("Greeting uses the name prop", () => {
  render(<Greeting name="Priya" />);
  expect(screen.getByText("Hello, Priya!")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "destructuring",
      files: {
        "App.jsx": `export function Greeting({ name }) {\n  return <p>Hello, {name}!</p>;\n}\n\nexport default function App() {\n  return <Greeting name="Aarav" />;\n}\n`,
      },
      ts: {
        "App.tsx": `type GreetingProps = { name: string };\n\nexport function Greeting({ name }: GreetingProps) {\n  return <p>Hello, {name}!</p>;\n}\n\nexport default function App() {\n  return <Greeting name="Aarav" />;\n}\n`,
      },
    },
    {
      label: "the props object",
      files: {
        "App.jsx": `export function Greeting(props) {\n  return <p>Hello, {props.name}!</p>;\n}\n\nexport default function App() {\n  return <Greeting name="Aarav" />;\n}\n`,
      },
      note: "Both are the same: destructuring just unpacks the props object. Most codebases destructure because the parameter list then documents which props exist.",
    },
  ],
};
