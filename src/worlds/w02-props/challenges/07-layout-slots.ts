import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-07",
  title: "Layout slots",
  difficulty: 2,
  prompt: `<p>Write the exported <code>Layout</code> with two slots: a <code>sidebar</code> prop and <code>children</code>. It renders an <code>&lt;aside&gt;</code> containing the sidebar and a <code>&lt;main&gt;</code> containing the children.</p>
<p>In <code>App</code>, pass a paragraph <b>Filters</b> as the sidebar and an <code>&lt;h1&gt;</code> <b>All products</b> as the children.</p>`,
  hint: "Any prop can hold JSX: <code>&lt;Layout sidebar={&lt;p&gt;Filters&lt;/p&gt;}&gt;…&lt;/Layout&gt;</code>.",
  files: {
    "App.jsx": `export function Layout({ children }) {
  return <main>{children}</main>;
}

export default function App() {
  return (
    <Layout>
      <h1>All products</h1>
    </Layout>
  );
}
`,
  },
  tests: `
import { Layout } from "./App";
test("App puts Filters in the sidebar", () => {
  render(<App />);
  expect(within(screen.getByRole("complementary")).getByText("Filters")).toBeInTheDocument();
});
test("App puts the heading in main", () => {
  render(<App />);
  expect(within(screen.getByRole("main")).getByRole("heading", { level: 1, name: "All products" })).toBeInTheDocument();
});
test("Layout places any content in the right slot", () => {
  render(<Layout sidebar={<button>Price</button>}><p>Grid here</p></Layout>);
  expect(within(screen.getByRole("complementary")).getByRole("button", { name: "Price" })).toBeInTheDocument();
  expect(within(screen.getByRole("main")).getByText("Grid here")).toBeInTheDocument();
  expect(within(screen.getByRole("main")).queryByText("Price")).toBeNull();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export function Layout({ sidebar, children }) {
  return (
    <div className="grid grid-cols-[160px_1fr] gap-4 p-6">
      <aside className="rounded-lg bg-slate-100 p-3">{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Layout sidebar={<p className="font-medium">Filters</p>}>
      <h1 className="text-xl font-bold">All products</h1>
    </Layout>
  );
}
`,
      },
      ts: {
        "App.tsx": `type LayoutProps = { sidebar: React.ReactNode; children: React.ReactNode };

export function Layout({ sidebar, children }: LayoutProps) {
  return (
    <div className="grid grid-cols-[160px_1fr] gap-4 p-6">
      <aside className="rounded-lg bg-slate-100 p-3">{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Layout sidebar={<p className="font-medium">Filters</p>}>
      <h1 className="text-xl font-bold">All products</h1>
    </Layout>
  );
}
`,
      },
    },
  ],
};
