import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-12",
  title: "BOSS: Checkout address form",
  difficulty: 4,
  prompt: `<p>Build the checkout address form.</p>
<ul>
<li>Text inputs labelled <b>Full name</b>, <b>Street</b>, <b>City</b> and <b>Postal code</b>; a <code>&lt;select&gt;</code> labelled <b>Country</b> with options <b>India</b> (default), <b>Sweden</b> and <b>USA</b>; a checkbox labelled <b>Save this address</b>; a button <b>Place order</b>.</li>
<li>Rules and their messages: <b>Full name is required</b>, <b>Street is required</b>, <b>City is required</b> (blank or only spaces counts as empty) and <b>Postal code must be 5 digits</b> (exactly five digits).</li>
<li>No errors show before the first submit. After a failed submit, each error appears in its own <code>role="alert"</code> element and <b>updates live</b> as the user fixes fields.</li>
<li>A valid submit replaces the form with an <code>&lt;h2&gt;</code> <b>Order confirmed</b> and the text <b>Shipping to Aarav Sharma, Mumbai, India</b> (name, city, country). If the box was ticked, also show <b>Address saved for next time</b>.</li>
</ul>`,
  hint: [
    "One state object for the fields (the checkbox uses <code>checked</code>), plus <code>submitted</code> and <code>done</code> flags.",
    "Derive <code>errors</code> with a <code>validate(values)</code> function on every render and show them when <code>submitted</code> is true.",
    "<code>/^\\d{5}$/.test(values.postal)</code> checks the postal code. If <code>done</code>, return the confirmation instead of the form.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export default function App() {
  const [values, setValues] = useState({ name: "", street: "", city: "", postal: "", country: "India", save: false });

  return (
    <form className="p-6 space-y-3 max-w-md">
      <h1 className="text-xl font-semibold">Shipping address</h1>
      <label className="block">Full name <input className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Street <input className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">City <input className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Postal code <input className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Country
        <select className="ml-2 rounded border px-2 py-1">
          <option>India</option>
          <option>Sweden</option>
          <option>USA</option>
        </select>
      </label>
      <label className="flex items-center gap-2"><input type="checkbox" /> Save this address</label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Place order</button>
    </form>
  );
}
`,
  },
  tests: `
