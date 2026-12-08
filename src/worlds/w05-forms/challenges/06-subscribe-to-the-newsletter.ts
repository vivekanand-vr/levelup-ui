import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w5-06",
  title: "Subscribe to the newsletter",
  difficulty: 2,
  prompt: `<p>Build a newsletter form: an input labelled <b>Email</b> and a button <b>Subscribe</b>, inside a <code>&lt;form&gt;</code>.</p>
<ul>
<li>Submitting (clicking the button <b>or</b> pressing Enter in the field) must not reload the page.</li>
<li>After submitting, show a paragraph with <code>role="status"</code> saying <b>Thanks! We'll write to x@example.com</b> (with the email that was entered), and clear the input.</li>
</ul>`,
  hint: [
    "Handle <code>onSubmit</code> on the form, not <code>onClick</code> on the button: Enter only submits real forms.",
    "Start the handler with <code>e.preventDefault()</code>. Save the email for the message before clearing the field.",
  ],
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
      note: 'The message is built from <code>email</code> before <code>setEmail("")</code>; state updates don\'t change the variable in this render anyway, so the order is safe.',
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
};
