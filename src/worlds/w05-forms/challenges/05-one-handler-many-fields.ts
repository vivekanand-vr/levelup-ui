import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-05",
  title: "One handler, many fields",
  difficulty: 2,
  prompt: `<p>The profile form has three inputs labelled <b>First name</b>, <b>Last name</b> and <b>Email</b>. Keep all three in <b>one state object</b>, updated by <b>one</b> change handler. Give the inputs the <code>name</code> attributes <code>firstName</code>, <code>lastName</code> and <code>email</code>.</p>
<p>Below the form, a paragraph shows <b>Summary: Aarav Sharma (aarav@example.com)</b> built from the three values.</p>`,
  hint: ["<code>const { name, value } = e.target;</code>", "<code>setForm({ ...form, [name]: value })</code>"],
  files: {
    "App.jsx": `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });

  return (
    <div className="p-6 space-y-2 max-w-sm">
      <label className="block">First name <input className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Last name <input className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Email <input className="ml-2 rounded border px-2 py-1" /></label>
      <p>Summary: </p>
    </div>
  );
}
`,
  },
  tests: `
test("each input has the right name attribute", () => {
  render(<App />);
  expect(screen.getByLabelText("First name")).toHaveAttribute("name", "firstName");
  expect(screen.getByLabelText("Last name")).toHaveAttribute("name", "lastName");
  expect(screen.getByLabelText("Email")).toHaveAttribute("name", "email");
});
test("the summary combines all three fields", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("First name"), "Aarav");
  await user.type(screen.getByLabelText("Last name"), "Sharma");
  await user.type(screen.getByLabelText("Email"), "aarav@example.com");
  expect(screen.getByText("Summary: Aarav Sharma (aarav@example.com)")).toBeInTheDocument();
});
test("editing one field keeps the others", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("First name"), "Emma");
  await user.type(screen.getByLabelText("Email"), "emma@example.com");
  expect(screen.getByLabelText("First name")).toHaveValue("Emma");
  expect(screen.getByText(/Summary: Emma/)).toHaveTextContent("(emma@example.com)");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  return (
    <div className="p-6 space-y-2 max-w-sm">
      <label className="block">First name <input name="firstName" value={form.firstName} onChange={handleChange} className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Last name <input name="lastName" value={form.lastName} onChange={handleChange} className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Email <input name="email" value={form.email} onChange={handleChange} className="ml-2 rounded border px-2 py-1" /></label>
      <p>Summary: {form.firstName} {form.lastName} ({form.email})</p>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type Profile = { firstName: string; lastName: string; email: string };

export default function App() {
  const [form, setForm] = useState<Profile>({ firstName: "", lastName: "", email: "" });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  return (
    <div className="p-6 space-y-2 max-w-sm">
      <label className="block">First name <input name="firstName" value={form.firstName} onChange={handleChange} className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Last name <input name="lastName" value={form.lastName} onChange={handleChange} className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Email <input name="email" value={form.email} onChange={handleChange} className="ml-2 rounded border px-2 py-1" /></label>
      <p>Summary: {form.firstName} {form.lastName} ({form.email})</p>
    </div>
  );
}
`,
      },
      note: "The <code>name</code> attribute does double duty: it identifies the field in the handler, and it's what <code>FormData</code> uses later.",
    },
    {
      label: "fields from a config array",
      files: {
        "App.jsx": `import { useState } from "react";

const FIELDS = [
  { name: "firstName", label: "First name" },
  { name: "lastName", label: "Last name" },
  { name: "email", label: "Email" },
];

export default function App() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div className="p-6 space-y-2 max-w-sm">
      {FIELDS.map((f) => (
        <label key={f.name} className="block">
          {f.label} <input name={f.name} value={form[f.name]} onChange={handleChange} className="ml-2 rounded border px-2 py-1" />
        </label>
      ))}
      <p>Summary: {form.firstName} {form.lastName} ({form.email})</p>
    </div>
  );
}
`,
      },
      note: "The updater form <code>setForm((f) =&gt; …)</code> always starts from the latest state, which is the safer habit.",
    },
  ],
};
