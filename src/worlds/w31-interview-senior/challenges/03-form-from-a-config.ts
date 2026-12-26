import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-03",
  title: "Form from a config",
  difficulty: 3,
  companies: ["Eightfold", "Postman"],
  prompt: `<p>Write <code>SchemaForm</code> in <code>SchemaForm.jsx</code>. It takes <code>fields</code> and <code>onSubmit(values)</code>. A field is <code>{ name, label, type, required?, options?, min?, max?, minLength?, pattern?, patternMessage?, showWhen? }</code>.</p>
<ul>
<li>Types: <code>text</code>, <code>email</code>, <code>number</code>, <code>checkbox</code>, and <code>select</code> with <code>options</code> (texts, plus an empty first option). Every control has its <code>label</code>.</li>
<li>Submitting checks all fields and shows one error each: <b>Name is required</b>, <b>Name needs at least 3 characters</b>, <b>Age must be at least 18</b>, <b>Age must be at most 99</b>, or <code>patternMessage</code>. An empty field that is not required is fine. A required checkbox has to be ticked.</li>
<li>An error disappears when its field becomes valid while typing. New errors only appear on submit.</li>
<li><code>showWhen: { field, equals }</code> shows a field only while another one has that value. Hidden fields are neither checked nor submitted.</li>
<li><code>onSubmit</code> gets numbers for number fields (<code>null</code> if empty) and booleans for checkboxes.</li>
</ul>`,
  hint: [
    `One function <code>errorOf(field, value)</code> returns a text or <code>null</code>. After the first submit, errors can be calculated while rendering; you only store which fields have a visible error.`,
  ],
  files: {
    "App.jsx": `import SchemaForm from "./SchemaForm";

const FIELDS = [
  { name: "name", label: "Name", type: "text", required: true, minLength: 3 },
  { name: "age", label: "Age", type: "number", min: 18, max: 99 },
  { name: "role", label: "Role", type: "select", required: true, options: ["Developer", "Designer"] },
  { name: "github", label: "GitHub user", type: "text", required: true, pattern: "^[a-z0-9-]+$", patternMessage: "Only a-z, 0-9 and -", showWhen: { field: "role", equals: "Developer" } },
  { name: "terms", label: "I agree", type: "checkbox", required: true },
];

export default function App({ onSubmit = (values) => console.log(values) }) {
  return <SchemaForm fields={FIELDS} onSubmit={onSubmit} />;
}
`,
    "SchemaForm.jsx": `export default function SchemaForm({ fields, onSubmit }) {
  // TODO
  return <form><button>Submit</button></form>;
}
`,
  },
  tests: `
import SchemaForm from "./SchemaForm";
const submit = () => user.click(screen.getByRole("button", { name: "Submit" }));
const type = async (label, text) => { const el = screen.getByLabelText(label); await user.clear(el); if (text) await user.type(el, text); };
test("renders every type", () => {
  render(<App />);
  expect(screen.getByLabelText("Name")).toHaveAttribute("type", "text");
  expect(screen.getByLabelText("Age")).toHaveAttribute("type", "number");
  expect(within(screen.getByLabelText("Role")).getAllByRole("option")).toHaveLength(3);
  expect(screen.getByRole("checkbox", { name: "I agree" })).not.toBeChecked();
  expect(screen.queryByLabelText("GitHub user")).toBeNull();
});
test("shows errors on submit and clears them when fixed", async () => {
  const onSubmit = fn();
  render(<App onSubmit={onSubmit} />);
  await type("Name", "Al");
  expect(screen.queryByText(/needs at least/)).toBeNull();
  await type("Age", "12");
  await submit();
  for (const t of ["Name needs at least 3 characters", "Age must be at least 18", "Role is required", "I agree is required"]) expect(screen.getByText(t)).toBeInTheDocument();
  expect(onSubmit).toHaveBeenCalledTimes(0);
  await type("Name", "Alma");
  expect(screen.queryByText(/^Name/, { selector: "p, span, div" })).toBeNull();
  await type("Age", "120");
  await submit();
  expect(screen.getByText("Age must be at most 99")).toBeInTheDocument();
});
test("conditional fields are checked only while visible", async () => {
  const onSubmit = fn();
  render(<App onSubmit={onSubmit} />);
  await type("Name", "Alma");
  await user.selectOptions(screen.getByLabelText("Role"), "Developer");
  await user.click(screen.getByLabelText("I agree"));
  await type("GitHub user", "Alma!");
  await submit();
  expect(screen.getByText("Only a-z, 0-9 and -")).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText("Role"), "Designer");
  await submit();
  expect(onSubmit).toHaveBeenCalledWith({ name: "Alma", age: null, role: "Designer", terms: true });
});
test("submits typed values", async () => {
  const onSubmit = fn();
  render(<App onSubmit={onSubmit} />);
  await type("Name", "Alma");
  await type("Age", "30");
  await user.selectOptions(screen.getByLabelText("Role"), "Developer");
  await type("GitHub user", "alma-1");
  await user.click(screen.getByLabelText("I agree"));
  await submit();
  expect(onSubmit).toHaveBeenCalledWith({ name: "Alma", age: 30, role: "Developer", github: "alma-1", terms: true });
});
test("works with another schema", async () => {
  const onSubmit = fn();
  render(<SchemaForm onSubmit={onSubmit} fields={[{ name: "mail", label: "Email", type: "email" }, { name: "n", label: "Seats", type: "number", required: true, min: 0 }]} />);
  await type("Seats", "0");
  await submit();
  expect(onSubmit).toHaveBeenCalledWith({ mail: "", n: 0 });
});`,
  followUps: [
    {
      title: "The builder",
      prompt: `<p>Write <code>FormBuilder</code> in <code>FormBuilder.jsx</code>, which edits such a config with a live preview (reported for Postman).</p>
<ul>
<li>A text box <b>Field label</b>, a select <b>Field type</b> (<code>text</code>, <code>number</code>, <code>checkbox</code>), a checkbox <b>Required</b> and a button <b>Add field</b>. Empty labels are ignored.</li>
<li>Below it, a region named <b>Preview</b> shows the form through <code>SchemaForm</code>. Each added field has a button <b>Remove</b> + its label, outside the preview.</li>
<li>Two fields with the same label must not share a value.</li>
</ul>`,
      tests: `
import FormBuilder from "./FormBuilder";
const add = async (label, kind, required) => { await type("Field label", label); if (kind) await user.selectOptions(screen.getByLabelText("Field type"), kind); if (required) await user.click(screen.getByLabelText("Required")); await user.click(screen.getByRole("button", { name: "Add field" })); };
const preview = () => within(screen.getByRole("region", { name: "Preview" }));
test("builds a form with a live preview", async () => {
  render(<FormBuilder />);
  await add("City", null, true);
  expect(preview().getByLabelText("City")).toHaveAttribute("type", "text");
  await user.click(preview().getByRole("button", { name: "Submit" }));
  expect(preview().getByText("City is required")).toBeInTheDocument();
  await add("Newsletter", "checkbox");
  expect(preview().getByRole("checkbox", { name: "Newsletter" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Remove City" }));
  expect(preview().queryByLabelText("City")).toBeNull();
});
test("equal labels are still different fields", async () => {
  render(<FormBuilder />);
  await add("Phone");
  await add("Phone");
  await add("  ");
  const [a, b] = preview().getAllByLabelText("Phone");
  await user.type(a, "123");
  expect(a).toHaveValue("123");
  expect(b).toHaveValue("");
});`,
    },
  ],
  solutions: [
    {
      label: "rules in one function, values in one object",
      files: {
        "SchemaForm.jsx": `import { useId, useState } from "react";

const emptyValue = (field) => (field.type === "checkbox" ? false : "");

export function errorOf(field, value) {
  const { label, type, required, min, max, minLength, pattern, patternMessage } = field;
  const empty = type === "checkbox" ? !value : value.trim() === "";
  if (empty) return required ? \`\${label} is required\` : null;
  if (type === "number") {
    if (min !== undefined && Number(value) < min) return \`\${label} must be at least \${min}\`;
    if (max !== undefined && Number(value) > max) return \`\${label} must be at most \${max}\`;
  }
  if (minLength && value.length < minLength) return \`\${label} needs at least \${minLength} characters\`;
  if (pattern && !new RegExp(pattern).test(value)) return patternMessage ?? \`\${label} is not valid\`;
  return null;
}

function toResult(field, value) {
  if (field.type !== "number") return value;
  return value === "" ? null : Number(value);
}

function Control({ field, id, value, error, onChange }) {
  const common = { id, "aria-invalid": !!error, "aria-describedby": error ? \`\${id}-error\` : undefined, className: "rounded border px-3 py-1.5" };
  if (field.type === "select") {
    return (
      <select {...common} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose...</option>
        {field.options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    );
  }
  if (field.type === "checkbox") return <input {...common} type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />;
  return <input {...common} type={field.type} value={value} onChange={(e) => onChange(e.target.value)} />;
}

export default function SchemaForm({ fields, onSubmit }) {
  const formId = useId();
  const [values, setValues] = useState({});
  const [flagged, setFlagged] = useState([]); // names of the fields that show their error

  const valueOf = (field) => values[field.name] ?? emptyValue(field);
  const visible = fields.filter(({ showWhen }) => {
    if (!showWhen) return true;
    const other = fields.find((f) => f.name === showWhen.field);
    return other && valueOf(other) === showWhen.equals;
  });

  function change(field, value) {
    setValues({ ...values, [field.name]: value });
    if (!errorOf(field, value)) setFlagged(flagged.filter((name) => name !== field.name));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const invalid = visible.filter((field) => errorOf(field, valueOf(field)));
    setFlagged(invalid.map((field) => field.name));
    if (invalid.length === 0) onSubmit?.(Object.fromEntries(visible.map((field) => [field.name, toResult(field, valueOf(field))])));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex max-w-sm flex-col gap-4 p-6">
      {visible.map((field) => {
        const id = \`\${formId}-\${field.name}\`;
        const error = flagged.includes(field.name) ? errorOf(field, valueOf(field)) : null;
        return (
          <div key={field.name} className="flex flex-col gap-1">
            <label htmlFor={id}>{field.label}</label>
            <Control field={field} id={id} value={valueOf(field)} error={error} onChange={(value) => change(field, value)} />
            {error && (
              <p id={\`\${id}-error\`} className="text-sm text-red-700">
                {error}
              </p>
            )}
          </div>
        );
      })}
      <button className="rounded bg-orange-600 px-4 py-2 text-white">Submit</button>
    </form>
  );
}
`,
        "FormBuilder.jsx": `import { useRef, useState } from "react";
import SchemaForm from "./SchemaForm";

export default function FormBuilder() {
  const [fields, setFields] = useState([]);
  const [label, setLabel] = useState("");
  const [type, setType] = useState("text");
  const [required, setRequired] = useState(false);
  const nextId = useRef(1);

  function handleSubmit(e) {
    e.preventDefault();
    if (!label.trim()) return;
    // The name comes from a counter, not from the label: labels may repeat
    setFields([...fields, { name: \`field\${nextId.current++}\`, label: label.trim(), type, required }]);
    setLabel("");
    setRequired(false);
  }

  return (
    <main className="grid gap-6 p-6 md:grid-cols-2">
      <div className="space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label>
            Field label <input value={label} onChange={(e) => setLabel(e.target.value)} className="border" />
          </label>
          <label>
            Field type{" "}
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option>text</option>
              <option>number</option>
              <option>checkbox</option>
            </select>
          </label>
          <label>
            <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} /> Required
          </label>
          <button>Add field</button>
        </form>
        <ul>
          {fields.map((field) => (
            <li key={field.name}>
              {field.label} ({field.type}){" "}
              <button aria-label={\`Remove \${field.label}\`} onClick={() => setFields(fields.filter((f) => f !== field))}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>
      <section aria-label="Preview" className="rounded-xl border">
        <SchemaForm fields={fields} />
      </section>
    </main>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "a required number of 0 counts as empty",
      files: {
        "SchemaForm.jsx": `import { useState } from "react";
export default function SchemaForm({ fields, onSubmit }) {
  const [v, setV] = useState({}), [bad, setBad] = useState({});
  const get = (f) => (f.type === "number" ? Number(v[f.name] || 0) : v[f.name] ?? (f.type === "checkbox" ? false : ""));
  const vis = fields.filter((f) => !f.showWhen || v[f.showWhen.field] === f.showWhen.equals);
  const err = (f) => { const x = get(f); if (!x) return f.required ? f.label + " is required" : null; if (x < f.min) return f.label + " must be at least " + f.min; if (x > f.max) return f.label + " must be at most " + f.max; if (x.length < f.minLength) return f.label + " needs at least " + f.minLength + " characters"; if (f.pattern && !new RegExp(f.pattern).test(x)) return f.patternMessage; return null; };
  const go = (e) => { e.preventDefault(); const b = {}; vis.forEach((f) => err(f) && (b[f.name] = true)); setBad(b); if (!Object.keys(b).length) onSubmit(Object.fromEntries(vis.map((f) => [f.name, f.type === "number" && !v[f.name] ? null : get(f)]))); };
  return (<form noValidate onSubmit={go}>{vis.map((f) => <div key={f.name}><label>{f.label}{f.type === "select" ? <select value={v[f.name] || ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })}><option />{f.options.map((o) => <option key={o}>{o}</option>)}</select> : f.type === "checkbox" ? <input type="checkbox" onChange={(e) => setV({ ...v, [f.name]: e.target.checked })} /> : <input type={f.type} value={v[f.name] || ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} />}</label>{bad[f.name] && err(f) && <p>{err(f)}</p>}</div>)}<button>Submit</button></form>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> where the line runs between the engine and the config. Conditional fields are the usual next step, so ask about them first. Zero, empty and "not visible" are three different things.`,
};
