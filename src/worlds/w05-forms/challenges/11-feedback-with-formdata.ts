import type { Challenge } from "../../types";

export const challenge: Challenge = {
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
  hint: [
    "<code>const data = Object.fromEntries(new FormData(e.currentTarget));</code>",
    "Then <code>onSend(data)</code> and <code>e.currentTarget.reset()</code>.",
  ],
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
};
