import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-17",
  title: "Colour swatch with a slider",
  difficulty: 1,
  companies: ["Google"],
  prompt: `<p>Write <code>Swatch</code> in <code>Swatch.jsx</code>. It takes <code>colors</code>: <code>{ name, hex }</code>.</p>
<ul>
<li>One round button per colour, named by the colour. The chosen one has <code>aria-pressed="true"</code>; at first that is the first colour.</li>
<li>A preview (<code>data-testid="preview"</code>) filled with the chosen colour through <code>style.backgroundColor</code>.</li>
<li>Below it the name and the code, for example <b>Sky #0ea5e9</b>.</li>
</ul>`,
  hint: [`Tailwind cannot see class names built from data. A colour that is data belongs in <code>style</code>.`],
  files: {
    "App.jsx": `import Swatch from "./Swatch";

const COLORS = [
  { name: "Sky", hex: "#0ea5e9" },
  { name: "Rose", hex: "#e11d48" },
  { name: "Leaf", hex: "#16a34a" },
];

export default function App() {
  return (
    <main className="p-6">
      <Swatch colors={COLORS} />
    </main>
  );
}
`,
    "Swatch.jsx": `export default function Swatch({ colors }) {
  // TODO
  return <p>{colors[0].name}</p>;
}
`,
  },
  tests: `
const color = (name) => screen.getByRole("button", { name });
const preview = () => screen.getByTestId("preview");
test("starts with the first colour", () => {
  render(<App />);
  expect(color("Sky")).toHaveAttribute("aria-pressed", "true");
  expect(preview().style.backgroundColor).toBe("rgb(14, 165, 233)");
  expect(screen.getByText("Sky #0ea5e9")).toBeInTheDocument();
});
test("choosing another colour updates everything", async () => {
  render(<App />);
  await user.click(color("Rose"));
  expect(preview().style.backgroundColor).toBe("rgb(225, 29, 72)");
  expect(screen.getByText("Rose #e11d48")).toBeInTheDocument();
  expect(color("Sky")).toHaveAttribute("aria-pressed", "false");
});`,
  followUps: [
    {
      title: "Add a slider",
      prompt: `<p>Add a slider labelled <b>Opacity</b> from 0 to 100, starting at 100. It sets the preview's <code>style.opacity</code> (50 is 0.5), and <b>50%</b> is shown next to it. Choosing another colour keeps the opacity.</p>`,
      tests: `
test("the slider sets the opacity and survives a colour change", async () => {
  render(<App />);
  const slider = screen.getByRole("slider", { name: "Opacity" });
  expect(slider).toHaveValue("100");
  fireEvent.change(slider, { target: { value: "50" } });
  expect(preview().style.opacity).toBe("0.5");
  expect(screen.getByText("50%")).toBeInTheDocument();
  await user.click(color("Leaf"));
  expect(preview().style.opacity).toBe("0.5");
});`,
    },
  ],
  solutions: [
    {
      label: "the chosen colour's name in state",
      files: {
        "Swatch.jsx": `import { useState } from "react";

export default function Swatch({ colors }) {
  const [chosenName, setChosenName] = useState(colors[0].name);
  const [opacity, setOpacity] = useState(100);
  const chosen = colors.find((c) => c.name === chosenName) ?? colors[0];

  return (
    <div className="w-72 space-y-4 rounded-2xl border p-5">
      <div data-testid="preview" style={{ backgroundColor: chosen.hex, opacity: opacity / 100 }} className="h-28 rounded-xl" />
      <p className="font-mono">{\`\${chosen.name} \${chosen.hex}\`}</p>
      <div className="flex gap-3">
        {colors.map((c) => (
          <button
            key={c.name}
            aria-label={c.name}
            aria-pressed={c === chosen}
            onClick={() => setChosenName(c.name)}
            style={{ backgroundColor: c.hex }}
            className="size-9 rounded-full ring-offset-2 aria-pressed:ring-2 aria-pressed:ring-slate-900"
          />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <label htmlFor="opacity">Opacity</label>
        <input id="opacity" type="range" min="0" max="100" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
        <span>{opacity}%</span>
      </div>
    </div>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> <code>&lt;input type="range"&gt;</code> gives you the keyboard and touch for free. If they want a custom slider, ask how much time is left.`,
};
