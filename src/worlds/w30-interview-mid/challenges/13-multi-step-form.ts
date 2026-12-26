import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-13",
  title: "Multi-step form",
  difficulty: 3,
  companies: ["Stripe", "Microsoft"],
  prompt: `<p>45 minutes in the real round. Build a sign-up in three steps.</p>
<ul>
<li>Headings: <b>Step 1 of 3: You</b> (fields <b>Name</b>, <b>Email</b>), <b>Step 2 of 3: Address</b> (<b>Street</b>, <b>City</b>), <b>Step 3 of 3: Confirm</b> (shows every value).</li>
<li><b>Next</b> checks the current step only. An empty field shows <b>Name is required</b> (and so on for the others); an email without <code>@</code> shows <b>Enter a valid email</b>.</li>
<li><b>Back</b> (from step 2 on) never checks and never loses what was typed.</li>
<li><b>Submit</b> on step 3 calls <code>saveProfile(values)</code> from <code>api.js</code>. Meanwhile the button reads <b>Submitting...</b> and is disabled, as is Back.</li>
<li>Success shows <b>Welcome, Ana!</b> instead of the form. Failure shows <b>Something went wrong. Please try again.</b> in a <code>role="alert"</code> and keeps everything.</li>
</ul>`,
  hint: [`Describe the steps as data (title, fields). Next, Back, validation and rendering can then be written once.`],
  files: {
    "App.jsx": `import { saveProfile } from "./api";

export default function App() {
  // TODO
  return <h1>Step 1 of 3: You</h1>;
}
`,
    "api.js": `// The pretend server. Tests change these settings.
export const server = { delay: 800, fail: false, saved: [] };

export async function saveProfile(values) {
  const { delay, fail } = server;
  await new Promise((resolve) => setTimeout(resolve, delay));
  if (fail) throw new Error("500");
  server.saved.push(values);
}
`,
  },
  tests: `
import { server } from "./api";
const press = (name) => user.click(screen.getByRole("button", { name }));
const fill = async (label, text) => { const el = screen.getByLabelText(label); await user.clear(el); if (text) await user.type(el, text); };
const heading = (name) => screen.getByRole("heading", { name });
const begin = (over) => { localStorage.clear(); Object.assign(server, { delay: 15, fail: false, saved: [] }, over); return render(<App />); };
const toConfirm = async () => { await fill("Name", "Ana"); await fill("Email", "ana@mail.com"); await press("Next"); await fill("Street", "1 Hill Road"); await fill("City", "Lisbon"); await press("Next"); };
test("checks only the current step", async () => {
  begin();
  await fill("Email", "ana");
  await press("Next");
  expect(screen.getByText("Name is required")).toBeInTheDocument();
  expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
  expect(heading("Step 1 of 3: You")).toBeInTheDocument();
  await fill("Name", "Ana");
  await fill("Email", "ana@mail.com");
  await press("Next");
  expect(heading("Step 2 of 3: Address")).toBeInTheDocument();
  expect(screen.queryByText("Street is required")).toBeNull();
});
test("Back keeps what was typed, and does not check", async () => {
  begin();
  expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
  await fill("Name", "Ana");
  await fill("Email", "ana@mail.com");
  await press("Next");
  await fill("Street", "1 Hill Road");
  await press("Back");
  expect(screen.getByLabelText("Name")).toHaveValue("Ana");
  await press("Next");
  expect(screen.getByLabelText("Street")).toHaveValue("1 Hill Road");
});
test("confirms and submits", async () => {
  begin({ delay: 80 });
  await toConfirm();
  expect(heading("Step 3 of 3: Confirm")).toBeInTheDocument();
  for (const v of ["Ana", "ana@mail.com", "1 Hill Road", "Lisbon"]) expect(screen.getByText(v)).toBeInTheDocument();
  await press("Submit");
  expect(screen.getByRole("button", { name: "Submitting..." })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
  expect(await screen.findByText("Welcome, Ana!")).toBeInTheDocument();
  expect(server.saved).toEqual([{ name: "Ana", email: "ana@mail.com", street: "1 Hill Road", city: "Lisbon" }]);
});
test("a failure keeps everything and can be tried again", async () => {
  begin({ fail: true });
  await toConfirm();
  await press("Submit");
  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Please try again.");
  server.fail = false;
  await press("Submit");
  expect(await screen.findByText("Welcome, Ana!")).toBeInTheDocument();
});`,
  followUps: [
    {
      title: "Come back later",
      prompt: `<p>Save the step and the values in <code>localStorage</code> under <code>signup-draft</code>, so a reload continues at the same place. Remove the draft after a successful submit.</p>`,
      tests: `
test("a reload continues at the same step", async () => {
  const { unmount } = begin();
  await fill("Name", "Ana");
  await fill("Email", "ana@mail.com");
  await press("Next");
  await fill("Street", "1 Hill Road");
  unmount();
  render(<App />);
  expect(heading("Step 2 of 3: Address")).toBeInTheDocument();
  expect(screen.getByLabelText("Street")).toHaveValue("1 Hill Road");
  await fill("City", "Lisbon");
  await press("Next");
  await press("Submit");
  await screen.findByText("Welcome, Ana!");
  await waitFor(() => expect(localStorage.getItem("signup-draft")).toBeNull());
});`,
    },
  ],
  solutions: [
    {
      label: "steps as data, a reducer for the state",
      files: {
        "App.jsx": `import { useEffect, useReducer } from "react";
import { saveProfile } from "./api";

const STEPS = [
  { title: "You", fields: ["name", "email"] },
  { title: "Address", fields: ["street", "city"] },
  { title: "Confirm", fields: [] },
];
const LABELS = { name: "Name", email: "Email", street: "Street", city: "City" };
const EMPTY = { name: "", email: "", street: "", city: "" };
const DRAFT = "signup-draft";

function validate(values, fields) {
  const errors = {};
  for (const field of fields) {
    if (!values[field].trim()) errors[field] = \`\${LABELS[field]} is required\`;
    else if (field === "email" && !values.email.includes("@")) errors.email = "Enter a valid email";
  }
  return errors;
}

function reducer(state, action) {
  switch (action.type) {
    case "changed":
      return { ...state, values: { ...state.values, [action.field]: action.value } };
    case "next": {
      const errors = validate(state.values, STEPS[state.step].fields);
      return Object.keys(errors).length ? { ...state, errors } : { ...state, errors: {}, step: state.step + 1 };
    }
    case "back":
      return { ...state, errors: {}, status: "editing", step: state.step - 1 };
    case "status":
      return { ...state, status: action.status };
  }
  throw new Error(\`Unknown action: \${action.type}\`);
}

function init() {
  let draft = null;
  try {
    draft = JSON.parse(localStorage.getItem(DRAFT));
  } catch {
    // a damaged draft: start again
  }
  return { step: draft?.step ?? 0, values: { ...EMPTY, ...draft?.values }, errors: {}, status: "editing" };
}

export default function App() {
  const [{ step, values, errors, status }, dispatch] = useReducer(reducer, null, init);
  const { title, fields } = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const submitting = status === "submitting";

  useEffect(() => {
    if (status === "done") localStorage.removeItem(DRAFT);
    else localStorage.setItem(DRAFT, JSON.stringify({ step, values }));
  }, [status, step, values]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isLast) return dispatch({ type: "next" });
    dispatch({ type: "status", status: "submitting" });
    try {
      await saveProfile(values);
      dispatch({ type: "status", status: "done" });
    } catch {
      dispatch({ type: "status", status: "failed" });
    }
  }

  if (status === "done") return <p className="p-6 text-xl font-bold">Welcome, {values.name}!</p>;
  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-bold">
        Step {step + 1} of {STEPS.length}: {title}
      </h1>
      {fields.map((field) => (
        <div key={field}>
          <label htmlFor={field}>{LABELS[field]}</label>
          <input
            id={field}
            value={values[field]}
            onChange={(e) => dispatch({ type: "changed", field, value: e.target.value })}
            aria-invalid={!!errors[field]}
            aria-describedby={\`\${field}-error\`}
            className="w-full rounded-lg border px-3 py-2 aria-invalid:border-red-600"
          />
          <p id={\`\${field}-error\`} className="text-sm text-red-700">
            {errors[field]}
          </p>
        </div>
      ))}
      {isLast && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4">
          {Object.keys(LABELS).map((field) => (
            <div key={field} className="contents">
              <dt className="text-slate-500">{LABELS[field]}</dt>
              <dd>{values[field]}</dd>
            </div>
          ))}
        </dl>
      )}
      {status === "failed" && <p role="alert">Something went wrong. Please try again.</p>}
      <div className="flex gap-2">
        {step > 0 && (
          <button type="button" disabled={submitting} onClick={() => dispatch({ type: "back" })} className="rounded border px-4 py-2">
            Back
          </button>
        )}
        <button disabled={submitting} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
          {!isLast ? "Next" : submitting ? "Submitting..." : "Submit"}
        </button>
      </div>
    </form>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "Next checks nothing",
      files: {
        "App.jsx": `import { useState } from "react";
import { saveProfile } from "./api";
export default function App() {
  const [s, setS] = useState(0);
  const [v, setV] = useState({ name: "", email: "", street: "", city: "" });
  const f = [["Name", "name"], ["Email", "email"], ["Street", "street"], ["City", "city"]].slice(s * 2, s * 2 + 2);
  return (<><h1>Step {s + 1} of 3: {["You", "Address", "Confirm"][s]}</h1>{f.map(([l, k]) => <label key={k}>{l}<input value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></label>)}{s > 0 && <button onClick={() => setS(s - 1)}>Back</button>}<button onClick={() => (s < 2 ? setS(s + 1) : saveProfile(v))}>{s < 2 ? "Next" : "Submit"}</button></>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the reported follow-ups were "why a reducer instead of several states?" and "what if there are many steps?". Steps as data answers the second: a new step is one more entry in the array.`,
};
