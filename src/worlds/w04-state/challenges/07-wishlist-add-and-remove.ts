import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-07",
  title: "Wishlist: add and remove",
  difficulty: 2,
  prompt: `<p>Build a wishlist:</p>
<ul>
<li>a text field labelled <b>Product</b> and a button <b>Add</b>;</li>
<li>adding puts the trimmed text at the end of a <code>&lt;ul aria-label="Wishlist"&gt;</code> and clears the field. Blank text, or a name already on the list (ignoring case), is not added;</li>
<li>each item has a button with <code>aria-label="Remove &lt;name&gt;"</code> (for example <b>Remove Yoga Mat</b>);</li>
<li>when the list is empty, show <b>Your wishlist is empty.</b></li>
</ul>`,
  hint: [
    "Two pieces of state: the text and the array of names.",
    "Add: <code>setItems([...items, name])</code>. Remove: <code>setItems(items.filter((x) =&gt; x !== name))</code>.",
    "Duplicate check: <code>items.some((x) =&gt; x.toLowerCase() === name.toLowerCase())</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export default function App() {
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");

  function add() {
    items.push(text);
    setItems(items);
  }

  return (
    <div className="max-w-sm space-y-3 p-6">
      <div className="flex gap-2">
        <label className="flex-1">
          Product
          <input value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded border px-2 py-1" />
        </label>
        <button onClick={add} className="self-end rounded bg-blue-600 px-3 py-1 text-white">Add</button>
      </div>
      <ul aria-label="Wishlist">
        {items.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
}
`,
  },
  tests: `
const input = () => screen.getByLabelText("Product");
const addBtn = () => screen.getByRole("button", { name: "Add" });
const names = () => within(screen.getByRole("list", { name: "Wishlist" })).queryAllByRole("listitem").map((li) => li.firstChild.textContent);
async function add(text) { await user.clear(input()); await user.type(input(), text); await user.click(addBtn()); }
test("shows the empty message at first", () => {
  render(<App />);
  expect(screen.getByText("Your wishlist is empty.")).toBeInTheDocument();
});
test("adds trimmed items in order and clears the field", async () => {
  render(<App />);
  await add("  Yoga Mat ");
  await add("Air Fryer 5L");
  expect(names()).toEqual(["Yoga Mat", "Air Fryer 5L"]);
  expect(input()).toHaveValue("");
  expect(screen.queryByText("Your wishlist is empty.")).toBeNull();
});
test("ignores blanks and duplicates", async () => {
  render(<App />);
  await add("Yoga Mat");
  await add("   ");
  await add("yoga mat");
  expect(names()).toEqual(["Yoga Mat"]);
});
test("removes items with their Remove button", async () => {
  render(<App />);
  await add("Yoga Mat");
  await add("Running Shoes");
  await user.click(screen.getByRole("button", { name: "Remove Yoga Mat" }));
  expect(names()).toEqual(["Running Shoes"]);
  await user.click(screen.getByRole("button", { name: "Remove Running Shoes" }));
  expect(screen.getByText("Your wishlist is empty.")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");

  function add() {
    const name = text.trim();
    const exists = items.some((x) => x.toLowerCase() === name.toLowerCase());
    if (name && !exists) setItems([...items, name]);
    setText("");
  }
  const remove = (name) => setItems(items.filter((x) => x !== name));

  return (
    <div className="max-w-sm space-y-3 p-6">
      <div className="flex gap-2">
        <label className="flex-1">
          Product
          <input value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded border px-2 py-1" />
        </label>
        <button onClick={add} className="self-end rounded bg-blue-600 px-3 py-1 text-white">Add</button>
      </div>
      {items.length === 0 && <p className="text-slate-500">Your wishlist is empty.</p>}
      <ul aria-label="Wishlist" className="space-y-1">
        {items.map((name) => (
          <li key={name} className="flex justify-between">
            <span>{name}</span>
            <button aria-label={"Remove " + name} onClick={() => remove(name)} className="text-sm text-red-600">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

export default function App() {
  const [items, setItems] = useState<string[]>([]);
  const [text, setText] = useState("");

  function add() {
    const name = text.trim();
    const exists = items.some((x) => x.toLowerCase() === name.toLowerCase());
    if (name && !exists) setItems([...items, name]);
    setText("");
  }
  const remove = (name: string) => setItems(items.filter((x) => x !== name));

  return (
    <div className="max-w-sm space-y-3 p-6">
      <div className="flex gap-2">
        <label className="flex-1">
          Product
          <input value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded border px-2 py-1" />
        </label>
        <button onClick={add} className="self-end rounded bg-blue-600 px-3 py-1 text-white">Add</button>
      </div>
      {items.length === 0 && <p className="text-slate-500">Your wishlist is empty.</p>}
      <ul aria-label="Wishlist" className="space-y-1">
        {items.map((name) => (
          <li key={name} className="flex justify-between">
            <span>{name}</span>
            <button aria-label={"Remove " + name} onClick={() => remove(name)} className="text-sm text-red-600">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
      },
      note: "<code>useState&lt;string[]&gt;([])</code>: without the type, TypeScript can't tell what an empty array will hold. The names are unique, so they make good keys.",
    },
    {
      label: "a form, so Enter works too",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const name = text.trim();
    if (name && !items.some((x) => x.toLowerCase() === name.toLowerCase())) {
      setItems((prev) => [...prev, name]);
    }
    setText("");
  }

  return (
    <div className="space-y-3 p-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <label>Product <input value={text} onChange={(e) => setText(e.target.value)} /></label>
        <button>Add</button>
      </form>
      {!items.length && <p>Your wishlist is empty.</p>}
      <ul aria-label="Wishlist">
        {items.map((name) => (
          <li key={name}>
            <span>{name}</span>
            <button aria-label={"Remove " + name} onClick={() => setItems((prev) => prev.filter((x) => x !== name))}>x</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
      },
      note: "Wrapping the field in a <code>&lt;form&gt;</code> makes the Enter key submit too. <code>e.preventDefault()</code> stops the browser reloading the page.",
    },
  ],
  explain:
    "Why not <code>items.push(name); setItems(items)</code>? React compares the old and new array, sees the same object and may skip the update. It can <i>look</i> fine when something else re-renders the component at the same moment (like clearing the text field), which is exactly why mutation bugs are so sneaky.",
};