const submit = () => user.click(screen.getByRole("button", { name: "Place order" }));
async function fill({ name = "Aarav Sharma", street = "1 MG Road", city = "Mumbai", postal = "40001" } = {}) {
  if (name) await user.type(screen.getByLabelText("Full name"), name);
  if (street) await user.type(screen.getByLabelText("Street"), street);
  if (city) await user.type(screen.getByLabelText("City"), city);
  if (postal) await user.type(screen.getByLabelText("Postal code"), postal);
}
test("no errors before the first submit", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Postal code"), "12");
  expect(screen.queryAllByRole("alert")).toHaveLength(0);
  expect(screen.getByLabelText("Country")).toHaveValue("India");
});
test("an empty submit shows all four errors", async () => {
  render(<App />);
  await submit();
  const msgs = screen.getAllByRole("alert").map((a) => a.textContent.trim());
  expect(msgs).toHaveLength(4);
  expect(msgs).toContain("Full name is required");
  expect(msgs).toContain("Street is required");
  expect(msgs).toContain("City is required");
  expect(msgs).toContain("Postal code must be 5 digits");
});
test("spaces only count as empty, and the postal code needs exactly 5 digits", async () => {
  render(<App />);
  await fill({ name: "   ", postal: "1234a" });
  await submit();
  const msgs = screen.getAllByRole("alert").map((a) => a.textContent.trim());
  expect(msgs).toHaveLength(2);
  expect(msgs).toContain("Full name is required");
  expect(msgs).toContain("Postal code must be 5 digits");
});
test("errors update live after the first submit", async () => {
  render(<App />);
  await submit();
  expect(screen.getAllByRole("alert")).toHaveLength(4);
  await user.type(screen.getByLabelText("Full name"), "Aarav Sharma");
  expect(screen.getAllByRole("alert")).toHaveLength(3);
  await user.type(screen.getByLabelText("Postal code"), "40001");
  expect(screen.getAllByRole("alert")).toHaveLength(2);
});
test("a valid submit confirms the order", async () => {
  render(<App />);
  await fill();
  await user.selectOptions(screen.getByLabelText("Country"), "Sweden");
  await submit();
  expect(screen.getByRole("heading", { level: 2, name: "Order confirmed" })).toBeInTheDocument();
  expect(screen.getByText("Shipping to Aarav Sharma, Mumbai, Sweden")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Place order" })).toBeNull();
  expect(screen.queryByText("Address saved for next time")).toBeNull();
});
test("mentions the saved address when the box was ticked", async () => {
  render(<App />);
  await fill();
  await user.click(screen.getByLabelText("Save this address"));
  await submit();
  expect(screen.getByText("Address saved for next time")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

function validate(v) {
  const errors = {};
  if (!v.name.trim()) errors.name = "Full name is required";
  if (!v.street.trim()) errors.street = "Street is required";
  if (!v.city.trim()) errors.city = "City is required";
  if (!/^\\d{5}$/.test(v.postal)) errors.postal = "Postal code must be 5 digits";
  return errors;
}

function Field({ label, name, value, onChange, error }) {
  return (
    <div>
      <label className="block text-sm font-medium">
        {label}
        <input
          name={name}
          value={value}
          onChange={onChange}
          className={"mt-1 block w-full rounded-lg border px-3 py-2 " + (error ? "border-red-500" : "border-slate-300")}
        />
      </label>
      {error && <p role="alert" className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function App() {
  const [values, setValues] = useState({ name: "", street: "", city: "", postal: "", country: "India", save: false });
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const errors = validate(values);
  const shown = submitted ? errors : {};

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setValues({ ...values, [name]: type === "checkbox" ? checked : value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length === 0) setDone(true);
  }

  if (done) {
    return (
      <div className="p-6 space-y-2">
        <h2 className="text-xl font-semibold text-green-700">Order confirmed</h2>
        <p>Shipping to {values.name.trim()}, {values.city.trim()}, {values.country}</p>
        {values.save && <p className="text-sm text-slate-500">Address saved for next time</p>}
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="p-6 space-y-3 max-w-md">
      <h1 className="text-xl font-semibold">Shipping address</h1>
      <Field label="Full name" name="name" value={values.name} onChange={handleChange} error={shown.name} />
      <Field label="Street" name="street" value={values.street} onChange={handleChange} error={shown.street} />
      <Field label="City" name="city" value={values.city} onChange={handleChange} error={shown.city} />
      <Field label="Postal code" name="postal" value={values.postal} onChange={handleChange} error={shown.postal} />
      <label className="block text-sm font-medium">
        Country
        <select name="country" value={values.country} onChange={handleChange} className="ml-2 rounded border px-2 py-1">
          <option>India</option>
          <option>Sweden</option>
          <option>USA</option>
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="save" checked={values.save} onChange={handleChange} /> Save this address
      </label>
      <button className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">Place order</button>
    </form>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type Values = { name: string; street: string; city: string; postal: string; country: string; save: boolean };
type Errors = Partial<Record<"name" | "street" | "city" | "postal", string>>;

function validate(v: Values): Errors {
  const errors: Errors = {};
  if (!v.name.trim()) errors.name = "Full name is required";
  if (!v.street.trim()) errors.street = "Street is required";
  if (!v.city.trim()) errors.city = "City is required";
  if (!/^\\d{5}$/.test(v.postal)) errors.postal = "Postal code must be 5 digits";
  return errors;
}

type FieldProps = {
  label: string;
  name: keyof Values;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
};

function Field({ label, name, value, onChange, error }: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium">
        {label}
        <input
          name={name}
          value={value}
          onChange={onChange}
          className={"mt-1 block w-full rounded-lg border px-3 py-2 " + (error ? "border-red-500" : "border-slate-300")}
        />
      </label>
      {error && <p role="alert" className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function App() {
  const [values, setValues] = useState<Values>({ name: "", street: "", city: "", postal: "", country: "India", save: false });
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const errors = validate(values);
  const shown: Errors = submitted ? errors : {};

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const target = e.target;
    const value = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value;
    setValues({ ...values, [target.name]: value });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length === 0) setDone(true);
  }

  if (done) {
    return (
      <div className="p-6 space-y-2">
        <h2 className="text-xl font-semibold text-green-700">Order confirmed</h2>
        <p>Shipping to {values.name.trim()}, {values.city.trim()}, {values.country}</p>
        {values.save && <p className="text-sm text-slate-500">Address saved for next time</p>}
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="p-6 space-y-3 max-w-md">
      <h1 className="text-xl font-semibold">Shipping address</h1>
      <Field label="Full name" name="name" value={values.name} onChange={handleChange} error={shown.name} />
      <Field label="Street" name="street" value={values.street} onChange={handleChange} error={shown.street} />
      <Field label="City" name="city" value={values.city} onChange={handleChange} error={shown.city} />
      <Field label="Postal code" name="postal" value={values.postal} onChange={handleChange} error={shown.postal} />
      <label className="block text-sm font-medium">
        Country
        <select name="country" value={values.country} onChange={handleChange} className="ml-2 rounded border px-2 py-1">
          <option>India</option>
          <option>Sweden</option>
          <option>USA</option>
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="save" checked={values.save} onChange={handleChange} /> Save this address
      </label>
      <button className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">Place order</button>
    </form>
  );
}
`,
      },
      note: "Three ideas together: <b>derived errors</b> (always in sync), a <b>submitted flag</b> that only controls visibility (so errors update live once shown), and a reusable <code>Field</code> component that pairs each input with its error. One <code>handleChange</code> covers text, select and checkbox by checking <code>type</code>.",
    },
    {
      label: "rules as data",
      files: {
        "App.jsx": `import { useState } from "react";

const RULES = [
  { field: "name", label: "Full name", test: (v) => v.trim() !== "", message: "Full name is required" },
  { field: "street", label: "Street", test: (v) => v.trim() !== "", message: "Street is required" },
  { field: "city", label: "City", test: (v) => v.trim() !== "", message: "City is required" },
  { field: "postal", label: "Postal code", test: (v) => /^\\d{5}$/.test(v), message: "Postal code must be 5 digits" },
];

export default function App() {
  const [v, setV] = useState({ name: "", street: "", city: "", postal: "", country: "India", save: false });
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const failing = RULES.filter((r) => !r.test(v[r.field]));

  if (done) {
    return (
      <div className="p-6 space-y-2">
        <h2 className="text-xl font-semibold">Order confirmed</h2>
        <p>Shipping to {v.name.trim()}, {v.city.trim()}, {v.country}</p>
        {v.save && <p>Address saved for next time</p>}
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        if (failing.length === 0) setDone(true);
      }}
      className="p-6 space-y-3 max-w-md"
    >
      {RULES.map((r) => (
        <div key={r.field}>
          <label className="block text-sm">
            {r.label}
            <input value={v[r.field]} onChange={(e) => setV({ ...v, [r.field]: e.target.value })} className="ml-2 rounded border px-2 py-1" />
          </label>
          {submitted && failing.includes(r) && <p role="alert" className="text-sm text-red-600">{r.message}</p>}
        </div>
      ))}
      <label className="block text-sm">
        Country
        <select value={v.country} onChange={(e) => setV({ ...v, country: e.target.value })} className="ml-2 rounded border px-2 py-1">
          <option>India</option>
          <option>Sweden</option>
          <option>USA</option>
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={v.save} onChange={(e) => setV({ ...v, save: e.target.checked })} /> Save this address
      </label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Place order</button>
    </form>
  );
}
`,
      },
      note: "Describing each field's label, rule and message in one array means the form, the checks and the messages are generated from a single source of truth.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [v, setV] = useState({ name: "", street: "", city: "", postal: "", country: "India", save: false });
  const [errors, setErrors] = useState([]);
  const [done, setDone] = useState(false);
  function submit(e) {
    e.preventDefault();
    const list = [];
    if (!v.name.trim()) list.push("Full name is required");
    if (!v.street.trim()) list.push("Street is required");
    if (!v.city.trim()) list.push("City is required");
    if (!/^\\d{5}$/.test(v.postal)) list.push("Postal code must be 5 digits");
    setErrors(list);
    if (!list.length) setDone(true);
  }
  if (done) return <div><h2>Order confirmed</h2><p>Shipping to {v.name}, {v.city}, {v.country}</p>{v.save && <p>Address saved for next time</p>}</div>;
  return (
    <form noValidate onSubmit={submit}>
      <label>Full name <input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></label>
      <label>Street <input value={v.street} onChange={(e) => setV({ ...v, street: e.target.value })} /></label>
      <label>City <input value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} /></label>
      <label>Postal code <input value={v.postal} onChange={(e) => setV({ ...v, postal: e.target.value })} /></label>
      <label>Country <select value={v.country} onChange={(e) => setV({ ...v, country: e.target.value })}><option>India</option><option>Sweden</option><option>USA</option></select></label>
      <label><input type="checkbox" checked={v.save} onChange={(e) => setV({ ...v, save: e.target.checked })} /> Save this address</label>
      {errors.map((m) => <p key={m} role="alert">{m}</p>)}
      <button>Place order</button>
    </form>
  );
}
`,
      },
    },
  ],
  explain:
    "The trap version stores the errors in state when you submit, so they only change on the next submit. Deriving them from the values is what makes them update live.",
};
