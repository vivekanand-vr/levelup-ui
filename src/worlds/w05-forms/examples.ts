import type { Examples } from "../types";

export const examples: Examples = {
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
};
