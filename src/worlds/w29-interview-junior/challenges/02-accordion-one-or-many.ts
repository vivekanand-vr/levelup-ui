import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-02",
  title: "Accordion, one open or many",
  difficulty: 2,
  companies: ["Amazon", "LinkedIn", "Walmart"],
  prompt: `<p>Write <code>Accordion</code> in <code>Accordion.jsx</code>. It takes <code>items</code>: an array of <code>{ id, title, content }</code>.</p>
<ul>
<li>Each title is a <code>&lt;button&gt;</code> with <code>aria-expanded</code>. Its content is in the page only while the section is open.</li>
<li>All sections start closed. Clicking a title toggles its section.</li>
<li>By default, opening one section closes the others.</li>
<li>A checkbox labelled <b>Allow several open</b> lets sections stay open together. Unchecking it keeps only the section opened last.</li>
</ul>`,
  hint: [`Store the open ids in an array, in the order they were opened. "One at a time" is then an array with one id.`],
  files: {
    "App.jsx": `import Accordion from "./Accordion";

const FAQ = [
  { id: "ship", title: "How long does shipping take?", content: "Two to four working days." },
  { id: "return", title: "Can I return a product?", content: "Yes, within 30 days." },
  { id: "pay", title: "How can I pay?", content: "By card, PayPal or gift card." },
];

export default function App() {
  return (
    <main className="mx-auto max-w-md p-6">
      <Accordion items={FAQ} />
    </main>
  );
}
`,
    "Accordion.jsx": `export default function Accordion({ items }) {
  // TODO
  return items.map((item) => (
    <section key={item.id}>
      <button>{item.title}</button>
      <p>{item.content}</p>
    </section>
  ));
}
`,
  },
  tests: `
const title = (name) => screen.getByRole("button", { name });
const SHIP = "How long does shipping take?", RETURN = "Can I return a product?", PAY = "How can I pay?";
const open = () => [SHIP, RETURN, PAY].filter((t) => title(t).getAttribute("aria-expanded") === "true");
test("everything starts closed", () => {
  render(<App />);
  expect(open()).toEqual([]);
  expect(screen.queryByText("Yes, within 30 days.")).toBeNull();
});
test("opening one section closes the other", async () => {
  render(<App />);
  await user.click(title(SHIP));
  expect(screen.getByText("Two to four working days.")).toBeInTheDocument();
  await user.click(title(RETURN));
  expect(open()).toEqual([RETURN]);
  expect(screen.queryByText("Two to four working days.")).toBeNull();
});
test("clicking an open title closes it", async () => {
  render(<App />);
  await user.click(title(SHIP));
  await user.click(title(SHIP));
  expect(open()).toEqual([]);
});
test("the checkbox allows several, and unchecking keeps the last opened", async () => {
  render(<App />);
  await user.click(screen.getByRole("checkbox", { name: "Allow several open" }));
  await user.click(title(PAY));
  await user.click(title(SHIP));
  expect(open()).toEqual([SHIP, PAY]);
  await user.click(screen.getByRole("checkbox", { name: "Allow several open" }));
  expect(open()).toEqual([SHIP]);
});`,
  followUps: [
    {
      title: "Keyboard and screen readers",
      prompt: `<ul>
<li>Each open content area is a <code>region</code> named by its title, and the button's <code>aria-controls</code> is that region's <code>id</code>.</li>
<li><kbd>↓</kbd> and <kbd>↑</kbd> move focus to the next and previous title, wrapping around; <kbd>Home</kbd> and <kbd>End</kbd> go to the first and last.</li>
</ul>`,
      tests: `
test("an open section is a region tied to its button", async () => {
  render(<App />);
  await user.click(title(PAY));
  const region = screen.getByRole("region", { name: PAY });
  expect(region).toHaveTextContent("By card, PayPal or gift card.");
  expect(title(PAY).getAttribute("aria-controls")).toBe(region.id);
});
test("arrow keys, Home and End move between titles", async () => {
  render(<App />);
  title(SHIP).focus();
  await user.keyboard("{ArrowDown}");
  expect(title(RETURN)).toHaveFocus();
  await user.keyboard("{ArrowUp}{ArrowUp}");
  expect(title(PAY)).toHaveFocus();
  await user.keyboard("{Home}");
  expect(title(SHIP)).toHaveFocus();
  await user.keyboard("{End}");
  expect(title(PAY)).toHaveFocus();
});`,
    },
  ],
  solutions: [
    {
      label: "an array of open ids",
      files: {
        "Accordion.jsx": `import { useId, useRef, useState } from "react";

export default function Accordion({ items }) {
  const [openIds, setOpenIds] = useState([]); // in the order they were opened
  const [several, setSeveral] = useState(false);
  const baseId = useId();
  const buttons = useRef([]);

  function toggle(id) {
    if (openIds.includes(id)) setOpenIds(openIds.filter((x) => x !== id));
    else setOpenIds(several ? [...openIds, id] : [id]);
  }

  function changeMode(e) {
    setSeveral(e.target.checked);
    if (!e.target.checked) setOpenIds(openIds.slice(-1));
  }

  function moveFocus(e, i) {
    const last = items.length - 1;
    const target = { ArrowDown: i === last ? 0 : i + 1, ArrowUp: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
    if (target === undefined) return;
    e.preventDefault(); // do not scroll the page
    buttons.current[target].focus();
  }

  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={several} onChange={changeMode} />
        Allow several open
      </label>
      <div className="divide-y rounded-xl border">
        {items.map((item, i) => {
          const open = openIds.includes(item.id);
          const titleId = \`\${baseId}-\${item.id}-title\`;
          const panelId = \`\${baseId}-\${item.id}-panel\`;
          return (
            <div key={item.id}>
              <h3>
                <button
                  id={titleId}
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  aria-expanded={open}
                  aria-controls={open ? panelId : undefined}
                  onClick={() => toggle(item.id)}
                  onKeyDown={(e) => moveFocus(e, i)}
                  className="flex w-full justify-between px-4 py-3 text-left font-medium"
                >
                  {item.title}
                  <span aria-hidden="true">{open ? "−" : "+"}</span>
                </button>
              </h3>
              {open && (
                <div role="region" id={panelId} aria-labelledby={titleId} className="px-4 pb-3 text-slate-600">
                  {item.content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "unchecking leaves them all open",
      files: {
        "Accordion.jsx": `import { useState } from "react";
export default function Accordion({ items }) {
  const [openIds, setOpenIds] = useState([]);
  const [several, setSeveral] = useState(false);
  const toggle = (id) => setOpenIds(openIds.includes(id) ? openIds.filter((x) => x !== id) : several ? [...openIds, id] : [id]);
  return (
    <>
      <label><input type="checkbox" checked={several} onChange={(e) => setSeveral(e.target.checked)} />Allow several open</label>
      {items.map((item) => (
        <div key={item.id}>
          <button aria-expanded={openIds.includes(item.id)} onClick={() => toggle(item.id)}>{item.title}</button>
          {openIds.includes(item.id) && <p>{item.content}</p>}
        </div>
      ))}
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> one state shape that covers both modes, instead of an <code>openId</code> and an <code>openIds</code> that can disagree.`,
};
