import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-02",
  title: "Say hello",
  difficulty: 1,
  prompt: `<p>Add a text field with the label <b>Your name</b> (a real <code>&lt;label&gt;</code> connected to the input). Below it, a paragraph greets the person: <b>Hello, Ada!</b></p>
<p>When the field is empty (or only spaces) the paragraph says <b>Hello, stranger!</b> Make it a controlled input: its <code>value</code> comes from state.</p>`,
  hint: [
    '<code>&lt;label htmlFor="name"&gt;Your name&lt;/label&gt;</code> plus <code>&lt;input id="name" … /&gt;</code> connects them.',
    "<code>value={name} onChange={(e) =&gt; setName(e.target.value)}</code>",
    '<code>name.trim() || "stranger"</code>',
  ],
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="space-y-2 p-6">
      <input className="rounded border px-2 py-1" />
      <p>Hello, stranger!</p>
    </div>
  );
}
`,
  },
  tests: `
test("greets a stranger at first", () => {
  render(<App />);
  expect(screen.getByText("Hello, stranger!")).toBeInTheDocument();
});
test("the field has the label Your name", () => {
  render(<App />);
  expect(screen.getByLabelText("Your name")).toBeInTheDocument();
});
test("greets by name as you type", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Your name"), "Ada");
  expect(screen.getByLabelText("Your name")).toHaveValue("Ada");
  expect(screen.getByText("Hello, Ada!")).toBeInTheDocument();
});
test("back to stranger when cleared or only spaces", async () => {
  render(<App />);
  const input = screen.getByLabelText("Your name");
  await user.type(input, "Ada");
  await user.clear(input);
  await user.type(input, "   ");
  expect(screen.getByText("Hello, stranger!")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  return (
    <div className="space-y-2 p-6">
      <label htmlFor="name" className="block text-sm font-medium">Your name</label>
      <input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="rounded border px-2 py-1"
      />
      <p>Hello, {name.trim() || "stranger"}!</p>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setName(e.target.value);
  }
  return (
    <div className="space-y-2 p-6">
      <label htmlFor="name" className="block text-sm font-medium">Your name</label>
      <input id="name" value={name} onChange={handleChange} className="rounded border px-2 py-1" />
      <p>Hello, {name.trim() || "stranger"}!</p>
    </div>
  );
}
`,
      },
      note: "The greeting is derived from <code>name</code> during render: no second piece of state needed.",
    },
    {
      label: "label wrapping the input",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  const shown = name.trim() === "" ? "stranger" : name.trim();
  return (
    <div className="space-y-2 p-6">
      <label className="flex flex-col gap-1">
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} className="rounded border px-2 py-1" />
      </label>
      <p>Hello, {shown}!</p>
    </div>
  );
}
`,
      },
      note: "Putting the input inside the <code>&lt;label&gt;</code> connects them without <code>id</code> and <code>htmlFor</code>.",
    },
  ],
};
