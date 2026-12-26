import type { Challenge } from "../../types";

const field = (body: string, imports = "") => `${imports}export default function Field({ label, hint, ...props }) {
${body}
}
`;
const markup = (id: string, hintId: string) => `  return (
    <div className="space-y-1">
      <label htmlFor={${id}} className="block font-medium">{label}</label>
      <input id={${id}} aria-describedby={hint ? ${hintId} : undefined} {...props} className="w-full rounded border border-slate-300 px-2 py-1" />
      {hint && <p id={${hintId}} className="text-sm text-slate-500">{hint}</p>}
    </div>
  );`;

export const challenge: Challenge = {
  id: "w24-01",
  title: "Ids that never clash",
  difficulty: 1,
  prompt: `<p><code>Field</code> is used three times on the address form, but every copy has <code>id="field"</code>. Clicking <b>City</b> focuses the first input, and screen readers read the wrong hint. Fix <code>Field.jsx</code> with <code>useId</code>:</p>
<ul>
<li>Each label is connected to <b>its own</b> input.</li>
<li>When there is a <code>hint</code>, the input's <code>aria-describedby</code> is the id of that hint's paragraph. Without a hint there is no <code>aria-describedby</code>.</li>
</ul>`,
  hint: [
    "<code>const id = useId();</code> at the top of the component gives one unique id per copy.",
    "One call is enough: use <code>id</code> for the input and <code>id + \"-hint\"</code> for the hint.",
  ],
  files: {
    "Field.jsx": field(`  // TODO: every Field on the page has the same ids
${markup(`"field"`, `"field-hint"`)}`),
    "App.jsx": `import Field from "./Field";

export default function App() {
  return (
    <form className="max-w-sm space-y-4 p-4">
      <Field label="Street" name="street" hint="House number included" />
      <Field label="City" name="city" />
      <Field label="Postcode" name="postcode" hint="Six digits" />
    </form>
  );
}
`,
  },
  entry: "App.jsx",
  tests: `
import Field from "./Field";
test("each label names its own input", async () => {
  render(<App />);
  expect(screen.getByLabelText("Street")).toHaveAttribute("name", "street");
  expect(screen.getByLabelText("City")).toHaveAttribute("name", "city");
  await user.click(screen.getByText("Postcode"));
  expect(screen.getByLabelText("Postcode")).toHaveFocus();
});
test("each hint describes its own input", () => {
  render(<App />);
  const describedBy = (label) => document.getElementById(screen.getByLabelText(label).getAttribute("aria-describedby"));
  expect(describedBy("Street")).toHaveTextContent("House number included");
  expect(describedBy("Postcode")).toHaveTextContent("Six digits");
  expect(screen.getByLabelText("City")).not.toHaveAttribute("aria-describedby");
});
test("no id appears twice, and ids stay the same between renders", () => {
  const { container, rerender } = render(<><Field label="A" hint="a" /><Field label="B" hint="b" /></>);
  const ids = () => [...container.querySelectorAll("[id]")].map((el) => el.id);
  const before = ids();
  expect(new Set(before).size).toBe(4);
  rerender(<><Field label="A" hint="a" /><Field label="B" hint="b" /></>);
  expect(ids()).toEqual(before);
});`,
  solutions: [
    {
      label: "useId",
      files: { "Field.jsx": field(`  const id = useId();\n${markup("id", `id + "-hint"`)}`, `import { useId } from "react";\n\n`) },
      note: "<code>useId</code> is generated from the component's position in the tree, so the server and the browser produce the same id and hydration matches.",
    },
  ],
  traps: [
    {
      label: "a random id on every render",
      files: { "Field.jsx": field(`  const id = "f" + Math.random();\n${markup("id", `id + "-hint"`)}`) },
    },
  ],
};
