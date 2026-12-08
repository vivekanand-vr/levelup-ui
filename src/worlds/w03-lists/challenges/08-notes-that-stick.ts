import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w3-08",
  title: "Notes that stick",
  difficulty: 3,
  prompt: `<p>Each product row has a note field, and <b>Reverse</b> flips the order. Try it in the preview: type a note next to <b>Nova X1 Smartphone</b>, then reverse.
The note stays in the first row and ends up next to the wrong product.</p>
<p>Fix the <code>key</code> so every note stays with its product. (The starter already uses <code>useState</code>, which World 4 explains; you only need to change the key.)</p>`,
  hint: [
    'The key is the array index, so after reversing, row 0 is "the same item" to React.',
    "Use something that belongs to the product: <code>key={p.id}</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function NotesList({ items }) {
  const [list, setList] = useState(items);
  return (
    <div className="space-y-2 p-6">
      <button
        onClick={() => setList([...list].reverse())}
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-white"
      >
        Reverse
      </button>
      <ul className="space-y-1">
        {list.map((p, index) => (
          <li key={index} className="flex items-center gap-3">
            <span className="w-48">{p.name}</span>
            <input aria-label={"Note for " + p.name} className="rounded border px-2 py-1" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <NotesList items={products.slice(0, 4)} />;
}
`,
  },
  tests: `
test("reverse flips the order", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Reverse" }));
  expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("AeroBook 14");
});
test("a note stays with its product after reversing", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Note for Nova X1 Smartphone"), "gift");
  await user.click(screen.getByRole("button", { name: "Reverse" }));
  expect(screen.getByLabelText("Note for Nova X1 Smartphone")).toHaveValue("gift");
  expect(screen.getByLabelText("Note for AeroBook 14")).toHaveValue("");
});
test("notes survive several reversals", async () => {
  render(<mod.NotesList items={[{ id: 5, name: "A" }, { id: 6, name: "B" }, { id: 7, name: "C" }]} />);
  await user.type(screen.getByLabelText("Note for C"), "last");
  await user.click(screen.getByRole("button", { name: "Reverse" }));
  expect(screen.getByLabelText("Note for C")).toHaveValue("last");
  await user.click(screen.getByRole("button", { name: "Reverse" }));
  expect(screen.getByLabelText("Note for C")).toHaveValue("last");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function NotesList({ items }) {
  const [list, setList] = useState(items);
  return (
    <div className="space-y-2 p-6">
      <button
        onClick={() => setList([...list].reverse())}
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-white"
      >
        Reverse
      </button>
      <ul className="space-y-1">
        {list.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <span className="w-48">{p.name}</span>
            <input aria-label={"Note for " + p.name} className="rounded border px-2 py-1" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <NotesList items={products.slice(0, 4)} />;
}
`,
      },
      note: "The input keeps what you typed inside the DOM element. With an id key React moves that element along with its product; with an index key it keeps the element in place and only changes the label next to it.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";
export function NotesList({ items }) {
  const [list, setList] = useState(items);
  return (
    <div>
      <button onClick={() => setList([...list].reverse())}>Reverse</button>
      <ul>
        {list.map((p) => (
          <li key={Math.random()}>
            <span>{p.name}</span>
            <input aria-label={"Note for " + p.name} />
          </li>
        ))}
      </ul>
    </div>
  );
}
export default function App() { return <NotesList items={products.slice(0, 4)} />; }
`,
      },
    },
  ],
  explain: "Random keys are just as broken: every render gets new keys, so React throws away every row and all the notes with it.",
};
