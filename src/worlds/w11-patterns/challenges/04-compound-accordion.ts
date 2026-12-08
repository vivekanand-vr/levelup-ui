import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-04",
  title: "Compound accordion",
  difficulty: 3,
  prompt: `<p>Build an FAQ accordion as compound components. Export <code>Accordion</code>, and attach the part as <code>Accordion.Item</code>.</p>
<ul>
<li><code>Accordion</code> remembers which item is open (none at first, <b>at most one</b> at a time) and shares it with context.</li>
<li><code>Accordion.Item({ id, title, children })</code> renders <code>&lt;h3&gt;&lt;button aria-expanded={…} aria-controls={id + "-panel"}&gt;{title}&lt;/button&gt;&lt;/h3&gt;</code>, and when open, a <code>&lt;div id={id + "-panel"} role="region" aria-label={title}&gt;</code> with the children.</li>
<li>Clicking an open item's button closes it.</li>
</ul>
<p><code>App</code> shows three items: <b>Shipping</b> (Free shipping over $50.), <b>Returns</b> (30-day returns.) and <b>Warranty</b> (2-year warranty.).</p>`,
  hint: [
    "<code>const AccordionContext = createContext(null);</code> and keep <code>openId</code> in <code>Accordion</code>'s state.",
    "In Item: <code>const { openId, setOpenId } = useContext(AccordionContext); const open = openId === id;</code>",
    "Toggle: <code>setOpenId(open ? null : id)</code>.",
  ],
  files: {
    "App.jsx": `import { createContext, useContext, useState } from "react";

export function Accordion({ children }) {
  return <div className="divide-y rounded-xl border">{children}</div>;
}

function Item({ id, title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <h3>
        <button aria-expanded={open} aria-controls={id + "-panel"} onClick={() => setOpen(!open)}>
          {title}
        </button>
      </h3>
      {open && <div id={id + "-panel"} role="region" aria-label={title}>{children}</div>}
    </div>
  );
}
Accordion.Item = Item;

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Accordion>
        <Accordion.Item id="shipping" title="Shipping">Free shipping over $50.</Accordion.Item>
        <Accordion.Item id="returns" title="Returns">30-day returns.</Accordion.Item>
        <Accordion.Item id="warranty" title="Warranty">2-year warranty.</Accordion.Item>
      </Accordion>
    </div>
  );
}
`,
  },
  tests: `
test("all items start closed", () => {
  render(<App />);
  expect(screen.queryByRole("region")).toBeNull();
  for (const name of ["Shipping", "Returns", "Warranty"])
    expect(screen.getByRole("button", { name })).toHaveAttribute("aria-expanded", "false");
});
test("clicking an item opens its panel", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Shipping" }));
  expect(screen.getByRole("region", { name: "Shipping" })).toHaveTextContent("Free shipping over $50.");
  expect(screen.getByRole("button", { name: "Shipping" })).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("button", { name: "Shipping" })).toHaveAttribute("aria-controls", "shipping-panel");
  expect(screen.getByRole("region")).toHaveAttribute("id", "shipping-panel");
});
test("only one item is open at a time", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Shipping" }));
  await user.click(screen.getByRole("button", { name: "Returns" }));
  expect(screen.getAllByRole("region")).toHaveLength(1);
  expect(screen.getByRole("region", { name: "Returns" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Shipping" })).toHaveAttribute("aria-expanded", "false");
});
test("clicking the open item closes it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Warranty" }));
  await user.click(screen.getByRole("button", { name: "Warranty" }));
  expect(screen.queryByRole("region")).toBeNull();
});
test("works with any items, even wrapped in other elements", async () => {
  render(
    <mod.Accordion>
      <section><mod.Accordion.Item id="a" title="Alpha">aaa</mod.Accordion.Item></section>
      <mod.Accordion.Item id="b" title="Beta">bbb</mod.Accordion.Item>
    </mod.Accordion>
  );
  await user.click(screen.getByRole("button", { name: "Alpha" }));
  await user.click(screen.getByRole("button", { name: "Beta" }));
  expect(screen.queryByText("aaa")).toBeNull();
  expect(screen.getByText("bbb")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

const AccordionContext = createContext(null);

export function Accordion({ children }) {
  const [openId, setOpenId] = useState(null);
  return (
    <AccordionContext value={{ openId, setOpenId }}>
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">{children}</div>
    </AccordionContext>
  );
}

function Item({ id, title, children }) {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error("Accordion.Item must be used inside <Accordion>");
  const open = ctx.openId === id;
  return (
    <div>
      <h3>
        <button
          aria-expanded={open}
          aria-controls={id + "-panel"}
          onClick={() => ctx.setOpenId(open ? null : id)}
          className="flex w-full justify-between px-4 py-3 text-left font-medium"
        >
          {title}
          <span aria-hidden="true">{open ? "-" : "+"}</span>
        </button>
      </h3>
      {open && (
        <div id={id + "-panel"} role="region" aria-label={title} className="px-4 pb-4 text-slate-600">
          {children}
        </div>
      )}
    </div>
  );
}
Accordion.Item = Item;

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Accordion>
        <Accordion.Item id="shipping" title="Shipping">Free shipping over $50.</Accordion.Item>
        <Accordion.Item id="returns" title="Returns">30-day returns.</Accordion.Item>
        <Accordion.Item id="warranty" title="Warranty">2-year warranty.</Accordion.Item>
      </Accordion>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { createContext, useContext, useState } from "react";

type AccordionState = { openId: string | null; setOpenId: (id: string | null) => void };
const AccordionContext = createContext<AccordionState | null>(null);

export function Accordion({ children }: { children: React.ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <AccordionContext value={{ openId, setOpenId }}>
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">{children}</div>
    </AccordionContext>
  );
}

type ItemProps = { id: string; title: string; children: React.ReactNode };

function Item({ id, title, children }: ItemProps) {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error("Accordion.Item must be used inside <Accordion>");
  const open = ctx.openId === id;
  return (
    <div>
      <h3>
        <button
          aria-expanded={open}
          aria-controls={id + "-panel"}
          onClick={() => ctx.setOpenId(open ? null : id)}
          className="flex w-full justify-between px-4 py-3 text-left font-medium"
        >
          {title}
        </button>
      </h3>
      {open && (
        <div id={id + "-panel"} role="region" aria-label={title} className="px-4 pb-4 text-slate-600">
          {children}
        </div>
      )}
    </div>
  );
}
Accordion.Item = Item;

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Accordion>
        <Accordion.Item id="shipping" title="Shipping">Free shipping over $50.</Accordion.Item>
        <Accordion.Item id="returns" title="Returns">30-day returns.</Accordion.Item>
        <Accordion.Item id="warranty" title="Warranty">2-year warranty.</Accordion.Item>
      </Accordion>
    </div>
  );
}
`,
      },
      note: "Lifting <code>openId</code> into the parent is what makes \"at most one open\" possible: siblings can't see each other's state. The thrown error gives a clear message when an Item is used on its own.",
    },
    {
      label: "allow several open (a Set of ids)",
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

const AccordionContext = createContext(null);

export function Accordion({ multiple = false, children }) {
  const [open, setOpen] = useState(() => new Set());
  function toggle(id) {
    setOpen((prev) => {
      const next = new Set(multiple ? prev : []);
      if (prev.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  return <AccordionContext value={{ open, toggle }}><div>{children}</div></AccordionContext>;
}

function Item({ id, title, children }) {
  const { open, toggle } = useContext(AccordionContext);
  const isOpen = open.has(id);
  return (
    <div>
      <h3>
        <button aria-expanded={isOpen} aria-controls={id + "-panel"} onClick={() => toggle(id)}>{title}</button>
      </h3>
      {isOpen && <div id={id + "-panel"} role="region" aria-label={title}>{children}</div>}
    </div>
  );
}
Accordion.Item = Item;

export default function App() {
  return (
    <Accordion>
      <Accordion.Item id="shipping" title="Shipping">Free shipping over $50.</Accordion.Item>
      <Accordion.Item id="returns" title="Returns">30-day returns.</Accordion.Item>
      <Accordion.Item id="warranty" title="Warranty">2-year warranty.</Accordion.Item>
    </Accordion>
  );
}
`,
      },
      note: 'Storing a <code>Set</code> of open ids lets one prop, <code>multiple</code>, switch between "one at a time" and "many". Always build a <i>new</i> Set: mutating the old one wouldn\'t re-render.',
    },
  ],
};
