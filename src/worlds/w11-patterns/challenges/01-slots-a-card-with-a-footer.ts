import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-01",
  title: "Slots: a card with a footer",
  difficulty: 2,
  prompt: `<p>Finish the exported <code>Card</code> component so it accepts <code>title</code>, <code>footer</code> and <code>children</code>, and renders a <code>&lt;section&gt;</code> containing:</p>
<ul>
<li>an <code>&lt;h2&gt;</code> with the <code>title</code></li>
<li>a <code>&lt;div&gt;</code> with the <code>children</code></li>
<li>a <code>&lt;footer&gt;</code> element containing <code>footer</code>, <b>only when</b> a footer is passed (no empty <code>&lt;footer&gt;</code> otherwise)</li>
</ul>
<p><code>App</code> already uses it: a card titled <b>Weekend deals</b> with a <b>Shop now</b> button in the footer.</p>`,
  hint: [
    "Destructure all three: <code>function Card({ title, footer, children })</code>.",
    "<code>{footer &amp;&amp; &lt;footer&gt;{footer}&lt;/footer&gt;}</code>",
  ],
  files: {
    "App.jsx": `export function Card({ children }) {
  return <section>{children}</section>;
}

export default function App() {
  return (
    <div className="p-6">
      <Card
        title="Weekend deals"
        footer={<button className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Shop now</button>}
      >
        <p>Up to 30% off audio.</p>
      </Card>
    </div>
  );
}
`,
  },
  tests: `
test("shows the title as an h2", () => {
  render(<mod.Card title="Deals">x</mod.Card>);
  expect(screen.getByRole("heading", { level: 2, name: "Deals" })).toBeInTheDocument();
});
test("shows the children", () => {
  render(<mod.Card title="Deals"><p>Body text</p></mod.Card>);
  expect(screen.getByText("Body text")).toBeInTheDocument();
});
test("puts the footer inside a <footer> element", () => {
  const { container } = render(<mod.Card title="Deals" footer={<button>See all</button>}>x</mod.Card>);
  const footer = container.querySelector("footer");
  expect(footer).toBeTruthy();
  expect(within(footer).getByRole("button", { name: "See all" })).toBeInTheDocument();
});
test("renders no <footer> element without a footer prop", () => {
  const { container } = render(<mod.Card title="Deals">x</mod.Card>);
  expect(container.querySelector("footer")).toBeNull();
});
test("App shows the Weekend deals card with its Shop now button", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Weekend deals" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Shop now" })).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export function Card({ title, footer, children }) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 bg-white shadow-sm">
      <h2 className="border-b border-slate-100 px-5 py-3 font-semibold">{title}</h2>
      <div className="px-5 py-4 text-slate-600">{children}</div>
      {footer && <footer className="border-t border-slate-100 px-5 py-3">{footer}</footer>}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card
        title="Weekend deals"
        footer={<button className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Shop now</button>}
      >
        <p>Up to 30% off audio.</p>
      </Card>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `type CardProps = {
  title: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

export function Card({ title, footer, children }: CardProps) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 bg-white shadow-sm">
      <h2 className="border-b border-slate-100 px-5 py-3 font-semibold">{title}</h2>
      <div className="px-5 py-4 text-slate-600">{children}</div>
      {footer && <footer className="border-t border-slate-100 px-5 py-3">{footer}</footer>}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card
        title="Weekend deals"
        footer={<button className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Shop now</button>}
      >
        <p>Up to 30% off audio.</p>
      </Card>
    </div>
  );
}
`,
      },
      note: "Slots are just props that hold JSX. <code>React.ReactNode</code> is the TypeScript type for anything React can render.",
    },
    {
      label: "ternary with null",
      files: {
        "App.jsx": `export function Card({ title, footer = null, children }) {
  return (
    <section>
      <h2>{title}</h2>
      <div>{children}</div>
      {footer ? <footer>{footer}</footer> : null}
    </section>
  );
}

export default function App() {
  return (
    <Card title="Weekend deals" footer={<button>Shop now</button>}>
      <p>Up to 30% off audio.</p>
    </Card>
  );
}
`,
      },
      note: "A ternary that returns <code>null</code> is the safer habit when the condition could be <code>0</code>, which <code>&amp;&amp;</code> would render as a stray 0.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export function Card({ title, footer, children }) {
  return (
    <section>
      <h2>{title}</h2>
      <div>{children}</div>
      <footer>{footer}</footer>
    </section>
  );
}
export default function App() {
  return <Card title="Weekend deals" footer={<button>Shop now</button>}><p>Up to 30% off audio.</p></Card>;
}
`,
      },
    },
  ],
};
