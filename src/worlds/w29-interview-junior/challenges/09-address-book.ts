import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-09",
  title: "Address book form and table",
  difficulty: 2,
  companies: ["Amazon", "Microsoft"],
  prompt: `<p>Build a contact form with a table below it.</p>
<ul>
<li>Fields labelled <b>Name</b>, <b>Email</b> and <b>Phone</b>, and a button <b>Add contact</b>.</li>
<li>Rules, checked when the form is submitted: name not empty (<b>Enter a name</b>), email with text, an <code>@</code> and a dot after it (<b>Enter a valid email</b>), phone of exactly 10 digits (<b>Enter a 10-digit phone number</b>).</li>
<li>Show every message next to its field and give the field <code>aria-invalid="true"</code>. Nothing is added while something is wrong.</li>
<li>A valid contact becomes a row in the table (columns Name, Email, Phone); the fields and messages are cleared.</li>
</ul>`,
  hint: [
    `Write <code>validate(values)</code> as a plain function that returns an object of messages. An empty object means everything is fine.`,
  ],
  files: {
    "App.jsx": `export default function App() {
  // TODO
  return <h1>Address book</h1>;
}
`,
  },
  tests: `
const fill = async (name, email, phone) => {
  for (const [label, value] of [["Name", name], ["Email", email], ["Phone", phone]]) {
    await user.clear(screen.getByLabelText(label));
    if (value) await user.type(screen.getByLabelText(label), value);
  }
  await user.click(screen.getByRole("button", { name: "Add contact" }));
};
const rows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell").map((c) => c.textContent));
test("adds valid contacts to the table and clears the form", async () => {
  render(<App />);
  await fill("Ana Ruiz", "ana@mail.com", "5550001111");
  await fill("Ben Okafor", "ben@work.org", "5552223333");
  expect(rows()).toEqual([["Ana Ruiz", "ana@mail.com", "5550001111"], ["Ben Okafor", "ben@work.org", "5552223333"]]);
  expect(screen.getByLabelText("Name")).toHaveValue("");
  expect(screen.getByLabelText("Phone")).toHaveValue("");
});
test("shows every problem at once and adds nothing", async () => {
  render(<App />);
  await fill("  ", "ana@mail", "55512");
  for (const m of ["Enter a name", "Enter a valid email", "Enter a 10-digit phone number"]) expect(screen.getByText(m)).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  expect(screen.queryByRole("cell", { name: "ana@mail" })).toBeNull();
});
test("messages disappear once the contact is accepted", async () => {
  render(<App />);
  await fill("Ana", "nope", "5550001111");
  expect(screen.queryByText("Enter a name")).toBeNull();
  await fill("Ana", "ana@mail.com", "5550001111");
  expect(screen.queryByText("Enter a valid email")).toBeNull();
  expect(rows()).toHaveLength(1);
});
test("a phone number with letters or 11 digits is refused", async () => {
  render(<App />);
  await fill("Ana", "ana@mail.com", "55500011112");
  expect(screen.getByText("Enter a 10-digit phone number")).toBeInTheDocument();
  await fill("Ana", "ana@mail.com", "555000111a");
  expect(screen.getByText("Enter a 10-digit phone number")).toBeInTheDocument();
});`,
  followUps: [
    {
      title: "Find a contact by phone",
      prompt: `<p>Add a search box labelled <b>Filter by phone</b>. The table shows only contacts whose number contains what was typed, and <b>No contacts found</b> when there are none.</p>`,
      tests: `
test("filters by any part of the number", async () => {
  render(<App />);
  await fill("Ana", "ana@mail.com", "5550001111");
  await fill("Ben", "ben@work.org", "5552223333");
  await user.type(screen.getByLabelText("Filter by phone"), "222");
  expect(rows().map((r) => r[0])).toEqual(["Ben"]);
  await user.type(screen.getByLabelText("Filter by phone"), "9");
  expect(screen.getByText("No contacts found")).toBeInTheDocument();
  await user.clear(screen.getByLabelText("Filter by phone"));
  expect(rows()).toHaveLength(2);
});`,
    },
  ],
  solutions: [
    {
      label: "a validate function",
      files: {
        "App.jsx": `import { useState } from "react";

const FIELDS = [
  { name: "name", label: "Name", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone", type: "tel" },
];
const EMPTY = { name: "", email: "", phone: "" };

function validate({ name, email, phone }) {
  const errors = {};
  if (!name) errors.name = "Enter a name";
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) errors.email = "Enter a valid email";
  if (!/^\\d{10}$/.test(phone)) errors.phone = "Enter a 10-digit phone number";
  return errors;
}

export default function App() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [contacts, setContacts] = useState([]);
  const [filter, setFilter] = useState("");
  const visible = contacts.filter((c) => c.phone.includes(filter.trim()));

  function handleSubmit(e) {
    e.preventDefault();
    const contact = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
    const found = validate(contact);
    setErrors(found);
    if (Object.keys(found).length) return;
    setContacts([...contacts, { id: crypto.randomUUID?.() ?? Date.now(), ...contact }]);
    setValues(EMPTY);
  }

  return (
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-xl font-bold">Address book</h1>
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        {FIELDS.map(({ name, label, type }) => (
          <div key={name}>
            <label htmlFor={name} className="block text-sm font-medium">
              {label}
            </label>
            <input
              id={name}
              type={type}
              value={values[name]}
              onChange={(e) => setValues({ ...values, [name]: e.target.value })}
              aria-invalid={!!errors[name]}
              aria-describedby={errors[name] ? \`\${name}-error\` : undefined}
              className="w-full rounded-lg border px-3 py-2 aria-invalid:border-red-600"
            />
            {errors[name] && (
              <p id={\`\${name}-error\`} className="text-sm text-red-700">
                {errors[name]}
              </p>
            )}
          </div>
        ))}
        <button className="rounded-lg bg-blue-600 px-4 py-2 text-white">Add contact</button>
      </form>

      <input
        type="search"
        aria-label="Filter by phone"
        placeholder="Filter by phone"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="w-full rounded-lg border px-3 py-2"
      />
      <table className="w-full text-left">
        <thead>
          <tr className="border-b">
            {FIELDS.map((f) => (
              <th key={f.name} className="py-2">
                {f.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((c) => (
            <tr key={c.id} className="border-b">
              <td className="py-2">{c.name}</td>
              <td>{c.email}</td>
              <td>{c.phone}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {contacts.length > 0 && visible.length === 0 && <p>No contacts found</p>}
    </main>
  );
}
`,
      },
      note: `<code>noValidate</code> turns off the browser's own bubbles, so the messages are yours and all appear together.`,
    },
  ],
  explain: `<b>What interviewers look for:</b> validation separated from rendering, and messages connected to their fields with <code>aria-describedby</code>.`,
};
