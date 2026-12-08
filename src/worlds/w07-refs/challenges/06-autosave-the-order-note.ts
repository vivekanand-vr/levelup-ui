import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w7-06",
  title: "Autosave the order note",
  difficulty: 3,
  prompt: `<p><code>NoteEditor</code> has a textarea labelled <b>Order note</b>. Call <code>onSave(text)</code> <b>300 ms after the customer stops typing</b>, once, with the full text. Each new keystroke within those 300 ms restarts the wait (this is called <i>debouncing</i>).</p>
<ul>
<li>Typing <code>abc</code> quickly results in exactly one call: <code>onSave("abc")</code>.</li>
<li>Nothing is saved if the customer never types.</li>
<li>If the editor is removed from the page while a save is waiting, the save is cancelled.</li>
</ul>`,
  hint: [
    "Keep the timeout id in a ref: <code>const timeoutRef = useRef(null)</code>.",
    "On every change: <code>clearTimeout(timeoutRef.current)</code>, then <code>timeoutRef.current = setTimeout(() =&gt; onSave(value), 300)</code>.",
    "Cancel on unmount: <code>useEffect(() =&gt; () =&gt; clearTimeout(timeoutRef.current), [])</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export function NoteEditor({ onSave }) {
  const [text, setText] = useState("");

  // TODO: call onSave(text) 300 ms after the user stops typing

  return (
    <label className="block max-w-md text-sm font-medium">
      Order note
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="mt-1 block w-full rounded-lg border border-slate-300 p-2"
      />
    </label>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <NoteEditor onSave={(text) => console.log("Saved:", text)} />
    </div>
  );
}
`,
  },
  tests: `
test("saves once, about 300 ms after typing stops", async () => {
  const onSave = fn();
  render(<mod.NoteEditor onSave={onSave} />);
  await user.type(screen.getByLabelText("Order note"), "abc");
  expect(onSave).not.toHaveBeenCalled();
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1), { timeout: 2000 });
  expect(onSave).toHaveBeenCalledWith("abc");
  await sleep(450);
  expect(onSave).toHaveBeenCalledTimes(1);
});
test("each keystroke restarts the wait", async () => {
  const onSave = fn();
  render(<mod.NoteEditor onSave={onSave} />);
  const box = screen.getByLabelText("Order note");
  await user.type(box, "ab");
  await sleep(120);
  await user.type(box, "c");
  await sleep(120);
  expect(onSave).not.toHaveBeenCalled();
  await waitFor(() => expect(onSave).toHaveBeenCalledWith("abc"), { timeout: 2000 });
  expect(onSave).toHaveBeenCalledTimes(1);
});
test("nothing is saved without typing", async () => {
  const onSave = fn();
  render(<mod.NoteEditor onSave={onSave} />);
  await sleep(450);
  expect(onSave).not.toHaveBeenCalled();
});
test("a pending save is cancelled when the editor is removed", async () => {
  const onSave = fn();
  const { unmount } = render(<mod.NoteEditor onSave={onSave} />);
  await user.type(screen.getByLabelText("Order note"), "x");
  unmount();
  await sleep(450);
  expect(onSave).not.toHaveBeenCalled();
});`,
  solutions: [
    {
      label: "timeout id in a ref",
      files: {
        "App.jsx": `import { useEffect, useRef, useState } from "react";

export function NoteEditor({ onSave }) {
  const [text, setText] = useState("");
  const timeoutRef = useRef(null);

  // cancel a waiting save if the editor is removed
  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  function handleChange(e) {
    const value = e.target.value;
    setText(value);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => onSave(value), 300);
  }

  return (
    <label className="block max-w-md text-sm font-medium">
      Order note
      <textarea
        value={text}
        onChange={handleChange}
        className="mt-1 block w-full rounded-lg border border-slate-300 p-2"
      />
    </label>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <NoteEditor onSave={(text) => console.log("Saved:", text)} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

type NoteEditorProps = { onSave: (text: string) => void };

export function NoteEditor({ onSave }: NoteEditorProps) {
  const [text, setText] = useState("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  function handleChange(e: ChangeEvent<HTMLTextAreaElement>) {
    const value = e.target.value;
    setText(value);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => onSave(value), 300);
  }

  return (
    <label className="block max-w-md text-sm font-medium">
      Order note
      <textarea
        value={text}
        onChange={handleChange}
        className="mt-1 block w-full rounded-lg border border-slate-300 p-2"
      />
    </label>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <NoteEditor onSave={(text) => console.log("Saved:", text)} />
    </div>
  );
}
`,
      },
      note: "The value is read from the event (<code>value</code>), not from <code>text</code>: the state variable still holds the old text until the next render. <code>ReturnType&lt;typeof setTimeout&gt;</code> works in browsers and Node alike.",
    },
    {
      label: "an effect with cleanup",
      files: {
        "App.jsx": `import { useEffect, useRef, useState } from "react";

export function NoteEditor({ onSave }) {
  const [text, setText] = useState("");
  const typed = useRef(false);

  useEffect(() => {
    if (!typed.current) return; // don't save the empty note on mount
    const id = setTimeout(() => onSave(text), 300);
    return () => clearTimeout(id); // a new keystroke (or unmount) cancels the previous timer
  }, [text]);

  return (
    <label className="block max-w-md text-sm font-medium">
      Order note
      <textarea
        value={text}
        onChange={(e) => { typed.current = true; setText(e.target.value); }}
        className="mt-1 block w-full rounded-lg border border-slate-300 p-2"
      />
    </label>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <NoteEditor onSave={(text) => console.log("Saved:", text)} />
    </div>
  );
}
`,
      },
      note: "Here the effect's cleanup does the cancelling, so no id needs to be stored. The ref only remembers whether the customer has typed yet. World 9 turns this pattern into a reusable <code>useDebounce</code> hook.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export function NoteEditor({ onSave }) {
  const [text, setText] = useState("");
  let timeoutId;
  return (
    <label>
      Order note
      <textarea
        value={text}
        onChange={(e) => {
          const value = e.target.value;
          setText(value);
          clearTimeout(timeoutId);
          timeoutId = setTimeout(() => onSave(value), 300);
        }}
      />
    </label>
  );
}
export default function App() {
  return <NoteEditor onSave={() => {}} />;
}
`,
      },
    },
  ],
  explain:
    "The trap: storing the id in <code>let timeoutId</code>. Every keystroke calls <code>setText</code>, the component re-renders, and the new render has a fresh <code>timeoutId</code> that is <code>undefined</code>. <code>clearTimeout</code> then clears nothing, so typing <code>abc</code> saves three times.",
};
