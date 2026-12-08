import type { Challenge } from "../../types";

export const challenge: Challenge = {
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
};
