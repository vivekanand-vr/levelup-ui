import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-08",
  title: "Live poll with animated bars",
  difficulty: 2,
  companies: ["Uber", "ServiceNow"],
  prompt: `<p>Write <code>Poll</code> in <code>Poll.jsx</code>. It takes <code>question</code> and <code>options</code> (an array of texts).</p>
<ul>
<li>The question is a heading. Each option is a button with the option's text. Every click adds one vote for it.</li>
<li>For each option show a bar: an element with <code>role="meter"</code>, named by the option, with <code>aria-valuenow</code> set to its rounded share in percent.</li>
<li>Next to it show <b>3 votes (75%)</b>; one vote reads <b>1 vote (25%)</b>. Without any votes every option reads <b>0 votes (0%)</b>.</li>
<li>The bar's inner element animates its <code>width</code> (style it as you like).</li>
</ul>`,
  hint: [`Store only the counts. The total and the percentages are derived, and the total can be 0: do not divide by it.`],
  files: {
    "App.jsx": `import Poll from "./Poll";

export default function App() {
  return (
    <main className="mx-auto max-w-md p-6">
      <Poll question="Where to next?" options={["Beach", "Mountains", "City", "Desert"]} />
    </main>
  );
}
`,
    "Poll.jsx": `export default function Poll({ question, options }) {
  // TODO
  return <h2>{question}</h2>;
}
`,
  },
  tests: `
const vote = (name) => user.click(screen.getByRole("button", { name }));
const share = (name) => screen.getByRole("meter", { name }).getAttribute("aria-valuenow");
test("starts with zero votes, not NaN", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Where to next?" })).toBeInTheDocument();
  expect(screen.getAllByText("0 votes (0%)")).toHaveLength(4);
  expect(share("Desert")).toBe("0");
});
test("every vote changes every share", async () => {
  render(<App />);
  await vote("Beach");
  expect(screen.getByText("1 vote (100%)")).toBeInTheDocument();
  await vote("City");
  await vote("City");
  expect(screen.getByText("2 votes (67%)")).toBeInTheDocument();
  expect(screen.getByText("1 vote (33%)")).toBeInTheDocument();
  expect(share("City")).toBe("67");
  expect(share("Beach")).toBe("33");
});`,
  followUps: [
    {
      title: "Let people add options",
      prompt: `<p>Add a text box labelled <b>New option</b> and a button <b>Add option</b>. A new option starts with 0 votes and keeps the votes already cast. Ignore empty texts and options that exist already, whatever their upper or lower case.</p>`,
      tests: `
test("adds an option and keeps the votes", async () => {
  render(<App />);
  await vote("Beach");
  await user.type(screen.getByLabelText("New option"), " Lake ");
  await vote("Add option");
  expect(screen.getByLabelText("New option")).toHaveValue("");
  expect(screen.getByText("1 vote (100%)")).toBeInTheDocument();
  await vote("Lake");
  expect(screen.getAllByText("1 vote (50%)")).toHaveLength(2);
});
test("ignores empty and duplicate options", async () => {
  render(<App />);
  await vote("Add option");
  await user.type(screen.getByLabelText("New option"), "beach{Enter}");
  expect(screen.getAllByRole("meter")).toHaveLength(4);
});`,
    },
  ],
  solutions: [
    {
      label: "counts in state, shares derived",
      files: {
        "Poll.jsx": `import { useState } from "react";

export default function Poll({ question, options }) {
  const [entries, setEntries] = useState(() => options.map((text) => ({ text, votes: 0 })));
  const total = entries.reduce((sum, e) => sum + e.votes, 0);

  const vote = (text) => setEntries((prev) => prev.map((e) => (e.text === text ? { ...e, votes: e.votes + 1 } : e)));

  function addOption(event) {
    event.preventDefault();
    const text = new FormData(event.target).get("option").trim();
    event.target.reset();
    const exists = entries.some((e) => e.text.toLowerCase() === text.toLowerCase());
    if (text && !exists) setEntries([...entries, { text, votes: 0 }]);
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">{question}</h2>
      {entries.map(({ text, votes }) => {
        const percent = total ? Math.round((votes / total) * 100) : 0;
        return (
          <div key={text}>
            <div className="mb-1 flex items-center justify-between">
              <button onClick={() => vote(text)} className="rounded-lg border px-3 py-1 font-medium hover:bg-slate-100">
                {text}
              </button>
              <span className="text-sm text-slate-600">
                {votes} {votes === 1 ? "vote" : "votes"} ({percent}%)
              </span>
            </div>
            <div
              role="meter"
              aria-label={text}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="h-3 overflow-hidden rounded-full bg-slate-200"
            >
              <div style={{ width: \`\${percent}%\` }} className="h-full bg-indigo-500 transition-[width] duration-300" />
            </div>
          </div>
        );
      })}
      <form onSubmit={addOption} className="flex gap-2">
        <input name="option" aria-label="New option" className="flex-1 rounded-lg border px-3 py-1" />
        <button className="rounded-lg bg-indigo-600 px-3 py-1 text-white">Add option</button>
      </form>
    </section>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> no percentages in state. Rounded shares may add up to 99% or 101%; mention it before they do.`,
};
