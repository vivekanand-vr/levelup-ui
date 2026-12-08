RQ.world({
  id: 5,
  title: "Forms & User Input",
  icon: "text-cursor-input",
  tagline: "Controlled inputs, one handler for many fields, submitting, validating and lifting form state up.",
  keywords: ["value + onChange", "checked", "<select>", "onSubmit", "preventDefault", "htmlFor", "validation", "FormData"],
  lesson: `
<p>Search boxes, filters, checkout pages, sign-up screens: most of a store's interface is forms. In React there are two ways to handle an input, and knowing when to use which is the core of this world.</p>

<h2>1. Controlled inputs: React owns the value</h2>
<p>A <b>controlled</b> input gets its value from state and reports every change back. The state is the single source of truth, so you can show it, validate it or transform it on every keystroke.</p>
<div data-example="controlled"></div>
<ul>
<li><code>value={name}</code>: the input always shows the state.</li>
<li><code>onChange={(e) =&gt; setName(e.target.value)}</code>: every keystroke updates the state, which re-renders the input with the new value.</li>
<li><code>e.target</code> is the input element. <code>e.target.value</code> is <b>always a string</b>, even for <code>type="number"</code>.</li>
</ul>
<div class="warn"><b>A read-only trap.</b> <code>value</code> without <code>onChange</code> freezes the input: React keeps resetting it to the state, so typing does nothing (React also logs a warning). Use <code>defaultValue</code> if you don't want React to control it.</div>
<div class="ts-note"><p>The event type is <code>React.ChangeEvent&lt;HTMLInputElement&gt;</code> (or <code>HTMLSelectElement</code>, <code>HTMLTextAreaElement</code>). Inline handlers get it inferred, so you only write it when the handler is a separate function: <code>function handle(e: React.ChangeEvent&lt;HTMLInputElement&gt;) { … }</code>.</p></div>

<h2>2. Every kind of input</h2>
<table>
<tr><th>Input</th><th>State holds</th><th>Bind with</th></tr>
<tr><td><code>&lt;input type="text"&gt;</code>, <code>&lt;textarea&gt;</code></td><td>string</td><td><code>value</code> + <code>onChange</code> reading <code>e.target.value</code></td></tr>
<tr><td><code>&lt;input type="number"&gt;</code></td><td>string (convert with <code>Number()</code> when you calculate)</td><td><code>value</code> + <code>onChange</code></td></tr>
<tr><td><code>&lt;select&gt;</code></td><td>the chosen option's <code>value</code></td><td><code>value</code> on the <code>&lt;select&gt;</code>, not <code>selected</code> on options</td></tr>
<tr><td><code>&lt;input type="checkbox"&gt;</code></td><td>boolean</td><td><code>checked</code> + <code>onChange</code> reading <code>e.target.checked</code></td></tr>
<tr><td><code>&lt;input type="radio"&gt;</code></td><td>the chosen value</td><td><code>checked={method === "card"}</code> on each radio, same <code>name</code></td></tr>
</table>
<div data-example="kinds"></div>
<div class="tip">In JSX a <code>&lt;textarea&gt;</code> takes its text from <code>value</code>, not from children, and <code>&lt;select&gt;</code> picks its option from <code>value</code>, not from <code>selected</code>.</div>

<h2>3. Labels: make inputs findable</h2>
<p>Every input needs a label. It tells screen-reader users what the field is, and clicking it focuses the input. Two ways:</p>
<ul>
<li><b>Wrap:</b> <code>&lt;label&gt;Email &lt;input /&gt;&lt;/label&gt;</code></li>
<li><b>Link with an id:</b> <code>&lt;label htmlFor="email"&gt;Email&lt;/label&gt; &lt;input id="email" /&gt;</code>. In JSX it's <code>htmlFor</code>, because <code>for</code> is a JavaScript keyword.</li>
</ul>
<p>The tests in this world find fields the way users do, by their label text. A field without a label can't be found.</p>

<h2>4. One handler for many fields</h2>
<p>With many fields, one state object plus one handler beats ten <code>useState</code> calls. Give each input a <code>name</code> that matches a key in the object:</p>
<div data-example="many"></div>
<p><code>[name]: value</code> is a <b>computed property name</b>: it sets the key whose name is stored in the variable. The spread <code>...form</code> copies the other fields, because state must be replaced, not changed in place (World 4).</p>
<div class="ts-note"><p>Type the state once: <code>type Profile = { firstName: string; lastName: string; email: string }</code> and <code>useState&lt;Profile&gt;({ … })</code>. Inside the handler, <code>e.target.name</code> is a plain string, so TypeScript is happy with <code>{ ...form, [name]: value }</code>.</p></div>

<h2>5. Submitting</h2>
<p>Put the fields in a <code>&lt;form&gt;</code> and handle <code>onSubmit</code> on the form, not <code>onClick</code> on the button. That way pressing <kbd>Enter</kbd> in a field submits too, and the browser's built-in checks (like <code>required</code>) still work.</p>
<div data-example="submit"></div>
<div class="warn"><b>Always call <code>e.preventDefault()</code>.</b> A form's default action is to send the data to the server and <b>reload the page</b>, which wipes all your React state.</div>
<p>A <code>&lt;button&gt;</code> inside a form is a submit button by default. Give other buttons <code>type="button"</code> so they don't submit by accident.</p>
<div class="ts-note"><p>The submit event is <code>React.FormEvent&lt;HTMLFormElement&gt;</code>.</p></div>

<h2>6. Validation</h2>
<p>Validation is just a function from the current values to a list of errors. Compute it on every render (it's derived data, not state) and decide <i>when</i> to show it:</p>
<div data-example="validate"></div>
<ul>
<li><b>Derive errors, don't store them.</b> <code>const errors = validate(values)</code> on every render can never go stale.</li>
<li><b>Show errors at the right time.</b> Nobody likes red text before they've typed anything. A <code>submitted</code> flag (or a <code>touched</code> flag per field, set on <code>onBlur</code>) controls visibility.</li>
<li><b>Disable the submit button</b> while the form is invalid, when that's clearer than error messages.</li>
<li><code>role="alert"</code> makes screen readers announce an error as soon as it appears.</li>
</ul>

<h2>7. Uncontrolled inputs and FormData</h2>
<p>Sometimes you don't need the value until submit. Leave the input <b>uncontrolled</b> (no <code>value</code>; <code>defaultValue</code> for a starting value) and read everything at once with <code>FormData</code>:</p>
<div data-example="formdata"></div>
<ul>
<li><code>new FormData(e.currentTarget)</code> collects every field that has a <code>name</code>.</li>
<li><code>Object.fromEntries(...)</code> turns it into a plain object. All values are strings.</li>
<li><code>e.currentTarget.reset()</code> clears the form back to its default values.</li>
</ul>
<p><b>Which one?</b> Use controlled inputs when the UI reacts while you type (live search, live totals, validation as you type). Uncontrolled is simpler for "fill in, then send" forms. World 7 adds refs, another way to read uncontrolled inputs.</p>

<h2>8. Lifting state up</h2>
<p>When two components need the same value (a filter and the list it filters), move the state to their <b>closest common parent</b> and pass it down: the value as a prop, and a function to change it.</p>
<div data-example="lift"></div>
<p><code>CategoryFilter</code> is now fully <b>controlled by its parent</b>: it shows whatever <code>value</code> it's given and asks the parent to change it through <code>onChange</code>. This is exactly how the built-in <code>&lt;input&gt;</code> works.</p>
`,
  examples: {
    controlled: `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  return (
    <div className="p-6 space-y-3 max-w-sm">
      <label className="block text-sm font-medium">
        Your name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      <p className="text-slate-600">
        You typed {name.length} characters: <b>{name.toUpperCase()}</b>
      </p>
    </div>
  );
}`,
    kinds: `import { useState } from "react";

export default function App() {
  const [qty, setQty] = useState("1");
  const [size, setSize] = useState("m");
  const [gift, setGift] = useState(false);
  const [method, setMethod] = useState("card");
  const [note, setNote] = useState("");

  return (
    <div className="p-6 space-y-3 max-w-sm text-sm">
      <label className="block">Quantity
        <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)}
          className="ml-2 w-20 rounded border px-2 py-1" />
      </label>
      <label className="block">Size
        <select value={size} onChange={(e) => setSize(e.target.value)} className="ml-2 rounded border px-2 py-1">
          <option value="s">Small</option>
          <option value="m">Medium</option>
          <option value="l">Large</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
        Gift wrap
      </label>
      <div className="flex gap-4">
        {["card", "upi"].map((m) => (
          <label key={m} className="flex items-center gap-1">
            <input type="radio" name="method" value={m} checked={method === m} onChange={(e) => setMethod(e.target.value)} />
            {m.toUpperCase()}
          </label>
        ))}
      </div>
      <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for the courier"
        className="block w-full rounded border px-2 py-1" />
      <pre className="rounded bg-slate-100 p-3">{JSON.stringify({ qty: Number(qty), size, gift, method, note }, null, 2)}</pre>
    </div>
  );
}`,
    many: `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  return (
    <div className="p-6 space-y-2 max-w-sm text-sm">
      {[["firstName", "First name"], ["lastName", "Last name"], ["email", "Email"]].map(([key, label]) => (
        <label key={key} className="block">
          {label}
          <input name={key} value={form[key]} onChange={handleChange}
            className="mt-1 block w-full rounded border border-slate-300 px-2 py-1" />
        </label>
      ))}
      <pre className="rounded bg-slate-100 p-3">{JSON.stringify(form, null, 2)}</pre>
    </div>
  );
}`,
    submit: `import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(null);

  function handleSubmit(e) {
    e.preventDefault(); // stop the page from reloading
    setSent(email);
    setEmail("");
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 flex gap-2 items-end max-w-md">
      <label className="flex-1 text-sm">
        Email
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>
      <button className="rounded-lg bg-blue-600 px-4 py-2 text-white">Subscribe</button>
      {sent && <p className="text-green-700 text-sm">Subscribed {sent}</p>}
    </form>
  );
}`,
    validate: `import { useState } from "react";

function validate({ email, password }) {
  const errors = {};
  if (!/^\\S+@\\S+\\.\\S+$/.test(email)) errors.email = "Enter a valid email";
  if (password.length < 8) errors.password = "At least 8 characters";
  return errors;
}

export default function App() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [submitted, setSubmitted] = useState(false);
  const errors = validate(values);          // derived on every render
  const show = submitted;                   // only after the first submit

  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}
      className="p-6 space-y-3 max-w-sm text-sm">
      <label className="block">Email
        <input name="email" value={values.email} onChange={change}
          className="mt-1 block w-full rounded border px-2 py-1" />
      </label>
      {show && errors.email && <p role="alert" className="text-red-600">{errors.email}</p>}
      <label className="block">Password
        <input name="password" type="password" value={values.password} onChange={change}
          className="mt-1 block w-full rounded border px-2 py-1" />
      </label>
      {show && errors.password && <p role="alert" className="text-red-600">{errors.password}</p>}
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Sign up</button>
      {submitted && Object.keys(errors).length === 0 && <p className="text-green-700">All good!</p>}
    </form>
  );
}`,
    formdata: `import { useState } from "react";

export default function App() {
  const [last, setLast] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setLast(data);
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-2 max-w-sm text-sm">
      <label className="block">Product
        <input name="product" defaultValue="AirBuds Wireless" className="mt-1 block w-full rounded border px-2 py-1" />
      </label>
      <label className="block">Rating
        <select name="rating" defaultValue="5" className="ml-2 rounded border px-2 py-1">
          {[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}
        </select>
      </label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Send</button>
      {last && <pre className="rounded bg-slate-100 p-3">{JSON.stringify(last, null, 2)}</pre>}
    </form>
  );
}`,
    lift: `import { useState } from "react";
import { products, categories } from "shopverse";

function CategoryFilter({ value, onChange }) {
  return (
    <label className="text-sm">Category
      <select value={value} onChange={(e) => onChange(e.target.value)} className="ml-2 rounded border px-2 py-1">
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}

export default function App() {
  const [category, setCategory] = useState("All");   // lives in the parent
  const shown = category === "All" ? products : products.filter((p) => p.category === category);
  return (
    <div className="p-6 space-y-3">
      <CategoryFilter value={category} onChange={setCategory} />
      <p className="text-sm text-slate-500">Showing {shown.length} products</p>
      <ul className="text-sm list-disc pl-5">{shown.slice(0, 5).map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </div>
  );
}`,
  },
  challenges: [
    {
      id: "w5-01",
      title: "Hello, whoever you are",
      difficulty: 1,
      prompt: `<p>Make the name field controlled. The input is labelled <b>Your name</b>. Below it, a paragraph greets the visitor as they type:</p>
<ul><li>empty field: <b>Hello, guest!</b></li><li>after typing Aarav: <b>Hello, Aarav!</b></li></ul>`,
      hint: ["Keep the text in state: <code>const [name, setName] = useState(\"\")</code>.", "Bind it: <code>value={name} onChange={(e) =&gt; setName(e.target.value)}</code>, then show <code>name || \"guest\"</code>."],
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Your name
        <input className="ml-2 rounded border px-2 py-1" />
      </label>
      <p>Hello, guest!</p>
    </div>
  );
}
`,
      },
      tests: `
test("greets a guest at first", () => {
  render(<App />);
  expect(screen.getByText("Hello, guest!")).toBeInTheDocument();
  expect(screen.getByLabelText("Your name")).toHaveValue("");
});
test("greets the typed name as you type", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Your name"), "Aarav");
  expect(screen.getByText("Hello, Aarav!")).toBeInTheDocument();
});
test("goes back to guest when the field is cleared", async () => {
  render(<App />);
  const input = screen.getByLabelText("Your name");
  await user.type(input, "Emma");
  await user.clear(input);
  expect(screen.getByText("Hello, guest!")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Your name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="ml-2 rounded border px-2 py-1"
        />
      </label>
      <p>Hello, {name || "guest"}!</p>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

export default function App() {
  const [name, setName] = useState<string>("");
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Your name
        <input
          value={name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
          className="ml-2 rounded border px-2 py-1"
        />
      </label>
      <p>Hello, {name || "guest"}!</p>
    </div>
  );
}
`,
          },
          note: "<code>name || \"guest\"</code> uses the empty string being falsy. The TypeScript version spells out the event type, which is normally inferred.",
        },
        {
          label: "ignore spaces",
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  const shown = name.trim() === "" ? "guest" : name.trim();
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <p>Hello, {shown}!</p>
    </div>
  );
}
`,
          },
          note: "Deriving <code>shown</code> from the state also handles someone typing only spaces.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [name] = useState("");
  return (
    <div>
      <label>Your name <input value={name} readOnly /></label>
      <p>Hello, {name || "guest"}!</p>
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w5-02",
      title: "Quantity and total",
      difficulty: 1,
      prompt: `<p>AirBuds Wireless cost <b>$99</b>. Add a number input labelled <b>Quantity</b> that starts at <b>1</b>, and a paragraph showing the total with two decimals:</p>
<ul><li>quantity 1: <b>Total: $99.00</b></li><li>quantity 3: <b>Total: $297.00</b></li><li>empty field: <b>Total: $0.00</b></li></ul>`,
      hint: ["<code>e.target.value</code> is a string even for number inputs. Keep it as a string in state.", "Convert when you calculate: <code>(Number(qty) || 0) * PRICE</code>, then <code>.toFixed(2)</code>."],
      files: {
        "App.jsx": `const PRICE = 99;

export default function App() {
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Quantity
        <input type="number" min="1" defaultValue={1} className="ml-2 w-20 rounded border px-2 py-1" />
      </label>
      <p>Total: $99.00</p>
    </div>
  );
}
`,
      },
      tests: `
test("starts at quantity 1 and $99.00", () => {
  render(<App />);
  expect(screen.getByLabelText("Quantity")).toHaveValue(1);
  expect(screen.getByText("Total: $99.00")).toBeInTheDocument();
});
test("updates the total for quantity 3", async () => {
  render(<App />);
  const input = screen.getByLabelText("Quantity");
  await user.clear(input);
  await user.type(input, "3");
  expect(screen.getByText("Total: $297.00")).toBeInTheDocument();
});
test("an empty field means $0.00", async () => {
  render(<App />);
  await user.clear(screen.getByLabelText("Quantity"));
  expect(screen.getByText("Total: $0.00")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

const PRICE = 99;

export default function App() {
  const [qty, setQty] = useState("1");
  const total = (Number(qty) || 0) * PRICE;
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Quantity
        <input
          type="number"
          min="1"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="ml-2 w-20 rounded border px-2 py-1"
        />
      </label>
      <p>Total: \${total.toFixed(2)}</p>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

const PRICE = 99;

export default function App() {
  const [qty, setQty] = useState<string>("1");
  const total: number = (Number(qty) || 0) * PRICE;
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Quantity
        <input
          type="number"
          min="1"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="ml-2 w-20 rounded border px-2 py-1"
        />
      </label>
      <p>Total: \${total.toFixed(2)}</p>
    </div>
  );
}
`,
          },
          note: "Keeping the raw string lets the field be empty while the user types. <code>Number(\"\")</code> is 0, and <code>|| 0</code> also catches <code>NaN</code>.",
        },
        {
          label: "parse with a fallback",
          files: {
            "App.jsx": `import { useState } from "react";

const PRICE = 99;

export default function App() {
  const [qty, setQty] = useState("1");
  const n = parseInt(qty, 10);
  const total = Number.isNaN(n) ? 0 : n * PRICE;
  return (
    <div className="p-6 space-y-2">
      <label className="block">
        Quantity
        <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} className="ml-2 w-20 rounded border px-2 py-1" />
      </label>
      <p>Total: \${total.toFixed(2)}</p>
    </div>
  );
}
`,
          },
          note: "<code>parseInt</code> also drops decimals, which suits a quantity.",
        },
      ],
    },
    {
      id: "w5-03",
      title: "Shipping options",
      difficulty: 2,
      prompt: `<p>Build the shipping picker:</p>
<ul>
<li>a <code>&lt;select&gt;</code> labelled <b>Shipping</b> with two options: <b>Standard</b> (value <code>standard</code>, costs $4.99) and <b>Express</b> (value <code>express</code>, costs $14.99). Standard is selected at first.</li>
<li>a checkbox labelled <b>Gift wrap</b> that adds $2.00, unchecked at first.</li>
<li>a paragraph <b>Shipping cost: $4.99</b> that always shows the current total.</li>
</ul>`,
      hint: ["Two pieces of state: the option (string) and gift wrap (boolean).", "For the checkbox use <code>checked</code> and <code>e.target.checked</code>, not <code>value</code>."],
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Shipping
        <select className="ml-2 rounded border px-2 py-1">
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" />
        Gift wrap
      </label>
      <p>Shipping cost: $4.99</p>
    </div>
  );
}
`,
      },
      tests: `
