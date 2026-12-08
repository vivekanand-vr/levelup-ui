import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-06",
  title: "Shipping address",
  difficulty: 2,
  prompt: `<p>The address lives in one state object, <code>{ name, city }</code>. Two inputs with labels <b>Name</b> and <b>City</b> edit it, and a paragraph shows <b>Ship to: Ada, Pune</b>.
While either field is empty, it shows <b>Ship to: (incomplete)</b>.</p>
<p>The starter changes the object in place, so React never re-renders and the inputs seem frozen. Update it immutably.</p>`,
  hint: [
    "<code>setForm({ ...form, name: e.target.value })</code> copies the object with one field changed.",
    'One handler for both: give the inputs <code>name="name"</code> / <code>name="city"</code> and use <code>{ ...form, [e.target.name]: e.target.value }</code>.',
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ name: "", city: "" });

  function handleName(e) {
    form.name = e.target.value;
    setForm(form);
  }
  function handleCity(e) {
    form.city = e.target.value;
    setForm(form);
  }

  const complete = form.name && form.city;
  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="flex flex-col gap-1">Name<input value={form.name} onChange={handleName} className="rounded border px-2 py-1" /></label>
      <label className="flex flex-col gap-1">City<input value={form.city} onChange={handleCity} className="rounded border px-2 py-1" /></label>
      <p>Ship to: {complete ? form.name + ", " + form.city : "(incomplete)"}</p>
    </div>
  );
}
`,
  },
  tests: `
test("typing updates the fields", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Name"), "Ada");
  await user.type(screen.getByLabelText("City"), "Pune");
  expect(screen.getByLabelText("Name")).toHaveValue("Ada");
  expect(screen.getByLabelText("City")).toHaveValue("Pune");
});
test("shows the full address once both are filled", async () => {
  render(<App />);
  expect(screen.getByText("Ship to: (incomplete)")).toBeInTheDocument();
  await user.type(screen.getByLabelText("Name"), "Ada");
  expect(screen.getByText("Ship to: (incomplete)")).toBeInTheDocument();
  await user.type(screen.getByLabelText("City"), "Pune");
  expect(screen.getByText("Ship to: Ada, Pune")).toBeInTheDocument();
});
test("editing one field keeps the other", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("City"), "Oslo");
  await user.type(screen.getByLabelText("Name"), "Liam");
  expect(screen.getByLabelText("City")).toHaveValue("Oslo");
});`,
  solutions: [
    {
      label: "spread per field",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ name: "", city: "" });
  const complete = form.name && form.city;
  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="flex flex-col gap-1">
        Name
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded border px-2 py-1" />
      </label>
      <label className="flex flex-col gap-1">
        City
        <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded border px-2 py-1" />
      </label>
      <p>Ship to: {complete ? form.name + ", " + form.city : "(incomplete)"}</p>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type Address = { name: string; city: string };

export default function App() {
  const [form, setForm] = useState<Address>({ name: "", city: "" });

  function update(field: keyof Address) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value });
  }

  const complete = form.name && form.city;
  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="flex flex-col gap-1">Name<input value={form.name} onChange={update("name")} className="rounded border px-2 py-1" /></label>
      <label className="flex flex-col gap-1">City<input value={form.city} onChange={update("city")} className="rounded border px-2 py-1" /></label>
      <p>Ship to: {complete ? form.name + ", " + form.city : "(incomplete)"}</p>
    </div>
  );
}
`,
      },
      note: '<code>{ ...form, name: … }</code> creates a new object: React sees a different value and re-renders. In TypeScript, <code>keyof Address</code> only allows <code>"name"</code> or <code>"city"</code>.',
    },
    {
      label: "one generic handler",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ name: "", city: "" });
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }
  const complete = form.name && form.city;
  return (
    <div className="space-y-3 p-6">
      <label>Name<input name="name" value={form.name} onChange={handleChange} /></label>
      <label>City<input name="city" value={form.city} onChange={handleChange} /></label>
      <p>Ship to: {complete ? form.name + ", " + form.city : "(incomplete)"}</p>
    </div>
  );
}
`,
      },
      note: "The input's <code>name</code> attribute says which field to update, and <code>[name]</code> is a computed property key. This scales to forms with many fields.",
    },
  ],
};
