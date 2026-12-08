import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-11",
  title: "Product tabs",
  difficulty: 2,
  prompt: `<p>Build <code>Tabs</code> with a prop <code>tabs</code>: an array of <code>{ label, content }</code>. Render:</p>
<ul>
<li>a container with <code>role="tablist"</code> holding one button per tab with <code>role="tab"</code>, the label as text, and <code>aria-selected</code> <code>true</code> for the active tab, <code>false</code> for the others;</li>
<li>one element with <code>role="tabpanel"</code> showing the active tab's <code>content</code>.</li>
</ul>
<p>The first tab is active at first; clicking a tab makes it active.</p>`,
  hint: "Store the active index: <code>const [active, setActive] = useState(0);</code> then <code>tabs[active].content</code>.",
  files: {
    "App.jsx": `export function Tabs({ tabs }) {
  return (
    <div>
      {tabs.map((t) => (
        <button key={t.label}>{t.label}</button>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Tabs
        tabs={[
          { label: "Description", content: "A fast phone with a great camera." },
          { label: "Specs", content: "6.1 inch screen, 128 GB." },
          { label: "Reviews", content: "4.6 stars from 214 reviews." },
        ]}
      />
    </div>
  );
}
`,
  },
  tests: `
const tabs = [
  { label: "One", content: "First panel" },
  { label: "Two", content: "Second panel" },
  { label: "Three", content: "Third panel" },
];
test("renders a tablist with one tab per item", () => {
  render(<mod.Tabs tabs={tabs} />);
  expect(within(screen.getByRole("tablist")).getAllByRole("tab")).toHaveLength(3);
});
test("first tab is active at first", () => {
  render(<mod.Tabs tabs={tabs} />);
  expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("aria-selected", "false");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("First panel");
});
test("clicking a tab shows its panel", async () => {
  render(<mod.Tabs tabs={tabs} />);
  await user.click(screen.getByRole("tab", { name: "Three" }));
  expect(screen.getByRole("tab", { name: "Three" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "false");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Third panel");
  expect(screen.queryByText("First panel")).toBeNull();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export function Tabs({ tabs }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div role="tablist" className="flex gap-1 border-b border-slate-200">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={"-mb-px border-b-2 px-4 py-2 text-sm " + (i === active ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="py-4">{tabs[active].content}</div>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Tabs
        tabs={[
          { label: "Description", content: "A fast phone with a great camera." },
          { label: "Specs", content: "6.1 inch screen, 128 GB." },
          { label: "Reviews", content: "4.6 stars from 214 reviews." },
        ]}
      />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState, type ReactNode } from "react";

type Tab = { label: string; content: ReactNode };

export function Tabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div role="tablist" className="flex gap-1 border-b border-slate-200">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={"-mb-px border-b-2 px-4 py-2 text-sm " + (i === active ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="py-4">{tabs[active].content}</div>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Tabs
        tabs={[
          { label: "Description", content: "A fast phone with a great camera." },
          { label: "Specs", content: "6.1 inch screen, 128 GB." },
          { label: "Reviews", content: "4.6 stars from 214 reviews." },
        ]}
      />
    </div>
  );
}
`,
      },
      note: "The index works as state here because the tabs list is fixed. <code>ReactNode</code> lets content be text or any JSX.",
    },
    {
      label: "store the label",
      files: {
        "App.jsx": `import { useState } from "react";

export function Tabs({ tabs }) {
  const [activeLabel, setActiveLabel] = useState(tabs[0].label);
  const current = tabs.find((t) => t.label === activeLabel) || tabs[0];
  return (
    <div>
      <div role="tablist">
        {tabs.map((t) => (
          <button key={t.label} role="tab" aria-selected={t === current} onClick={() => setActiveLabel(t.label)}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{current.content}</div>
    </div>
  );
}

export default function App() {
  return <Tabs tabs={[{ label: "A", content: "a" }, { label: "B", content: "b" }]} />;
}
`,
      },
      note: "Storing an identifier instead of a position keeps the right tab selected even if tabs are added or reordered later.",
    },
  ],
};
