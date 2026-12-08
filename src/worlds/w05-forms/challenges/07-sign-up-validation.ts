import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-07",
  title: "Sign-up validation",
  difficulty: 3,
  prompt: `<p>The sign-up form has fields labelled <b>Email</b> and <b>Password</b> (type password) and a button <b>Create account</b>. Validate on submit:</p>
<ul>
<li>the email must match <code>/^\\S+@\\S+\\.\\S+$/</code>, otherwise show <b>Enter a valid email</b></li>
<li>the password must be at least 8 characters, otherwise show <b>Password must be at least 8 characters</b></li>
</ul>
<p>Show each error in its own element with <code>role="alert"</code>. No errors are visible before the first submit. When both fields are valid, submitting shows <b>Account created</b> (and no errors).</p>`,
  hint: [
    "Write <code>validate(values)</code> that returns an object of messages, and call it on every render.",
    "Keep a <code>submitted</code> flag in state and only render the errors when it's true.",
    "On submit: <code>setSubmitted(true)</code>; if <code>validate</code> returns no errors, also set a <code>created</code> flag.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export default function App() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [created, setCreated] = useState(false);
  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  function handleSubmit(e) {
    e.preventDefault();
    setCreated(true);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="p-6 space-y-3 max-w-sm">
      <label className="block">Email <input name="email" value={values.email} onChange={change} className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Password <input name="password" type="password" value={values.password} onChange={change} className="ml-2 rounded border px-2 py-1" /></label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Create account</button>
      {created && <p>Account created</p>}
    </form>
  );
}
`,
  },
  tests: `
const submit = () => user.click(screen.getByRole("button", { name: "Create account" }));
test("no errors before the first submit", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Email"), "abc");
  expect(screen.queryAllByRole("alert")).toHaveLength(0);
});
test("submitting an empty form shows both errors", async () => {
  render(<App />);
  await submit();
  const alerts = screen.getAllByRole("alert").map((a) => a.textContent.trim());
  expect(alerts).toContain("Enter a valid email");
  expect(alerts).toContain("Password must be at least 8 characters");
  expect(screen.queryByText("Account created")).toBeNull();
});
test("a valid email with a short password shows only the password error", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Email"), "aarav@example.com");
  await user.type(screen.getByLabelText("Password"), "short");
  await submit();
  expect(screen.getAllByRole("alert")).toHaveLength(1);
  expect(screen.getByRole("alert")).toHaveTextContent("Password must be at least 8 characters");
});
test("valid input creates the account", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Email"), "aarav@example.com");
  await user.type(screen.getByLabelText("Password"), "supersecret");
  await submit();
  expect(screen.getByText("Account created")).toBeInTheDocument();
  expect(screen.queryAllByRole("alert")).toHaveLength(0);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

function validate({ email, password }) {
  const errors = {};
  if (!/^\\S+@\\S+\\.\\S+$/.test(email)) errors.email = "Enter a valid email";
  if (password.length < 8) errors.password = "Password must be at least 8 characters";
  return errors;
}

export default function App() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [submitted, setSubmitted] = useState(false);
  const [created, setCreated] = useState(false);
  const errors = validate(values);
  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    setCreated(Object.keys(errors).length === 0);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="p-6 space-y-3 max-w-sm">
      <label className="block">Email <input name="email" value={values.email} onChange={change} className="ml-2 rounded border px-2 py-1" /></label>
      {submitted && errors.email && <p role="alert" className="text-sm text-red-600">{errors.email}</p>}
      <label className="block">Password <input name="password" type="password" value={values.password} onChange={change} className="ml-2 rounded border px-2 py-1" /></label>
      {submitted && errors.password && <p role="alert" className="text-sm text-red-600">{errors.password}</p>}
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Create account</button>
      {created && <p className="text-green-700">Account created</p>}
    </form>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type Values = { email: string; password: string };
type Errors = Partial<Record<keyof Values, string>>;

function validate({ email, password }: Values): Errors {
  const errors: Errors = {};
  if (!/^\\S+@\\S+\\.\\S+$/.test(email)) errors.email = "Enter a valid email";
  if (password.length < 8) errors.password = "Password must be at least 8 characters";
  return errors;
}

export default function App() {
  const [values, setValues] = useState<Values>({ email: "", password: "" });
  const [submitted, setSubmitted] = useState(false);
  const [created, setCreated] = useState(false);
  const errors = validate(values);
  const change = (e: React.ChangeEvent<HTMLInputElement>) => setValues({ ...values, [e.target.name]: e.target.value });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setCreated(Object.keys(errors).length === 0);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="p-6 space-y-3 max-w-sm">
      <label className="block">Email <input name="email" value={values.email} onChange={change} className="ml-2 rounded border px-2 py-1" /></label>
      {submitted && errors.email && <p role="alert" className="text-sm text-red-600">{errors.email}</p>}
      <label className="block">Password <input name="password" type="password" value={values.password} onChange={change} className="ml-2 rounded border px-2 py-1" /></label>
      {submitted && errors.password && <p role="alert" className="text-sm text-red-600">{errors.password}</p>}
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Create account</button>
      {created && <p className="text-green-700">Account created</p>}
    </form>
  );
}
`,
      },
      note: 'Errors are <b>derived</b> from the values on every render, so they can never disagree with what\'s in the fields. Only the decision to <i>show</i> them is state. <code>Partial&lt;Record&lt;keyof Values, string&gt;&gt;</code> means "maybe a message for each field".',
    },
    {
      label: "errors as an array",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const errors = [
    !/^\\S+@\\S+\\.\\S+$/.test(email) && "Enter a valid email",
    password.length < 8 && "Password must be at least 8 characters",
  ].filter(Boolean);

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="p-6 space-y-3 max-w-sm">
      <label className="block">Email <input value={email} onChange={(e) => setEmail(e.target.value)} className="ml-2 rounded border px-2 py-1" /></label>
      <label className="block">Password <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="ml-2 rounded border px-2 py-1" /></label>
      {submitted && errors.map((msg) => <p key={msg} role="alert" className="text-sm text-red-600">{msg}</p>)}
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Create account</button>
      {submitted && errors.length === 0 && <p className="text-green-700">Account created</p>}
    </form>
  );
}
`,
      },
      note: 'Here even "account created" is derived. The catch: editing the form after a successful submit can make the success message disappear again, which may or may not be what you want.',
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const bad = !email.includes("@");
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
      <label>Email <input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Password <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {submitted && bad && <p role="alert">Enter a valid email</p>}
      <button>Create account</button>
      {submitted && !bad && <p>Account created</p>}
    </form>
  );
}
`,
      },
    },
  ],
};
