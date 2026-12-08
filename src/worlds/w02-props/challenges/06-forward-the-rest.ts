import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-06",
  title: "Forward the rest",
  difficulty: 2,
  prompt: `<p>Write the exported <code>Field</code> component. It takes a <code>label</code> prop and forwards <b>every other prop</b> to an <code>&lt;input&gt;</code>. Render the input inside a <code>&lt;label&gt;</code> together with the label text, so the input is labelled.</p>
<p>In <code>App</code>, render a field labelled <b>Email</b> with <code>type="email"</code> and the placeholder <b>you@example.com</b>.</p>`,
  hint: [
    "<code>function Field({ label, ...rest })</code> collects the other props in <code>rest</code>.",
    "<code>&lt;label&gt;{label}&lt;input {...rest} /&gt;&lt;/label&gt;</code>",
  ],
  files: {
    "App.jsx": `export function Field({ label }) {
  return (
    <label>
      {label}
      <input />
    </label>
  );
}

export default function App() {
  return (
    <form className="max-w-sm p-6">
      <Field label="Email" />
    </form>
  );
}
`,
  },
  tests: `
import { Field } from "./App";
test("App renders an Email field with type and placeholder", () => {
  render(<App />);
  const input = screen.getByLabelText("Email");
  expect(input).toHaveAttribute("type", "email");
  expect(input).toHaveAttribute("placeholder", "you@example.com");
});
test("forwards any attribute to the input", () => {
  render(<Field label="Quantity" type="number" min={1} disabled name="qty" />);
  const input = screen.getByLabelText("Quantity");
  expect(input).toHaveAttribute("type", "number");
  expect(input).toHaveAttribute("min", "1");
  expect(input).toHaveAttribute("name", "qty");
  expect(input).toBeDisabled();
});
test("forwards event handlers too", async () => {
  const onChange = fn();
  render(<Field label="Coupon" onChange={onChange} />);
  await user.type(screen.getByLabelText("Coupon"), "AB");
  expect(onChange).toHaveBeenCalledTimes(2);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export function Field({ label, ...rest }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      <input {...rest} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}

export default function App() {
  return (
    <form className="max-w-sm p-6">
      <Field label="Email" type="email" placeholder="you@example.com" />
    </form>
  );
}
`,
      },
      ts: {
        "App.tsx": `type FieldProps = React.ComponentProps<"input"> & { label: string };

export function Field({ label, ...rest }: FieldProps) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      <input {...rest} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}

export default function App() {
  return (
    <form className="max-w-sm p-6">
      <Field label="Email" type="email" placeholder="you@example.com" />
    </form>
  );
}
`,
      },
      note: "Where you put <code>{...rest}</code> matters: props written after it win. Here our <code>className</code> comes last, so callers can't override it. Put <code>{...rest}</code> last if they should be able to.",
    },
    {
      label: "label with htmlFor",
      files: {
        "App.jsx": `export function Field({ label, id, ...rest }) {
  const inputId = id || "field-" + label.toLowerCase().replace(/\\s+/g, "-");
  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="block text-sm font-medium">{label}</label>
      <input id={inputId} {...rest} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </div>
  );
}

export default function App() {
  return (
    <form className="max-w-sm p-6">
      <Field label="Email" type="email" placeholder="you@example.com" />
    </form>
  );
}
`,
      },
      note: "A separate <code>&lt;label htmlFor&gt;</code> linked to the input's <code>id</code> also labels it. World 5 shows <code>useId</code>, which generates unique ids for this.",
    },
  ],
};
