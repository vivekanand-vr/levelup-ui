import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-14",
  title: "Email chips with suggestions",
  difficulty: 3,
  companies: ["Amazon"],
  prompt: `<p>Write <code>RecipientInput</code> in <code>RecipientInput.jsx</code>, like the "To" field of a mail app. It takes <code>people</code>: <code>{ id, name, email }</code>.</p>
<ul>
<li>A text box labelled <b>To</b>. While there is text, show the people whose name or email contains it (any case) as <code>role="option"</code> items with name and email. People already chosen are not suggested.</li>
<li>Clicking a suggestion, or pressing <kbd>Enter</kbd> for the first one, adds a chip and clears the box.</li>
<li>Chips are <code>&lt;li&gt;</code>s in a list named <b>Recipients</b>: the name, the initials as an avatar on the right (<b>AR</b>), and a button <b>Remove Ana Ruiz</b>.</li>
<li><kbd>Backspace</kbd> in an <b>empty</b> box removes the last chip.</li>
</ul>`,
  hint: [`State: the chosen ids and the text. The suggestions are a filter over <code>people</code>.`],
  files: {
    "App.jsx": `import RecipientInput from "./RecipientInput";

const PEOPLE = [
  { id: 1, name: "Ana Ruiz", email: "ana@shopverse.dev" },
  { id: 2, name: "Ben Okafor", email: "ben@shopverse.dev" },
  { id: 3, name: "Anika Rao", email: "rao@mail.com" },
  { id: 4, name: "Chloe Martin", email: "chloe@mail.com" },
];

export default function App() {
  return (
    <main className="mx-auto max-w-lg p-6">
      <RecipientInput people={PEOPLE} />
    </main>
  );
}
`,
    "RecipientInput.jsx": `export default function RecipientInput({ people }) {
  // TODO
  return <input aria-label="To" />;
}
`,
  },
  tests: `
const box = () => screen.getByLabelText("To");
const type = (text) => user.type(box(), text);
const suggestions = () => screen.queryAllByRole("option").map((o) => o.textContent);
const chips = () => { const l = screen.queryByRole("list", { name: "Recipients" }); return l ? within(l).queryAllByRole("listitem").map((c) => c.textContent) : []; };
test("suggests by name and email, in any case", async () => {
  render(<App />);
  expect(suggestions()).toEqual([]);
  await type("AN");
  expect(suggestions()).toHaveLength(2);
  await user.clear(box());
  await type("mail.com");
  expect(suggestions()).toHaveLength(2);
  expect(suggestions()[0]).toMatch(/Anika Rao.*rao@mail.com/);
});
test("a click adds a chip with initials, clears the box and stops suggesting that person", async () => {
  render(<App />);
  await type("ana");
  await user.click(screen.getByRole("option", { name: /Ana Ruiz/ }));
  expect(chips()).toHaveLength(1);
  expect(chips()[0]).toMatch(/Ana Ruiz.*AR/);
  expect(box()).toHaveValue("");
  await type("an");
  expect(suggestions()).toHaveLength(1);
});
test("Enter takes the first suggestion", async () => {
  render(<App />);
  await type("b{Enter}");
  expect(chips()[0]).toMatch(/Ben Okafor/);
  await type("zzz{Enter}");
  expect(chips()).toHaveLength(1);
});
test("chips can be removed by button and with Backspace", async () => {
  render(<App />);
  await type("ana{Enter}");
  await type("ben{Enter}");
  await type("chloe{Enter}");
  await user.click(screen.getByRole("button", { name: "Remove Ben Okafor" }));
  expect(chips()).toHaveLength(2);
  await user.click(box());
  await user.keyboard("x{Backspace}");
  expect(chips()).toHaveLength(2);
  await user.keyboard("{Backspace}");
  expect(chips()).toHaveLength(1);
  expect(chips()[0]).toMatch(/Ana Ruiz/);
});`,
  solutions: [
    {
      label: "chosen ids and text",
      files: {
        "RecipientInput.jsx": `import { useRef, useState } from "react";

const initials = (name) => name.split(" ").map((part) => part[0]).join("").toUpperCase();

export default function RecipientInput({ people }) {
  const [chosenIds, setChosenIds] = useState([]);
  const [text, setText] = useState("");
  const input = useRef(null);

  const query = text.trim().toLowerCase();
  const suggestions = query
    ? people.filter((p) => !chosenIds.includes(p.id) && \`\${p.name}\\n\${p.email}\`.toLowerCase().includes(query))
    : [];

  function choose(person) {
    setChosenIds([...chosenIds, person.id]);
    setText("");
    input.current.focus();
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && suggestions.length) {
      e.preventDefault();
      choose(suggestions[0]);
    }
    if (e.key === "Backspace" && text === "") setChosenIds(chosenIds.slice(0, -1));
  }

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border p-2">
        <label htmlFor="to">To</label>
        <ul aria-label="Recipients" className="contents">
          {chosenIds.map((id) => {
            const person = people.find((p) => p.id === id);
            return (
              <li key={id} className="flex items-center gap-2 rounded-full bg-slate-100 py-1 pr-1 pl-3 text-sm">
                {person.name}
                <span className="grid size-6 place-items-center rounded-full bg-indigo-600 text-xs text-white">{initials(person.name)}</span>
                <button aria-label={\`Remove \${person.name}\`} onClick={() => setChosenIds(chosenIds.filter((x) => x !== id))}>
                  <span aria-hidden="true">✕</span>
                </button>
              </li>
            );
          })}
        </ul>
        <input
          id="to"
          ref={input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          className="min-w-24 flex-1 outline-none"
        />
      </div>
      {suggestions.length > 0 && (
        <ul role="listbox" aria-label="Suggestions" className="absolute mt-1 w-full rounded-lg border bg-white shadow">
          {suggestions.map((p, i) => (
            <li
              key={p.id}
              role="option"
              aria-selected={i === 0}
              onClick={() => choose(p)}
              className="cursor-pointer px-3 py-2 hover:bg-slate-100 aria-selected:bg-slate-50"
            >
              {p.name} <span className="text-slate-500">{p.email}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "Backspace removes a chip while there is text",
      files: {
        "RecipientInput.jsx": `import { useState } from "react";
export default function RecipientInput({ people }) {
  const [c, setC] = useState([]), [t, setT] = useState("");
  const s = t ? people.filter((p) => !c.includes(p) && (p.name + p.email).toLowerCase().includes(t.toLowerCase())) : [];
  const add = (p) => { setC([...c, p]); setT(""); };
  return (<><ul aria-label="Recipients">{c.map((p) => <li key={p.id}>{p.name} {p.name.split(" ").map((x) => x[0])}<button aria-label={"Remove " + p.name} onClick={() => setC(c.filter((x) => x !== p))} /></li>)}</ul><input aria-label="To" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && s[0]) add(s[0]); if (e.key === "Backspace") setC(c.slice(0, -1)); }} /><div role="listbox">{s.map((p) => <div role="option" aria-selected="false" key={p.id} onClick={() => add(p)}>{p.name} {p.email}</div>)}</div></>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the small keyboard rules everyone knows from mail apps. In production the list comes from an API: combine this with the autocomplete question.`,
};