test("standard shipping is the default", () => {
  render(<App />);
  expect(screen.getByLabelText("Shipping")).toHaveValue("standard");
  expect(screen.getByLabelText("Gift wrap")).not.toBeChecked();
  expect(screen.getByText("Shipping cost: $4.99")).toBeInTheDocument();
});
test("express costs $14.99", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Shipping"), "express");
  expect(screen.getByText("Shipping cost: $14.99")).toBeInTheDocument();
});
test("gift wrap adds $2.00", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Shipping"), "express");
  await user.click(screen.getByLabelText("Gift wrap"));
  expect(screen.getByLabelText("Gift wrap")).toBeChecked();
  expect(screen.getByText("Shipping cost: $16.99")).toBeInTheDocument();
  await user.click(screen.getByLabelText("Gift wrap"));
  expect(screen.getByText("Shipping cost: $14.99")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

const RATES = { standard: 4.99, express: 14.99 };

export default function App() {
  const [option, setOption] = useState("standard");
  const [gift, setGift] = useState(false);
  const cost = RATES[option] + (gift ? 2 : 0);
  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Shipping
        <select value={option} onChange={(e) => setOption(e.target.value)} className="ml-2 rounded border px-2 py-1">
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
        Gift wrap
      </label>
      <p>Shipping cost: \${cost.toFixed(2)}</p>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

type Option = "standard" | "express";
const RATES: Record<Option, number> = { standard: 4.99, express: 14.99 };

export default function App() {
  const [option, setOption] = useState<Option>("standard");
  const [gift, setGift] = useState<boolean>(false);
  const cost = RATES[option] + (gift ? 2 : 0);
  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Shipping
        <select
          value={option}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setOption(e.target.value as Option)}
          className="ml-2 rounded border px-2 py-1"
        >
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
        Gift wrap
      </label>
      <p>Shipping cost: \${cost.toFixed(2)}</p>
    </div>
  );
}
`,
          },
          note: "A lookup object (<code>RATES</code>) keeps prices out of the JSX. In TypeScript a union type <code>\"standard\" | \"express\"</code> limits the state to valid options; <code>as Option</code> tells TypeScript the select's string is one of them.",
        },
        {
          label: "options from data",
          files: {
            "App.jsx": `import { useState } from "react";

const OPTIONS = [
  { value: "standard", label: "Standard", price: 4.99 },
  { value: "express", label: "Express", price: 14.99 },
];

export default function App() {
  const [option, setOption] = useState("standard");
  const [gift, setGift] = useState(false);
  const base = OPTIONS.find((o) => o.value === option).price;
  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Shipping
        <select value={option} onChange={(e) => setOption(e.target.value)} className="ml-2 rounded border px-2 py-1">
          {OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={gift} onChange={() => setGift(!gift)} />
        Gift wrap
      </label>
      <p>Shipping cost: \${(base + (gift ? 2 : 0)).toFixed(2)}</p>
    </div>
  );
}
`,
          },
          note: "Generating the options from an array means adding a third shipping method is a one-line change.",
        },
      ],
    },
    {
      id: "w5-04",
      title: "Pick a payment method",
      difficulty: 1,
      prompt: `<p>Show three radio buttons labelled <b>Card</b>, <b>UPI</b> and <b>PayPal</b> (all with the same <code>name</code>). Card is chosen at first. A paragraph says <b>Paying with Card</b>, and updates when another method is picked.</p>`,
      hint: "One state value; each radio gets <code>checked={method === \"UPI\"}</code> and an <code>onChange</code> that sets it.",
      files: {
        "App.jsx": `const METHODS = ["Card", "UPI", "PayPal"];

export default function App() {
  return (
    <fieldset className="p-6 space-y-2">
      <legend className="font-semibold">Payment</legend>
      {METHODS.map((m) => (
        <label key={m} className="flex items-center gap-2">
          <input type="radio" name="payment" value={m} />
          {m}
        </label>
      ))}
      <p>Paying with Card</p>
    </fieldset>
  );
}
`,
      },
      tests: `
test("Card is chosen at first", () => {
  render(<App />);
  expect(screen.getByLabelText("Card")).toBeChecked();
  expect(screen.getByText("Paying with Card")).toBeInTheDocument();
});
test("choosing UPI updates the text", async () => {
  render(<App />);
  await user.click(screen.getByLabelText("UPI"));
  expect(screen.getByLabelText("UPI")).toBeChecked();
  expect(screen.getByLabelText("Card")).not.toBeChecked();
  expect(screen.getByText("Paying with UPI")).toBeInTheDocument();
});
test("choosing PayPal updates the text", async () => {
  render(<App />);
  await user.click(screen.getByLabelText("PayPal"));
  expect(screen.getByText("Paying with PayPal")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

const METHODS = ["Card", "UPI", "PayPal"];

export default function App() {
  const [method, setMethod] = useState("Card");
  return (
    <fieldset className="p-6 space-y-2">
      <legend className="font-semibold">Payment</legend>
      {METHODS.map((m) => (
        <label key={m} className="flex items-center gap-2">
          <input
            type="radio"
            name="payment"
            value={m}
            checked={method === m}
            onChange={(e) => setMethod(e.target.value)}
          />
          {m}
        </label>
      ))}
      <p>Paying with {method}</p>
    </fieldset>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

const METHODS = ["Card", "UPI", "PayPal"] as const;
type Method = (typeof METHODS)[number];

export default function App() {
  const [method, setMethod] = useState<Method>("Card");
  return (
    <fieldset className="p-6 space-y-2">
      <legend className="font-semibold">Payment</legend>
      {METHODS.map((m) => (
        <label key={m} className="flex items-center gap-2">
          <input type="radio" name="payment" value={m} checked={method === m} onChange={() => setMethod(m)} />
          {m}
        </label>
      ))}
      <p>Paying with {method}</p>
    </fieldset>
  );
}
`,
          },
          note: "Radios are controlled through <code>checked</code>, one comparison per radio. In TypeScript, <code>as const</code> plus <code>(typeof METHODS)[number]</code> turns the array into the type <code>\"Card\" | \"UPI\" | \"PayPal\"</code>.",
        },
        {
          label: "set from the loop variable",
          files: {
            "App.jsx": `import { useState } from "react";

const METHODS = ["Card", "UPI", "PayPal"];

export default function App() {
  const [method, setMethod] = useState("Card");
  return (
    <fieldset className="p-6 space-y-2">
      <legend className="font-semibold">Payment</legend>
      {METHODS.map((m) => (
        <label key={m} className="flex items-center gap-2">
          <input type="radio" name="payment" checked={method === m} onChange={() => setMethod(m)} />
          {m}
        </label>
      ))}
      <p>Paying with {method}</p>
    </fieldset>
  );
}
`,
          },
          note: "The handler can close over <code>m</code> instead of reading <code>e.target.value</code>.",
        },
      ],
    },
    {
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
    },
    {
      id: "w5-06",
      title: "Subscribe to the newsletter",
      difficulty: 2,
      prompt: `<p>Build a newsletter form: an input labelled <b>Email</b> and a button <b>Subscribe</b>, inside a <code>&lt;form&gt;</code>.</p>
<ul>
<li>Submitting (clicking the button <b>or</b> pressing Enter in the field) must not reload the page.</li>
<li>After submitting, show a paragraph with <code>role="status"</code> saying <b>Thanks! We'll write to x@example.com</b> (with the email that was entered), and clear the input.</li>
</ul>`,
      hint: ["Handle <code>onSubmit</code> on the form, not <code>onClick</code> on the button: Enter only submits real forms.", "Start the handler with <code>e.preventDefault()</code>. Save the email for the message before clearing the field."],
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  return (
    <div className="p-6 space-y-3 max-w-md">
      <label className="block">
        Email
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <button
        onClick={() => setMessage("Thanks! We'll write to " + email)}
        className="rounded bg-blue-600 px-4 py-2 text-white"
      >
        Subscribe
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
`,
      },
      tests: `
test("clicking Subscribe shows the thank-you message", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Email"), "aarav@example.com");
  await user.click(screen.getByRole("button", { name: "Subscribe" }));
  expect(screen.getByRole("status")).toHaveTextContent("Thanks! We'll write to aarav@example.com");
});
test("pressing Enter in the field also submits", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Email"), "emma@example.com{Enter}");
  expect(screen.getByRole("status")).toHaveTextContent("Thanks! We'll write to emma@example.com");
});
test("the input is cleared after submitting", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Email"), "liam@example.com{Enter}");
  expect(screen.getByLabelText("Email")).toHaveValue("");
});
test("submitting does not reload the page (preventDefault)", () => {
  render(<App />);
  const form = screen.getByRole("button", { name: "Subscribe" }).closest("form");
  expect(form).not.toBeNull();
  const notPrevented = fireEvent.submit(form);
  expect(notPrevented).toBe(false);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setMessage("Thanks! We'll write to " + email);
    setEmail("");
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-3 max-w-md">
      <label className="block">
        Email
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Subscribe</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("Thanks! We'll write to " + email);
    setEmail("");
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-3 max-w-md">
      <label className="block">
        Email
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Subscribe</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
`,
          },
          note: "The message is built from <code>email</code> before <code>setEmail(\"\")</code>; state updates don't change the variable in this render anyway, so the order is safe.",
        },
        {
          label: "store the subscribed email",
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(null);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubscribed(email);
        setEmail("");
      }}
      className="p-6 space-y-3 max-w-md"
    >
      <label className="block">
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white">Subscribe</button>
      {subscribed && <p role="status">Thanks! We'll write to {subscribed}</p>}
    </form>
  );
}
`,
          },
          note: "Storing the data (the address) instead of the finished sentence keeps text decisions in the JSX.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  return (
    <form onSubmit={() => { setMessage("Thanks! We'll write to " + email); setEmail(""); }}>
      <label>Email <input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <button>Subscribe</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w5-07",
      title: "Sign-up validation",
      difficulty: 3,
      prompt: `<p>The sign-up form has fields labelled <b>Email</b> and <b>Password</b> (type password) and a button <b>Create account</b>. Validate on submit:</p>
<ul>
<li>the email must match <code>/^\\S+@\\S+\\.\\S+$/</code>, otherwise show <b>Enter a valid email</b></li>
<li>the password must be at least 8 characters, otherwise show <b>Password must be at least 8 characters</b></li>
</ul>
<p>Show each error in its own element with <code>role="alert"</code>. No errors are visible before the first submit. When both fields are valid, submitting shows <b>Account created</b> (and no errors).</p>`,
      hint: ["Write <code>validate(values)</code> that returns an object of messages, and call it on every render.", "Keep a <code>submitted</code> flag in state and only render the errors when it's true.", "On submit: <code>setSubmitted(true)</code>; if <code>validate</code> returns no errors, also set a <code>created</code> flag."],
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
          note: "Errors are <b>derived</b> from the values on every render, so they can never disagree with what's in the fields. Only the decision to <i>show</i> them is state. <code>Partial&lt;Record&lt;keyof Values, string&gt;&gt;</code> means \"maybe a message for each field\".",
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
          note: "Here even \"account created\" is derived. The catch: editing the form after a successful submit can make the success message disappear again, which may or may not be what you want.",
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
    },
    {
      id: "w5-08",
      title: "Apply a coupon",
      difficulty: 2,
      prompt: `<p>An input labelled <b>Coupon code</b> and a button <b>Apply</b>. The button is <b>disabled</b> until the code has at least 4 characters (spaces at the ends don't count). Clicking it shows <b>Coupon SAVE10 applied</b>, with the code trimmed and in capitals.</p>`,
      hint: ["<code>disabled={code.trim().length &lt; 4}</code>", "Store the applied code in its own state and render the message from it."],
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  return (
    <div className="p-6 space-y-3">
      <label className="block">Coupon code <input value={code} onChange={(e) => setCode(e.target.value)} className="ml-2 rounded border px-2 py-1" /></label>
      <button onClick={() => setApplied(code)} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-40">Apply</button>
      {applied && <p>Coupon {applied} applied</p>}
    </div>
  );
}
`,
      },
      tests: `
const btn = () => screen.getByRole("button", { name: "Apply" });
test("Apply is disabled while the field is empty", () => {
  render(<App />);
  expect(btn()).toBeDisabled();
});
test("needs at least 4 characters, not counting spaces", async () => {
  render(<App />);
  const input = screen.getByLabelText("Coupon code");
  await user.type(input, "  sa  ");
  expect(btn()).toBeDisabled();
  await user.clear(input);
  await user.type(input, "save");
  expect(btn()).toBeEnabled();
});
test("applies the trimmed code in capitals", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Coupon code"), " save10 ");
  await user.click(btn());
  expect(screen.getByText("Coupon SAVE10 applied")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  const clean = code.trim().toUpperCase();
  return (
    <div className="p-6 space-y-3">
      <label className="block">Coupon code <input value={code} onChange={(e) => setCode(e.target.value)} className="ml-2 rounded border px-2 py-1" /></label>
      <button
        disabled={clean.length < 4}
        onClick={() => setApplied(clean)}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-40"
      >
        Apply
      </button>
      {applied && <p>Coupon {applied} applied</p>}
    </div>
  );
}
`,
          },
          note: "<code>clean</code> is derived once and used for both the rule and the result, so they can't disagree. <code>disabled:opacity-40</code> is the Tailwind variant for the disabled state.",
        },
        {
          label: "as a form",
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  const valid = code.trim().length >= 4;
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (valid) setApplied(code.trim().toUpperCase()); }}
      className="p-6 space-y-3"
    >
      <label className="block">Coupon code <input value={code} onChange={(e) => setCode(e.target.value)} className="ml-2 rounded border px-2 py-1" /></label>
      <button disabled={!valid} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-40">Apply</button>
      {applied && <p>Coupon {applied} applied</p>}
    </form>
  );
}
`,
          },
          note: "As a form, Enter applies the coupon too. The <code>if (valid)</code> guard matters: Enter can submit even when the button is disabled in some browsers.",
        },
      ],
    },
    {
      id: "w5-09",
      title: "Live product search",
      difficulty: 2,
      prompt: `<p>Import <code>products</code> from <code>"shopverse"</code>. Show an input labelled <b>Search products</b> and a list (<code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> per product name) that filters <b>as you type</b>: keep products whose name contains the text, ignoring upper/lower case.</p>
<p>When nothing matches, show <b>No products match</b> instead of the list.</p>`,
      hint: ["Filtering is derived data: <code>products.filter((p) =&gt; p.name.toLowerCase().includes(query.toLowerCase()))</code> on every render.", "No extra state is needed for the results."],
      files: {
        "App.jsx": `import { products } from "shopverse";

export default function App() {
  return (
    <div className="p-6 space-y-3">
      <label className="block">Search products <input className="ml-2 rounded border px-2 py-1" /></label>
      <ul className="list-disc pl-5">
        {products.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
      },
      tests: `
test("shows every product at first", () => {
  render(<App />);
  expect(screen.getAllByRole("listitem")).toHaveLength(24);
});
test("filters as you type, ignoring case", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search products"), "NOVA");
  const items = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(items).toEqual(["Nova X1 Smartphone", "Nova X1 Pro"]);
});
test("shows a message when nothing matches", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search products"), "zzz");
  expect(screen.getByText("No products match")).toBeInTheDocument();
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const results = products.filter((p) => p.name.toLowerCase().includes(q));

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      {results.length === 0 ? (
        <p className="text-slate-500">No products match</p>
      ) : (
        <ul className="list-disc pl-5">
          {results.map((p) => <li key={p.id}>{p.name}</li>)}
        </ul>
      )}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";
import { products } from "shopverse";

type Product = { id: number; name: string };

export default function App() {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const results: Product[] = products.filter((p: Product) => p.name.toLowerCase().includes(q));

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      {results.length === 0 ? (
        <p className="text-slate-500">No products match</p>
      ) : (
        <ul className="list-disc pl-5">
          {results.map((p) => <li key={p.id}>{p.name}</li>)}
        </ul>
      )}
    </div>
  );
}
`,
          },
          note: "The results are computed from <code>query</code> during render. Storing them in a second state would mean keeping two things in sync by hand, which is a classic source of bugs.",
        },
        {
          label: "early return for the empty case",
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

function Results({ items }) {
  if (items.length === 0) return <p>No products match</p>;
  return <ul className="list-disc pl-5">{items.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;
}

export default function App() {
  const [query, setQuery] = useState("");
  const results = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="p-6 space-y-3">
      <label className="block">Search products <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" /></label>
      <Results items={results} />
    </div>
  );
}
`,
          },
          note: "Splitting the results into their own component keeps the conditional out of the main JSX.",
        },
      ],
    },
    {
      id: "w5-10",
      title: "Lift the filter up",
      difficulty: 3,
      prompt: `<p><code>CategoryFilter.jsx</code> keeps its own state, so <code>App</code> never learns which category was picked. Lift the state up:</p>
<ul>
<li><code>CategoryFilter</code> receives <code>value</code> and <code>onChange</code> props. It renders a <code>&lt;select&gt;</code> labelled <b>Category</b> with the option <b>All</b> followed by every category from <code>shopverse</code>. It shows <code>value</code> and calls <code>onChange</code> with the chosen <b>category name</b> (a string, not the event).</li>
<li><code>App</code> owns the state (start with <b>All</b>), shows <b>Showing 24 products</b> and a list item per matching product name.</li>
</ul>`,
      hint: ["Delete the <code>useState</code> in CategoryFilter and use the props instead.", "<code>onChange={(e) =&gt; onChange(e.target.value)}</code>", "In App: <code>&lt;CategoryFilter value={category} onChange={setCategory} /&gt;</code>"],
      files: {
        "App.jsx": `import { products } from "shopverse";
import CategoryFilter from "./CategoryFilter";

export default function App() {
  return (
    <div className="p-6 space-y-3">
      <CategoryFilter />
      <p>Showing {products.length} products</p>
      <ul className="list-disc pl-5">
        {products.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
        "CategoryFilter.jsx": `import { useState } from "react";
import { categories } from "shopverse";

export default function CategoryFilter() {
  const [value, setValue] = useState("All");
  return (
    <label className="block">
      Category
      <select value={value} onChange={(e) => setValue(e.target.value)} className="ml-2 rounded border px-2 py-1">
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
`,
      },
      tests: `
import CategoryFilter from "./CategoryFilter";
test("CategoryFilter shows the value it is given", () => {
  render(<CategoryFilter value="Phones" onChange={() => {}} />);
  expect(screen.getByLabelText("Category")).toHaveValue("Phones");
});
test("CategoryFilter reports the chosen category name", async () => {
  const onChange = fn();
  render(<CategoryFilter value="Phones" onChange={onChange} />);
  await user.selectOptions(screen.getByLabelText("Category"), "Audio");
  expect(onChange).toHaveBeenCalledWith("Audio");
  expect(screen.getByLabelText("Category")).toHaveValue("Phones");
});
test("App filters the list", async () => {
  render(<App />);
  expect(screen.getByText("Showing 24 products")).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText("Category"), "Audio");
  expect(screen.getByText("Showing 4 products")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  await user.selectOptions(screen.getByLabelText("Category"), "All");
  expect(screen.getAllByRole("listitem")).toHaveLength(24);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";
import CategoryFilter from "./CategoryFilter";

export default function App() {
  const [category, setCategory] = useState("All");
  const shown = category === "All" ? products : products.filter((p) => p.category === category);
  return (
    <div className="p-6 space-y-3">
      <CategoryFilter value={category} onChange={setCategory} />
      <p>Showing {shown.length} products</p>
      <ul className="list-disc pl-5">
        {shown.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
            "CategoryFilter.jsx": `import { categories } from "shopverse";

export default function CategoryFilter({ value, onChange }) {
  return (
    <label className="block">
      Category
      <select value={value} onChange={(e) => onChange(e.target.value)} className="ml-2 rounded border px-2 py-1">
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";
import { products } from "shopverse";
import CategoryFilter from "./CategoryFilter";

type Product = { id: number; name: string; category: string };

export default function App() {
  const [category, setCategory] = useState<string>("All");
  const shown: Product[] = category === "All" ? products : products.filter((p: Product) => p.category === category);
  return (
    <div className="p-6 space-y-3">
      <CategoryFilter value={category} onChange={setCategory} />
      <p>Showing {shown.length} products</p>
      <ul className="list-disc pl-5">
        {shown.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
            "CategoryFilter.tsx": `import { categories } from "shopverse";

type Props = { value: string; onChange: (category: string) => void };

export default function CategoryFilter({ value, onChange }: Props) {
  return (
    <label className="block">
      Category
      <select value={value} onChange={(e) => onChange(e.target.value)} className="ml-2 rounded border px-2 py-1">
        <option>All</option>
        {categories.map((c: string) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
`,
          },
          note: "<code>setCategory</code> already has the shape <code>(value) =&gt; void</code>, so it can be passed straight in as <code>onChange</code>. In TypeScript the prop type <code>(category: string) =&gt; void</code> documents that contract.",
        },
      ],
      traps: [
        {
          files: {
            "CategoryFilter.jsx": `import { categories } from "shopverse";

export default function CategoryFilter({ value, onChange }) {
  return (
    <label className="block">
      Category
      <select value={value} onChange={onChange}>
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w5-11",
      title: "Feedback with FormData",
      difficulty: 2,
      prompt: `<p>Finish the exported <code>FeedbackForm</code> component. It's <b>uncontrolled</b>: no state for the fields.</p>
<ul>
<li>a <code>&lt;textarea&gt;</code> labelled <b>Message</b> with <code>name="message"</code></li>
<li>a <code>&lt;select&gt;</code> labelled <b>Rating</b> with <code>name="rating"</code>, options 5 to 1, defaulting to <b>5</b></li>
<li>a button <b>Send</b></li>
</ul>
<p>On submit: prevent the reload, call the <code>onSend</code> prop with an object of the form's values, for example <code>{ message: "Great service", rating: "4" }</code>, then reset the form.</p>`,
      hint: ["<code>const data = Object.fromEntries(new FormData(e.currentTarget));</code>", "Then <code>onSend(data)</code> and <code>e.currentTarget.reset()</code>."],
      files: {
        "App.jsx": `export function FeedbackForm({ onSend }) {
  return (
    <form className="p-6 space-y-3 max-w-sm">
      <label className="block">
        Message
        <textarea name="message" className="mt-1 block w-full rounded border px-2 py-1" />
      </label>
      <label className="block">
        Rating
        <select name="rating" defaultValue="5" className="ml-2 rounded border px-2 py-1">
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={String(n)}>{n}</option>)}
        </select>
      </label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Send</button>
    </form>
  );
}

export default function App() {
  return <FeedbackForm onSend={(data) => console.log("sent", data)} />;
}
`,
      },
      tests: `
test("sends the form values", async () => {
  const onSend = fn();
  render(<mod.FeedbackForm onSend={onSend} />);
  await user.type(screen.getByLabelText("Message"), "Great service");
  await user.selectOptions(screen.getByLabelText("Rating"), "4");
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(onSend).toHaveBeenCalledTimes(1);
  expect(onSend).toHaveBeenCalledWith({ message: "Great service", rating: "4" });
});
test("resets the form after sending", async () => {
  render(<mod.FeedbackForm onSend={fn()} />);
  await user.type(screen.getByLabelText("Message"), "Fast delivery");
  await user.selectOptions(screen.getByLabelText("Rating"), "2");
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(screen.getByLabelText("Message")).toHaveValue("");
  expect(screen.getByLabelText("Rating")).toHaveValue("5");
});
test("does not reload the page", () => {
  render(<mod.FeedbackForm onSend={fn()} />);
  const form = screen.getByRole("button", { name: "Send" }).closest("form");
  expect(fireEvent.submit(form)).toBe(false);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export function FeedbackForm({ onSend }) {
  function handleSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    onSend(data);
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-3 max-w-sm">
      <label className="block">
        Message
        <textarea name="message" className="mt-1 block w-full rounded border px-2 py-1" />
      </label>
      <label className="block">
        Rating
        <select name="rating" defaultValue="5" className="ml-2 rounded border px-2 py-1">
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={String(n)}>{n}</option>)}
        </select>
      </label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Send</button>
    </form>
  );
}

export default function App() {
  return <FeedbackForm onSend={(data) => console.log("sent", data)} />;
}
`,
          },
          ts: {
            "App.tsx": `type Feedback = { message: string; rating: string };

export function FeedbackForm({ onSend }: { onSend: (data: Feedback) => void }) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Feedback;
    onSend(data);
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-3 max-w-sm">
      <label className="block">
        Message
        <textarea name="message" className="mt-1 block w-full rounded border px-2 py-1" />
      </label>
      <label className="block">
        Rating
        <select name="rating" defaultValue="5" className="ml-2 rounded border px-2 py-1">
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={String(n)}>{n}</option>)}
        </select>
      </label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Send</button>
    </form>
  );
}

export default function App() {
  return <FeedbackForm onSend={(data) => console.log("sent", data)} />;
}
`,
          },
          note: "No state at all: the browser keeps the values and <code>FormData</code> reads them on submit. Use <code>e.currentTarget</code> (the form the handler is on), not <code>e.target</code>. FormData values are <code>FormDataEntryValue</code> in TypeScript, hence the <code>as Feedback</code> cast.",
        },
        {
          label: "controlled instead",
          files: {
            "App.jsx": `import { useState } from "react";

export function FeedbackForm({ onSend }) {
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState("5");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend({ message, rating });
        setMessage("");
        setRating("5");
      }}
      className="p-6 space-y-3 max-w-sm"
    >
      <label className="block">
        Message
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1 block w-full rounded border px-2 py-1" />
      </label>
      <label className="block">
        Rating
        <select value={rating} onChange={(e) => setRating(e.target.value)} className="ml-2 rounded border px-2 py-1">
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={String(n)}>{n}</option>)}
        </select>
      </label>
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Send</button>
    </form>
  );
}

export default function App() {
  return <FeedbackForm onSend={(data) => console.log("sent", data)} />;
}
`,
          },
          note: "Same behaviour with controlled fields: more code, but you could now show a live character count or validate while typing.",
        },
      ],
    },
    {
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
      hint: ["One state object for the fields (the checkbox uses <code>checked</code>), plus <code>submitted</code> and <code>done</code> flags.", "Derive <code>errors</code> with a <code>validate(values)</code> function on every render and show them when <code>submitted</code> is true.", "<code>/^\\d{5}$/.test(values.postal)</code> checks the postal code. If <code>done</code>, return the confirmation instead of the form."],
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
      explain: "The trap version stores the errors in state when you submit, so they only change on the next submit. Deriving them from the values is what makes them update live.",
    },
  ],
});
