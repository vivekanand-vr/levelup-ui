import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-01",
  title: "Hello, whoever you are",
  difficulty: 1,
  prompt: `<p>Make the name field controlled. The input is labelled <b>Your name</b>. Below it, a paragraph greets the visitor as they type:</p>
<ul><li>empty field: <b>Hello, guest!</b></li><li>after typing Aarav: <b>Hello, Aarav!</b></li></ul>`,
  hint: [
    'Keep the text in state: <code>const [name, setName] = useState("")</code>.',
    'Bind it: <code>value={name} onChange={(e) =&gt; setName(e.target.value)}</code>, then show <code>name || "guest"</code>.',
  ],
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
      note: '<code>name || "guest"</code> uses the empty string being falsy. The TypeScript version spells out the event type, which is normally inferred.',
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
};
