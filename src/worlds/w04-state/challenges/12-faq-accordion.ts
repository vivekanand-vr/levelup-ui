import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-12",
  title: "FAQ accordion",
  difficulty: 2,
  prompt: `<p>Build <code>Faq</code> with a prop <code>items</code>: an array of <code>{ question, answer }</code>. Each question is a button with <code>aria-expanded</code>.
Clicking a question shows its answer; <b>only one answer is open at a time</b>, and clicking the open question closes it. Answers that are closed are not rendered at all.</p>`,
  hint: [
    "Store the open index, or <code>null</code> when all are closed.",
    "<code>onClick={() =&gt; setOpen(open === i ? null : i)}</code>",
  ],
  files: {
    "App.jsx": `export function Faq({ items }) {
  return (
    <div className="divide-y rounded-xl border">
      {items.map((item) => (
        <div key={item.question} className="p-4">
          <button aria-expanded="false" className="w-full text-left font-medium">{item.question}</button>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Faq
        items={[
          { question: "How long is delivery?", answer: "2 to 5 working days." },
          { question: "Can I return items?", answer: "Yes, within 30 days." },
          { question: "Do you ship abroad?", answer: "We ship to 7 countries." },
        ]}
      />
    </div>
  );
}
`,
  },
  tests: `
const items = [
  { question: "Q1?", answer: "Answer one" },
  { question: "Q2?", answer: "Answer two" },
];
const q = (name) => screen.getByRole("button", { name });
test("all closed at first", () => {
  render(<mod.Faq items={items} />);
  expect(q("Q1?")).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("Answer one")).toBeNull();
});
test("clicking a question opens it", async () => {
  render(<mod.Faq items={items} />);
  await user.click(q("Q1?"));
  expect(q("Q1?")).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Answer one")).toBeInTheDocument();
});
test("only one open at a time", async () => {
  render(<mod.Faq items={items} />);
  await user.click(q("Q1?"));
  await user.click(q("Q2?"));
  expect(screen.queryByText("Answer one")).toBeNull();
  expect(screen.getByText("Answer two")).toBeInTheDocument();
  expect(q("Q1?")).toHaveAttribute("aria-expanded", "false");
});
test("clicking the open question closes it", async () => {
  render(<mod.Faq items={items} />);
  await user.click(q("Q2?"));
  await user.click(q("Q2?"));
  expect(screen.queryByText("Answer two")).toBeNull();
  expect(q("Q2?")).toHaveAttribute("aria-expanded", "false");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export function Faq({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="divide-y rounded-xl border">
      {items.map((item, i) => (
        <div key={item.question} className="p-4">
          <button
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full justify-between text-left font-medium"
          >
            {item.question}
            <span aria-hidden="true">{open === i ? "-" : "+"}</span>
          </button>
          {open === i && <p className="mt-2 text-slate-600">{item.answer}</p>}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Faq
        items={[
          { question: "How long is delivery?", answer: "2 to 5 working days." },
          { question: "Can I return items?", answer: "Yes, within 30 days." },
          { question: "Do you ship abroad?", answer: "We ship to 7 countries." },
        ]}
      />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type FaqItem = { question: string; answer: string };

export function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="divide-y rounded-xl border">
      {items.map((item, i) => (
        <div key={item.question} className="p-4">
          <button
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full justify-between text-left font-medium"
          >
            {item.question}
          </button>
          {open === i && <p className="mt-2 text-slate-600">{item.answer}</p>}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Faq items={[{ question: "How long is delivery?", answer: "2 to 5 working days." }]} />
    </div>
  );
}
`,
      },
      note: "One piece of state for the whole list makes \"only one open\" automatic. The decorative +/- is <code>aria-hidden</code>, so it isn't read out and doesn't become part of the button's name.",
    },
  ],
  explain:
    "If each item kept its own <code>open</code> state, several could be open at once. Owning the state in the parent is what lets it enforce the rule.",
};
