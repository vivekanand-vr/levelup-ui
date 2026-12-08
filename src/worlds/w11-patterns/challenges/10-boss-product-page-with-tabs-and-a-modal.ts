import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-10",
  title: "BOSS: Product page with tabs and a modal",
  difficulty: 4,
  prompt: `<p>Build the Nova X1 product page. Export <code>Tabs</code> as compound components and use it with a modal in <code>App</code>.</p>
<p><b>Tabs</b> (<code>Tabs({ defaultValue, children })</code>, <code>Tabs.List</code>, <code>Tabs.Tab({ value })</code>, <code>Tabs.Panel({ value })</code>):</p>
<ul>
<li><code>Tabs.List</code> renders <code>role="tablist"</code>.</li>
<li><code>Tabs.Tab</code> renders a button with <code>role="tab"</code>, <code>id="tab-" + value</code>, <code>aria-controls="panel-" + value</code> and <code>aria-selected</code>; clicking selects it.</li>
<li><code>Tabs.Panel</code> renders only when selected: <code>role="tabpanel"</code>, <code>id="panel-" + value</code>, <code>aria-labelledby="tab-" + value</code>.</li>
<li><kbd>ArrowRight</kbd> / <kbd>ArrowLeft</kbd> on a tab selects <b>and focuses</b> the next / previous tab, wrapping around.</li>
</ul>
<p><b>App</b>:</p>
<ul>
<li>An <code>&lt;h1&gt;</code> <b>Nova X1 Smartphone</b> and tabs <b>Details</b> (6.1-inch display, 128 GB storage.), <b>Reviews</b> (4.6 out of 5 from 214 reviews.) and <b>Shipping</b> (Ships in 1-2 days.), with Details selected first.</li>
<li>A button <b>Ask a question</b> opens a dialog in a portal on <code>document.body</code>: <code>role="dialog"</code>, <code>aria-modal="true"</code>, named <b>Ask a question</b>, with a textarea labelled <b>Your question</b> that gets focus when it opens.</li>
<li><b>Cancel</b> and <kbd>Escape</kbd> close it and return focus to the <b>Ask a question</b> button.</li>
<li><b>Send</b> closes it and shows <code>role="status"</code> text <b>Thanks! We'll answer within 24 hours.</b></li>
</ul>`,
  hint: [
    "Tabs: a context holding <code>{ value, setValue }</code>, like the lesson example.",
    "Arrow keys: in the tab's <code>onKeyDown</code>, collect <code>[...e.currentTarget.parentElement.querySelectorAll('[role=\"tab\"]')]</code>, find the next one, then <code>next.focus(); next.click();</code>.",
    "Focus return: in the modal's effect save <code>document.activeElement</code> before focusing the textarea, and call <code>.focus()</code> on it in the cleanup.",
  ],
  files: {
    "App.jsx": `import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function Tabs({ defaultValue, children }) {
  return <div>{children}</div>;
}
Tabs.List = function TabList({ children }) {
  return <div>{children}</div>;
};
Tabs.Tab = function Tab({ value, children }) {
  return <button>{children}</button>;
};
Tabs.Panel = function Panel({ value, children }) {
  return null;
};

export default function App() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      {/* tabs and the "Ask a question" modal go here */}
    </main>
  );
}
`,
  },
  tests: `
test("Details is selected first", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1, name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByRole("tablist")).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("6.1-inch display, 128 GB storage.");
});
test("clicking a tab shows only its panel", async () => {
  render(<App />);
  await user.click(screen.getByRole("tab", { name: "Reviews" }));
  expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
  expect(screen.getByRole("tabpanel")).toHaveTextContent("4.6 out of 5 from 214 reviews.");
  expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "false");
});
test("tabs and panels are wired together", async () => {
  render(<App />);
  await user.click(screen.getByRole("tab", { name: "Shipping" }));
  const tab = screen.getByRole("tab", { name: "Shipping" });
  const panel = screen.getByRole("tabpanel");
  expect(tab).toHaveAttribute("id", "tab-" + tab.getAttribute("aria-controls").replace("panel-", ""));
  expect(panel).toHaveAttribute("id", tab.getAttribute("aria-controls"));
  expect(panel).toHaveAttribute("aria-labelledby", tab.id);
});
test("arrow keys move between tabs and wrap", async () => {
  render(<App />);
  await user.click(screen.getByRole("tab", { name: "Details" }));
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: "Reviews" })).toHaveFocus();
  expect(screen.getByRole("tab", { name: "Reviews" })).toHaveAttribute("aria-selected", "true");
  await user.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(screen.getByRole("tab", { name: "Shipping" })).toHaveFocus();
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Ships in 1-2 days.");
});
test("Tabs works on its own", async () => {
  const { Tabs } = mod;
  render(
    <Tabs defaultValue="b">
      <Tabs.List><Tabs.Tab value="a">A</Tabs.Tab><Tabs.Tab value="b">B</Tabs.Tab></Tabs.List>
      <Tabs.Panel value="a">panel a</Tabs.Panel><Tabs.Panel value="b">panel b</Tabs.Panel>
    </Tabs>
  );
  expect(screen.getByRole("tabpanel")).toHaveTextContent("panel b");
  await user.click(screen.getByRole("tab", { name: "A" }));
  expect(screen.getByRole("tabpanel")).toHaveTextContent("panel a");
});
test("Ask a question opens a modal dialog with the textarea focused", async () => {
  const { container } = render(<App />);
  await user.click(screen.getByRole("button", { name: "Ask a question" }));
  const dialog = screen.getByRole("dialog", { name: "Ask a question" });
  expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(container.contains(dialog)).toBe(false);
  expect(screen.getByLabelText("Your question")).toHaveFocus();
});
test("Escape and Cancel close it and give focus back", async () => {
  render(<App />);
  const opener = screen.getByRole("button", { name: "Ask a question" });
  await user.click(opener);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
  await user.click(opener);
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
});
test("Send closes it and thanks the customer", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Ask a question" }));
  await user.type(screen.getByLabelText("Your question"), "Is it waterproof?");
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Thanks! We'll answer within 24 hours.");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const TabsContext = createContext(null);

export function Tabs({ defaultValue, children }) {
  const [value, setValue] = useState(defaultValue);
  return <TabsContext value={{ value, setValue }}>{children}</TabsContext>;
}

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Tabs parts must be used inside <Tabs>");
  return ctx;
}

Tabs.List = function TabList({ children }) {
  return <div role="tablist" className="flex gap-1 border-b border-slate-200">{children}</div>;
};

Tabs.Tab = function Tab({ value, children }) {
  const tabs = useTabs();
  const selected = tabs.value === value;
  function onKeyDown(e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const all = [...e.currentTarget.parentElement.querySelectorAll('[role="tab"]')];
    const i = all.indexOf(e.currentTarget);
    const next = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
    next.focus();
    next.click();
  }
  return (
    <button
      role="tab"
      id={"tab-" + value}
      aria-controls={"panel-" + value}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={() => tabs.setValue(value)}
      onKeyDown={onKeyDown}
      className={"-mb-px border-b-2 px-4 py-2 text-sm " + (selected ? "border-blue-600 font-semibold text-blue-700" : "border-transparent text-slate-500")}
    >
      {children}
    </button>
  );
};

Tabs.Panel = function Panel({ value, children }) {
  const tabs = useTabs();
  if (tabs.value !== value) return null;
  return (
    <div role="tabpanel" id={"panel-" + value} aria-labelledby={"tab-" + value} className="py-4 text-slate-700">
      {children}
    </div>
  );
};

function QuestionModal({ onCancel, onSend }) {
  const fieldRef = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    fieldRef.current.focus();
    function onKey(e) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [onCancel]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="ask-title" className="w-full max-w-sm space-y-3 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="ask-title" className="text-lg font-semibold">Ask a question</h2>
        <label className="block text-sm font-medium">
          Your question
          <textarea ref={fieldRef} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 p-2" />
        </label>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-lg px-3 py-1.5 text-slate-600">Cancel</button>
          <button onClick={onSend} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Send</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [asking, setAsking] = useState(false);
  const [sent, setSent] = useState(false);
  const close = () => setAsking(false);
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      <Tabs defaultValue="details">
        <Tabs.List>
          <Tabs.Tab value="details">Details</Tabs.Tab>
          <Tabs.Tab value="reviews">Reviews</Tabs.Tab>
          <Tabs.Tab value="shipping">Shipping</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="details">6.1-inch display, 128 GB storage.</Tabs.Panel>
        <Tabs.Panel value="reviews">4.6 out of 5 from 214 reviews.</Tabs.Panel>
        <Tabs.Panel value="shipping">Ships in 1-2 days.</Tabs.Panel>
      </Tabs>
      <button onClick={() => setAsking(true)} className="rounded-lg border border-slate-300 px-3 py-1.5">Ask a question</button>
      {sent && <p role="status" className="text-green-700">Thanks! We'll answer within 24 hours.</p>}
      {asking && <QuestionModal onCancel={close} onSend={() => { close(); setSent(true); }} />}
    </main>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type TabsState = { value: string; setValue: (v: string) => void };
const TabsContext = createContext<TabsState | null>(null);

export function Tabs({ defaultValue, children }: { defaultValue: string; children: React.ReactNode }) {
  const [value, setValue] = useState(defaultValue);
  return <TabsContext value={{ value, setValue }}>{children}</TabsContext>;
}

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Tabs parts must be used inside <Tabs>");
  return ctx;
}

type PartProps = { value: string; children: React.ReactNode };

Tabs.List = function TabList({ children }: { children: React.ReactNode }) {
  return <div role="tablist" className="flex gap-1 border-b border-slate-200">{children}</div>;
};

Tabs.Tab = function Tab({ value, children }: PartProps) {
  const tabs = useTabs();
  const selected = tabs.value === value;
  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const all = [...e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const i = all.indexOf(e.currentTarget);
    const next = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
    next.focus();
    next.click();
  }
  return (
    <button
      role="tab"
      id={"tab-" + value}
      aria-controls={"panel-" + value}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={() => tabs.setValue(value)}
      onKeyDown={onKeyDown}
      className={"-mb-px border-b-2 px-4 py-2 text-sm " + (selected ? "border-blue-600 font-semibold text-blue-700" : "border-transparent text-slate-500")}
    >
      {children}
    </button>
  );
};

Tabs.Panel = function Panel({ value, children }: PartProps) {
  const tabs = useTabs();
  if (tabs.value !== value) return null;
  return (
    <div role="tabpanel" id={"panel-" + value} aria-labelledby={"tab-" + value} className="py-4 text-slate-700">
      {children}
    </div>
  );
};

function QuestionModal({ onCancel, onSend }: { onCancel: () => void; onSend: () => void }) {
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    fieldRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [onCancel]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="ask-title" className="w-full max-w-sm space-y-3 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="ask-title" className="text-lg font-semibold">Ask a question</h2>
        <label className="block text-sm font-medium">
          Your question
          <textarea ref={fieldRef} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 p-2" />
        </label>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-lg px-3 py-1.5 text-slate-600">Cancel</button>
          <button onClick={onSend} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Send</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [asking, setAsking] = useState(false);
  const [sent, setSent] = useState(false);
  const close = () => setAsking(false);
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      <Tabs defaultValue="details">
        <Tabs.List>
          <Tabs.Tab value="details">Details</Tabs.Tab>
          <Tabs.Tab value="reviews">Reviews</Tabs.Tab>
          <Tabs.Tab value="shipping">Shipping</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="details">6.1-inch display, 128 GB storage.</Tabs.Panel>
        <Tabs.Panel value="reviews">4.6 out of 5 from 214 reviews.</Tabs.Panel>
        <Tabs.Panel value="shipping">Ships in 1-2 days.</Tabs.Panel>
      </Tabs>
      <button onClick={() => setAsking(true)} className="rounded-lg border border-slate-300 px-3 py-1.5">Ask a question</button>
      {sent && <p role="status" className="text-green-700">Thanks! We'll answer within 24 hours.</p>}
      {asking && <QuestionModal onCancel={close} onSend={() => { close(); setSent(true); }} />}
    </main>
  );
}
`,
      },
      note: '<code>tabIndex={selected ? 0 : -1}</code> is the "roving tabindex" pattern: <kbd>Tab</kbd> reaches only the selected tab, and the arrow keys move between tabs, as screen-reader users expect.',
    },
  ],
  explain:
    "Libraries such as Radix UI, Headless UI and React Aria implement exactly these patterns (compound parts, context, roving focus, focus-returning portals), with every edge case handled. Building them once by hand is the best way to understand what those libraries do for you.",
};
