import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 5
export const challenge: Challenge = {
  id: "w13-05",
  title: "BOSS: Checkout wizard",
  difficulty: 4,
  prompt: `<p>Build a three-step checkout in <code>App.jsx</code>. The current step is shown in an <code>&lt;h2&gt;</code>: <b>Step 1 of 3: Address</b>, <b>Step 2 of 3: Shipping</b>, <b>Step 3 of 3: Review</b>.</p>
<ul>
<li><b>Step 1:</b> inputs labelled <b>Full name</b> and <b>City</b>. <b>Next</b> only continues when both are filled in (spaces alone don't count); otherwise show <b>Please fill in all fields.</b> in a <code>role="alert"</code> element.</li>
<li><b>Step 2:</b> two radio buttons whose labels start with <b>Standard</b> and <b>Express</b> (for example "Standard ($4.99)"), none selected at first. <b>Next</b> without a choice shows <b>Please choose a shipping method.</b> in a <code>role="alert"</code>. A <b>Back</b> button returns to step 1 with the values still filled in.</li>
<li><b>Step 3:</b> shows the name, the city and the chosen method (<b>Standard</b> or <b>Express</b>), with <b>Back</b> and <b>Place order</b> buttons.</li>
<li><b>Place order</b> replaces the wizard with <b>Thank you, {name}!</b></li>
<li>The error message disappears when you move to another step.</li>
</ul>`,
  hint: [
    "Keep everything in <code>App</code>: <code>step</code> (0, 1, 2), one <code>form</code> object <code>{ name, city, shipping }</code>, an <code>error</code> string and a <code>done</code> flag. Values survive Back because they never live in the step's own state.",
    "<code>next()</code> validates the current step, sets the error or moves on. Check with <code>.trim()</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export default function App() {
  const [step, setStep] = useState(0);
  // TODO: form values, validation errors, the three steps, Back/Next, Place order
  return (
    <main className="mx-auto max-w-md p-6">
      <h2 className="text-xl font-semibold">Step 1 of 3: Address</h2>
      <button onClick={() => setStep(step + 1)}>Next</button>
    </main>
  );
}
`,
  },
  tests: `
const heading = () => screen.getByRole("heading", { level: 2 });
async function fillAddress(name = "Ada Lovelace", city = "London") {
  await user.type(screen.getByLabelText("Full name"), name);
  await user.type(screen.getByLabelText("City"), city);
  await user.click(screen.getByRole("button", { name: "Next" }));
}
test("step 1 requires both fields", async () => {
  render(<App />);
  expect(heading()).toHaveTextContent("Step 1 of 3: Address");
  await user.type(screen.getByLabelText("Full name"), "Ada");
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Please fill in all fields.");
  expect(heading()).toHaveTextContent("Step 1 of 3: Address");
});
test("spaces alone don't count as filled in", async () => {
  render(<App />);
  await fillAddress("   ", "   ");
  expect(screen.getByRole("alert")).toHaveTextContent("Please fill in all fields.");
});
test("a valid address moves to step 2 and clears the error", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Next" }));
  await fillAddress();
  expect(heading()).toHaveTextContent("Step 2 of 3: Shipping");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("radio", { name: /^Standard/ })).not.toBeChecked();
  expect(screen.getByRole("radio", { name: /^Express/ })).not.toBeChecked();
});
test("step 2 requires a shipping method", async () => {
  render(<App />);
  await fillAddress();
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Please choose a shipping method.");
});
test("Back keeps what was typed", async () => {
  render(<App />);
  await fillAddress();
  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(heading()).toHaveTextContent("Step 1 of 3: Address");
  expect(screen.getByLabelText("Full name")).toHaveValue("Ada Lovelace");
  expect(screen.getByLabelText("City")).toHaveValue("London");
});
test("review shows the choices, and Place order says thank you", async () => {
  render(<App />);
  await fillAddress();
  await user.click(screen.getByRole("radio", { name: /^Express/ }));
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(heading()).toHaveTextContent("Step 3 of 3: Review");
  const main = document.body;
  expect(main).toHaveTextContent("Ada Lovelace");
  expect(main).toHaveTextContent("London");
  expect(main).toHaveTextContent("Express");
  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByRole("radio", { name: /^Express/ })).toBeChecked();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(screen.getByText("Thank you, Ada Lovelace!")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "one form object in App",
      files: {
        "App.jsx": `import { useState } from "react";

const STEPS = ["Address", "Shipping", "Review"];
const SHIPPING = {
  standard: { label: "Standard", price: "$4.99" },
  express: { label: "Express", price: "$14.99" },
};

export default function App() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: "", city: "", shipping: "" });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function next() {
    if (step === 0 && (!form.name.trim() || !form.city.trim())) return setError("Please fill in all fields.");
    if (step === 1 && !form.shipping) return setError("Please choose a shipping method.");
    setError("");
    setStep(step + 1);
  }
  function back() {
    setError("");
    setStep(step - 1);
  }

  if (done) {
    return (
      <main className="mx-auto max-w-md p-6">
        <p role="status" className="rounded-xl bg-green-50 p-6 text-center text-lg font-semibold text-green-800">
          Thank you, {form.name}!
        </p>
      </main>
    );
  }

  const input = "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2";
  return (
    <main className="mx-auto max-w-md space-y-5 p-6">
      <h2 className="text-xl font-semibold">
        Step {step + 1} of 3: {STEPS[step]}
      </h2>
      <div className="h-1.5 rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-blue-600" style={{ width: ((step + 1) / 3) * 100 + "%" }} />
      </div>

      {step === 0 && (
        <div className="space-y-3">
          <div>
            <label htmlFor="name" className="text-sm font-medium">Full name</label>
            <input id="name" value={form.name} onChange={update("name")} className={input} />
          </div>
          <div>
            <label htmlFor="city" className="text-sm font-medium">City</label>
            <input id="city" value={form.city} onChange={update("city")} className={input} />
          </div>
        </div>
      )}

      {step === 1 && (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">Shipping method</legend>
          {Object.entries(SHIPPING).map(([value, option]) => (
            <label key={value} className="flex items-center gap-3 rounded-lg border p-3">
              <input type="radio" name="shipping" value={value} checked={form.shipping === value} onChange={update("shipping")} />
              {option.label} ({option.price})
            </label>
          ))}
        </fieldset>
      )}

      {step === 2 && (
        <dl className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-4 text-sm">
          <dt className="text-slate-500">Name</dt>
          <dd className="col-span-2">{form.name}</dd>
          <dt className="text-slate-500">City</dt>
          <dd className="col-span-2">{form.city}</dd>
          <dt className="text-slate-500">Shipping</dt>
          <dd className="col-span-2">{SHIPPING[form.shipping].label}</dd>
        </dl>
      )}

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-between">
        {step > 0 ? <button onClick={back} className="rounded-lg border px-4 py-2">Back</button> : <span />}
        {step < 2 ? (
          <button onClick={next} className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white">Next</button>
        ) : (
          <button onClick={() => setDone(true)} className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white">Place order</button>
        )}
      </div>
    </main>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState, type ChangeEvent } from "react";

const STEPS = ["Address", "Shipping", "Review"] as const;
type ShippingKey = "standard" | "express";
const SHIPPING: Record<ShippingKey, { label: string; price: string }> = {
  standard: { label: "Standard", price: "$4.99" },
  express: { label: "Express", price: "$14.99" },
};
type Form = { name: string; city: string; shipping: ShippingKey | "" };

export default function App() {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [form, setForm] = useState<Form>({ name: "", city: "", shipping: "" });
  const [error, setError] = useState<string>("");
  const [done, setDone] = useState<boolean>(false);

  const update = (field: keyof Form) => (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value });

  function next() {
    if (step === 0 && (!form.name.trim() || !form.city.trim())) return setError("Please fill in all fields.");
    if (step === 1 && !form.shipping) return setError("Please choose a shipping method.");
    setError("");
    setStep((step + 1) as 1 | 2);
  }
  function back() {
    setError("");
    setStep((step - 1) as 0 | 1);
  }

  if (done) return <p role="status" className="p-6 text-lg font-semibold">Thank you, {form.name}!</p>;

  return (
    <main className="mx-auto max-w-md space-y-5 p-6">
      <h2 className="text-xl font-semibold">
        Step {step + 1} of 3: {STEPS[step]}
      </h2>
      {step === 0 && (
        <div className="space-y-3">
          <label htmlFor="name" className="block text-sm font-medium">Full name</label>
          <input id="name" value={form.name} onChange={update("name")} className="w-full rounded-lg border px-3 py-2" />
          <label htmlFor="city" className="block text-sm font-medium">City</label>
          <input id="city" value={form.city} onChange={update("city")} className="w-full rounded-lg border px-3 py-2" />
        </div>
      )}
      {step === 1 && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Shipping method</legend>
          {(Object.keys(SHIPPING) as ShippingKey[]).map((key) => (
            <label key={key} className="flex items-center gap-3 rounded-lg border p-3">
              <input type="radio" name="shipping" value={key} checked={form.shipping === key} onChange={update("shipping")} />
              {SHIPPING[key].label} ({SHIPPING[key].price})
            </label>
          ))}
        </fieldset>
      )}
      {step === 2 && form.shipping && (
        <dl className="text-sm">
          <dt>Name</dt>
          <dd>{form.name}</dd>
          <dt>City</dt>
          <dd>{form.city}</dd>
          <dt>Shipping</dt>
          <dd>{SHIPPING[form.shipping].label}</dd>
        </dl>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-between">
        {step > 0 ? <button onClick={back}>Back</button> : <span />}
        {step < 2 ? <button onClick={next}>Next</button> : <button onClick={() => setDone(true)}>Place order</button>}
      </div>
    </main>
  );
}
`,
      },
      note: "Each step's inputs unmount when you leave the step, but the values live in <code>App</code>, so Back shows them again. <code>update(field)</code> returns a handler, which keeps the JSX short.",
    },
    {
      label: "useReducer state machine",
      files: {
        "App.jsx": `import { useReducer } from "react";

const TITLES = ["Address", "Shipping", "Review"];
const initial = { step: 0, values: { name: "", city: "", shipping: "" }, error: "", done: false };

function validate(step, v) {
  if (step === 0 && (!v.name.trim() || !v.city.trim())) return "Please fill in all fields.";
  if (step === 1 && !v.shipping) return "Please choose a shipping method.";
  return "";
}

function reducer(state, action) {
  switch (action.type) {
    case "change":
      return { ...state, values: { ...state.values, [action.field]: action.value } };
    case "next": {
      const error = validate(state.step, state.values);
      return error ? { ...state, error } : { ...state, error: "", step: state.step + 1 };
    }
    case "back":
      return { ...state, error: "", step: state.step - 1 };
    case "submit":
      return { ...state, done: true };
    default:
      return state;
  }
}

export default function App() {
  const [{ step, values, error, done }, dispatch] = useReducer(reducer, initial);
  const field = (name) => ({
    id: name,
    value: values[name],
    onChange: (e) => dispatch({ type: "change", field: name, value: e.target.value }),
  });

  if (done) return <p>Thank you, {values.name}!</p>;

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h2 className="text-xl font-semibold">
        Step {step + 1} of 3: {TITLES[step]}
      </h2>
      {step === 0 && (
        <>
          <label htmlFor="name">Full name</label>
          <input {...field("name")} />
          <label htmlFor="city">City</label>
          <input {...field("city")} />
        </>
      )}
      {step === 1 &&
        ["Standard", "Express"].map((label) => (
          <label key={label} className="block">
            <input
              type="radio"
              name="shipping"
              checked={values.shipping === label}
              onChange={() => dispatch({ type: "change", field: "shipping", value: label })}
            />{" "}
            {label}
          </label>
        ))}
      {step === 2 && (
        <ul>
          <li>{values.name}</li>
          <li>{values.city}</li>
          <li>{values.shipping}</li>
        </ul>
      )}
      {error && <p role="alert">{error}</p>}
      {step > 0 && <button onClick={() => dispatch({ type: "back" })}>Back</button>}
      {step < 2 ? (
        <button onClick={() => dispatch({ type: "next" })}>Next</button>
      ) : (
        <button onClick={() => dispatch({ type: "submit" })}>Place order</button>
      )}
    </main>
  );
}
`,
      },
      note: 'A reducer makes the rules explicit: "next" either sets an error or advances, and nothing else can change the step. The <code>validate</code> function is plain JavaScript, easy to test on its own.',
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
function Address({ onNext }) {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  return (
    <div>
      <label htmlFor="n">Full name</label><input id="n" value={name} onChange={(e) => setName(e.target.value)} />
      <label htmlFor="c">City</label><input id="c" value={city} onChange={(e) => setCity(e.target.value)} />
      {error && <p role="alert">{error}</p>}
      <button onClick={() => (name.trim() && city.trim() ? onNext({ name, city }) : setError("Please fill in all fields."))}>Next</button>
    </div>
  );
}
export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({});
  const [shipping, setShipping] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  if (done) return <p>Thank you, {data.name}!</p>;
  return (
    <main>
      <h2>Step {step + 1} of 3: {["Address", "Shipping", "Review"][step]}</h2>
      {step === 0 && <Address onNext={(d) => { setData(d); setStep(1); }} />}
      {step === 1 && (
        <div>
          <label><input type="radio" checked={shipping === "Standard"} onChange={() => setShipping("Standard")} />Standard</label>
          <label><input type="radio" checked={shipping === "Express"} onChange={() => setShipping("Express")} />Express</label>
          {error && <p role="alert">{error}</p>}
          <button onClick={() => setStep(0)}>Back</button>
          <button onClick={() => (shipping ? (setError(""), setStep(2)) : setError("Please choose a shipping method."))}>Next</button>
        </div>
      )}
      {step === 2 && (
        <div>
          <p>{data.name} {data.city} {shipping}</p>
          <button onClick={() => setStep(1)}>Back</button>
          <button onClick={() => setDone(true)}>Place order</button>
        </div>
      )}
    </main>
  );
}
`,
      },
    },
  ],
  explain:
    "The trap keeps the address in the step component's own state. It works going forward, but pressing Back remounts the step and the typed values are lost. State that must outlive a component belongs in its parent.",
};
