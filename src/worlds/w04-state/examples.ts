import type { Examples } from "../types";

export const examples: Examples = {
  events: `export default function App() {
  function handleClick(e) {
    console.log("Clicked:", e.target.textContent);
  }
  return (
    <div className="flex gap-3 p-6">
      <button onClick={handleClick} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
      <button
        onClick={() => console.log("Saved product", 42)}
        className="rounded-lg border px-4 py-2"
      >
        Save for later
      </button>
      <input
        onChange={(e) => console.log("Typed:", e.target.value)}
        placeholder="Type, then open Console"
        className="rounded-lg border px-3"
      />
    </div>
  );
}`,
  counter: `import { useState } from "react";

function Counter({ label }) {
  const [count, setCount] = useState(0);
  return (
    <div className="flex items-center gap-3">
      <span className="w-24">{label}</span>
      <button onClick={() => setCount(count - 1)} className="rounded border px-3">-</button>
      <b className="w-6 text-center">{count}</b>
      <button onClick={() => setCount(count + 1)} className="rounded border px-3">+</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="space-y-2 p-6">
      <Counter label="Phones" />
      <Counter label="Headphones" />
    </div>
  );
}`,
  snapshot: `import { useState } from "react";

export default function App() {
  const [score, setScore] = useState(0);

  function addThreeWrong() {
    setScore(score + 1);
    setScore(score + 1);
    setScore(score + 1);
  }
  function addThreeRight() {
    setScore((s) => s + 1);
    setScore((s) => s + 1);
    setScore((s) => s + 1);
  }

  return (
    <div className="space-y-3 p-6">
      <p className="text-2xl font-bold">{score}</p>
      <div className="flex gap-2">
        <button onClick={addThreeWrong} className="rounded border px-3 py-1">+3 (snapshot: adds 1)</button>
        <button onClick={addThreeRight} className="rounded bg-blue-600 px-3 py-1 text-white">+3 (updater)</button>
        <button onClick={() => setScore(0)} className="rounded px-3 py-1">Reset</button>
      </div>
    </div>
  );
}`,
  arrays: `import { useState } from "react";

let nextId = 3;

export default function App() {
  const [items, setItems] = useState([
    { id: 1, name: "Yoga Mat", done: false },
    { id: 2, name: "Water bottle", done: true },
  ]);
  const [text, setText] = useState("");

  function add() {
    if (!text.trim()) return;
    setItems([...items, { id: nextId++, name: text.trim(), done: false }]);
    setText("");
  }
  const toggle = (id) => setItems(items.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  const remove = (id) => setItems(items.filter((it) => it.id !== id));

  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} className="rounded border px-2" placeholder="Add an item" />
        <button onClick={add} className="rounded bg-blue-600 px-3 text-white">Add</button>
      </div>
      <ul className="space-y-1">
        {items.map((it) => (
          <li key={it.id} className="flex items-center gap-2">
            <input type="checkbox" checked={it.done} onChange={() => toggle(it.id)} />
            <span className={it.done ? "line-through text-slate-400" : ""}>{it.name}</span>
            <button onClick={() => remove(it.id)} className="text-sm text-red-600">Remove</button>
          </li>
        ))}
      </ul>
      <p className="text-sm text-slate-500">{items.filter((it) => it.done).length} of {items.length} done</p>
    </div>
  );
}`,
  lifting: `import { useState } from "react";

function SizePicker({ sizes, selected, onSelect }) {
  return (
    <div className="flex gap-2">
      {sizes.map((s) => (
        <button
          key={s}
          onClick={() => onSelect(s)}
          className={"rounded border px-3 py-1 " + (s === selected ? "border-blue-600 bg-blue-50 text-blue-700" : "")}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

function AddButton({ size }) {
  return (
    <button disabled={!size} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-40">
      {size ? "Add size " + size + " to cart" : "Pick a size"}
    </button>
  );
}

export default function App() {
  const [size, setSize] = useState(null); // lives in the parent, shared by both children
  return (
    <div className="space-y-3 p-6">
      <SizePicker sizes={["S", "M", "L"]} selected={size} onSelect={setSize} />
      <AddButton size={size} />
    </div>
  );
}`,
  typed: {
    ts: true,
    code: `import { useState } from "react";

type Status = "idle" | "saving" | "saved";

export default function App() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setEmail(e.target.value);
    setStatus("idle");
  }
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    setTimeout(() => setStatus("saved"), 600);
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 p-6">
      <input value={email} onChange={handleChange} placeholder="you@example.com" className="rounded border px-2" />
      <button className="rounded bg-blue-600 px-3 py-1 text-white">Subscribe</button>
      <span className="self-center text-sm text-slate-500">{status}</span>
    </form>
  );
}`,
  },
};
