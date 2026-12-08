import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-03",
  title: "A Card with children",
  difficulty: 2,
  prompt: `<p>Write the exported <code>Card</code> component. It takes a <code>title</code> and <code>children</code> and renders:</p>
<ul>
<li>a <code>&lt;section&gt;</code> with the classes <code>rounded-xl</code>, <code>border</code> and <code>p-5</code></li>
<li>inside it an <code>&lt;h2&gt;</code> with the title, followed by the children</li>
</ul>
<p>Then use it in <code>App</code>: a card titled <b>Free returns</b> containing the paragraph <b>Send it back within 30 days.</b></p>`,
  hint: "<code>function Card({ title, children })</code>, then put <code>{children}</code> after the heading.",
  files: {
    "App.jsx": `export function Card({ title }) {
  return (
    <section>
      <h2>{title}</h2>
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card title="Free returns" />
    </div>
  );
}
`,
  },
  tests: `
import { Card } from "./App";
test("App shows the Free returns card with its text", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 2, name: "Free returns" })).toBeInTheDocument();
  expect(screen.getByText("Send it back within 30 days.")).toBeInTheDocument();
});
test("Card renders any children inside the section", () => {
  const { container } = render(<Card title="Gift wrap"><button>Add gift wrap</button><p>Only $2</p></Card>);
  const section = container.querySelector("section");
  expect(within(section).getByRole("button", { name: "Add gift wrap" })).toBeInTheDocument();
  expect(within(section).getByText("Only $2")).toBeInTheDocument();
});
test("the heading comes before the children", () => {
  render(<Card title="Gift wrap"><p>Only $2</p></Card>);
  const h = screen.getByRole("heading", { name: "Gift wrap" });
  const p = screen.getByText("Only $2");
  expect(h.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
test("the section is styled as a card", () => {
  const { container } = render(<Card title="x">y</Card>);
  expect(container.querySelector("section")).toHaveClass("rounded-xl", "border", "p-5");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export function Card({ title, children }) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 p-5">
      <h2 className="mb-2 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card title="Free returns">
        <p>Send it back within 30 days.</p>
      </Card>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `type CardProps = { title: string; children: React.ReactNode };

export function Card({ title, children }: CardProps) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 p-5">
      <h2 className="mb-2 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card title="Free returns">
        <p>Send it back within 30 days.</p>
      </Card>
    </div>
  );
}
`,
      },
      note: "<code>React.ReactNode</code> is the type for anything React can render: elements, strings, numbers, arrays, <code>null</code>.",
    },
  ],
};
