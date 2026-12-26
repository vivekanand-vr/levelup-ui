import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-03",
  title: "Tabs from data",
  difficulty: 1,
  companies: ["Airbnb", "Amazon", "Razorpay"],
  prompt: `<p>Write <code>Tabs</code> in <code>Tabs.jsx</code>. It takes <code>items</code> (<code>{ id, title, content }</code>) and an optional <code>defaultId</code>.</p>
<ul>
<li>The titles are buttons with <code>role="tab"</code> inside an element with <code>role="tablist"</code>.</li>
<li>Exactly one tab is selected (<code>aria-selected="true"</code>): the one with <code>defaultId</code>, or the first.</li>
<li>Only the selected tab's content is shown, in an element with <code>role="tabpanel"</code>.</li>
</ul>`,
  hint: [`One piece of state is enough: the selected id. Everything else is derived from it.`],
  files: {
    "App.jsx": `import Tabs from "./Tabs";

const GREETINGS = [
  { id: "en", title: "English", content: "Welcome to ShopVerse" },
  { id: "es", title: "Español", content: "Bienvenido a ShopVerse" },
  { id: "fr", title: "Français", content: "Bienvenue chez ShopVerse" },
];

export default function App() {
  return (
    <main className="mx-auto max-w-md p-6">
      <Tabs items={GREETINGS} />
    </main>
  );
}
`,
    "Tabs.jsx": `export default function Tabs({ items, defaultId }) {
  // TODO
  return items.map((item) => <p key={item.id}>{item.title}</p>);
}
`,
  },
  tests: `
import Tabs from "./Tabs";
const tab = (name) => screen.getByRole("tab", { name });
const selected = () => screen.getAllByRole("tab").filter((t) => t.getAttribute("aria-selected") === "true").map((t) => t.textContent);
test("the first tab is selected and only its content is shown", () => {
  render(<App />);
  expect(within(screen.getByRole("tablist")).getAllByRole("tab")).toHaveLength(3);
  expect(selected()).toEqual(["English"]);
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Welcome to ShopVerse");
  expect(screen.queryByText("Bienvenue chez ShopVerse")).toBeNull();
});
test("clicking a tab switches the content", async () => {
  render(<App />);
  await user.click(tab("Français"));
  expect(selected()).toEqual(["Français"]);
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Bienvenue chez ShopVerse");
});
test("defaultId chooses the first selection, from any data", () => {
  render(<Tabs defaultId="b" items={[{ id: "a", title: "A", content: "aaa" }, { id: "b", title: "B", content: "bbb" }]} />);
  expect(selected()).toEqual(["B"]);
  expect(screen.getByRole("tabpanel")).toHaveTextContent("bbb");
});`,
  followUps: [
    {
      title: "Arrow keys",
      prompt: `<ul>
<li><kbd>→</kbd> and <kbd>←</kbd> select and focus the next and previous tab, wrapping around.</li>
<li><kbd>Tab</kbd> stops at the tab list once: only the selected tab has <code>tabIndex</code> 0, the others have -1.</li>
</ul>`,
      tests: `
test("arrow keys move the selection and the focus, wrapping around", async () => {
  render(<App />);
  await user.click(tab("English"));
  await user.keyboard("{ArrowRight}");
  expect(selected()).toEqual(["Español"]);
  expect(tab("Español")).toHaveFocus();
  await user.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(selected()).toEqual(["Français"]);
  expect(tab("Français")).toHaveFocus();
});
test("only the selected tab is in the Tab order", async () => {
  render(<App />);
  await user.click(tab("Español"));
  expect(screen.getAllByRole("tab").map((t) => t.tabIndex)).toEqual([-1, 0, -1]);
});`,
    },
  ],
  solutions: [
    {
      label: "selected id in state",
      files: {
        "Tabs.jsx": `import { useId, useRef, useState } from "react";

export default function Tabs({ items, defaultId }) {
  const [selectedId, setSelectedId] = useState(defaultId ?? items[0]?.id);
  const baseId = useId();
  const tabs = useRef(new Map());
  const selected = items.find((item) => item.id === selectedId) ?? items[0];
  if (!selected) return null;

  function handleKeyDown(e) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = items[(items.indexOf(selected) + step + items.length) % items.length];
    setSelectedId(next.id);
    tabs.current.get(next.id).focus();
  }

  return (
    <div>
      <div role="tablist" onKeyDown={handleKeyDown} className="flex gap-1 border-b">
        {items.map((item) => {
          const isSelected = item === selected;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabs.current.set(item.id, el);
              }}
              role="tab"
              id={\`\${baseId}-tab-\${item.id}\`}
              aria-selected={isSelected}
              aria-controls={\`\${baseId}-panel\`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelectedId(item.id)}
              className={"px-4 py-2 " + (isSelected ? "border-b-2 border-blue-600 font-semibold" : "text-slate-500")}
            >
              {item.title}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={\`\${baseId}-panel\`} aria-labelledby={\`\${baseId}-tab-\${selected.id}\`} className="p-4">
        {selected.content}
      </div>
    </div>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the component's API. An <code>items</code> array is quick to use; compound parts (<code>&lt;Tabs.Tab&gt;</code>) are more flexible. Be ready to say when you would choose each.`,
};
