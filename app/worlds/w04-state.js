RQ.world({
  id: 4,
  title: "State & Events",
  icon: "toggle-left",
  tagline: "Make components interactive: respond to clicks and typing, and remember things between renders.",
  keywords: ["onClick", "onChange", "useState", "updater fn", "immutable updates", "lifting state up", "derived values"],
  lesson: `
<p>So far every component showed fixed data. Real interfaces react to people: a click adds to the cart, typing filters a list, a toggle opens a panel.
That takes two things: <b>events</b> (something happened) and <b>state</b> (data the component remembers).</p>

<h2>1. Events</h2>
<p>Pass a <b>function</b> to an event prop such as <code>onClick</code>, <code>onChange</code> or <code>onSubmit</code>. React calls it when the event happens.</p>
<div data-example="events"></div>
<table>
<tr><th>Write</th><th>Meaning</th></tr>
<tr><td><code>onClick={handleClick}</code></td><td>Pass the function. React calls it on click. Correct.</td></tr>
<tr><td><code>onClick={() =&gt; addToCart(product.id)}</code></td><td>Pass a small arrow function that calls yours with arguments. Correct.</td></tr>
<tr><td><code>onClick={handleClick()}</code></td><td><b>Wrong:</b> calls it immediately, during rendering, and passes its return value.</td></tr>
</table>
<ul>
<li>The handler receives an <b>event object</b>: <code>e.target</code> is the element, <code>e.target.value</code> an input's text, <code>e.target.checked</code> a checkbox's state.</li>
<li><code>e.preventDefault()</code> stops the browser's default action, for example a form reloading the page on submit.</li>
<li><code>e.stopPropagation()</code> stops the event bubbling up to parent elements' handlers.</li>
<li>By convention, handlers are named <code>handleSomething</code>, and props that take handlers are named <code>onSomething</code>.</li>
</ul>

<h2>2. useState: memory for a component</h2>
<p>A normal variable inside a component is recreated on every render, and changing it doesn't tell React to update the screen. <code>useState</code> solves both:</p>
<div data-example="counter"></div>
<ul>
<li><code>const [count, setCount] = useState(0)</code> gives you the current value and a <b>setter</b>. <code>0</code> is the initial value, used on the first render only.</li>
<li>Calling the setter stores the new value and <b>re-renders</b> the component: React calls your function again, and this time <code>count</code> has the new value.</li>
<li>Each component instance has its own state. Render <code>&lt;Counter /&gt;</code> twice and they count separately.</li>
</ul>
<div class="warn"><b>Rules of hooks:</b> call <code>useState</code> (and every <code>use…</code> function) at the top level of a component, never inside conditions, loops or nested functions. React tells hooks apart by the order they're called in.</div>

<h2>3. State is a snapshot</h2>
<p>During one render, <code>count</code> is a fixed number. Calling <code>setCount(count + 1)</code> doesn't change it right away; it schedules the next render.
So calling it three times in one click adds only 1: each call computes <code>0 + 1</code>.</p>
<div data-example="snapshot"></div>
<p>When the next value depends on the previous one, pass an <b>updater function</b>: <code>setCount((c) =&gt; c + 1)</code>. React queues the updaters and runs them in order, each getting the latest value.
React also <b>batches</b> all the updates from one event into a single re-render.</p>

<h2>4. Objects and arrays: update immutably</h2>
<p>React decides whether to re-render by comparing the old and new value. If you change an object or array in place and pass the same one back, React sees "same value" and may skip the update.
Always create a <b>new</b> object or array:</p>
<table>
<tr><th>Goal</th><th>Don't (mutates)</th><th>Do (new value)</th></tr>
<tr><td>Change a field</td><td><code>form.city = "Pune"</code></td><td><code>setForm({ ...form, city: "Pune" })</code></td></tr>
<tr><td>Add an item</td><td><code>items.push(x)</code></td><td><code>setItems([...items, x])</code></td></tr>
<tr><td>Remove an item</td><td><code>items.splice(i, 1)</code></td><td><code>setItems(items.filter((it) =&gt; it.id !== id))</code></td></tr>
<tr><td>Update an item</td><td><code>items[i].done = true</code></td><td><code>setItems(items.map((it) =&gt; it.id === id ? { ...it, done: true } : it))</code></td></tr>
<tr><td>Sort / reverse</td><td><code>items.sort()</code></td><td><code>setItems([...items].sort())</code></td></tr>
</table>
<div data-example="arrays"></div>

<h2>5. How much state?</h2>
<ul>
<li><b>Don't store what you can calculate.</b> A filtered list, a total or a count of checked items is <i>derived</i>: compute it during render from the state you already have. Duplicated state goes stale.</li>
<li><b>Several useState calls or one object?</b> Values that change independently read better as separate variables. Values that change together (a form) can share an object.</li>
<li><b>Don't copy props into state</b> (<code>useState(props.items)</code>) unless you want to ignore later changes to the prop: the initial value is only used once.</li>
</ul>

<h2>6. Lifting state up</h2>
<p>When two components need the same data, move the state to their closest common parent and pass it down as props, together with a function to change it.
The children become <b>controlled</b>: they show what they're given and report changes upwards.</p>
<div data-example="lifting"></div>

<div class="ts-note"><p>TypeScript infers the state type from the initial value: <code>useState(0)</code> is a number. Give it explicitly when the initial value doesn't show the full type:
<code>useState&lt;Product[]&gt;([])</code>, <code>useState&lt;string | null&gt;(null)</code>, or a union for a status: <code>useState&lt;"idle" | "saving" | "done"&gt;("idle")</code>.</p>
<p>Event handlers have types too: <code>(e: React.ChangeEvent&lt;HTMLInputElement&gt;) =&gt; …</code> for inputs, <code>React.MouseEvent&lt;HTMLButtonElement&gt;</code> for clicks and <code>React.FormEvent&lt;HTMLFormElement&gt;</code> for submits.
Written inline, <code>onChange={(e) =&gt; …}</code> infers the type for you. A callback prop is typed like <code>onSelect: (category: string) =&gt; void</code>.</p></div>
<div data-example="typed"></div>
`,
  examples: {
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
  },
  challenges: [
    {
      id: "w4-01",
      title: "Add to cart counter",
      difficulty: 1,
      prompt: `<p>The <b>Add to cart</b> button should increase the number shown in <b>In cart: 0</b> by one per click.</p>
<p>The starter uses a normal variable, so nothing changes on screen. Use <code>useState</code>.</p>`,
      hint: ["<code>import { useState } from \"react\";</code>", "<code>const [count, setCount] = useState(0);</code> and <code>onClick={() =&gt; setCount(count + 1)}</code>."],
      files: {
        "App.jsx": `export default function App() {
  let count = 0;
  return (
    <div className="space-y-3 p-6">
      <p className="text-lg">In cart: {count}</p>
      <button
        onClick={() => {
          count = count + 1;
        }}
        className="rounded-lg bg-blue-600 px-4 py-2 text-white"
      >
        Add to cart
      </button>
    </div>
  );
}
`,
      },
      tests: `
test("starts at 0", () => {
  render(<App />);
  expect(screen.getByText("In cart: 0")).toBeInTheDocument();
});
test("each click adds one", async () => {
  render(<App />);
  const btn = screen.getByRole("button", { name: "Add to cart" });
  await user.click(btn);
  await user.click(btn);
  await user.click(btn);
  expect(screen.getByText("In cart: 3")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div className="space-y-3 p-6">
      <p className="text-lg">In cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState<number>(0);
  return (
    <div className="space-y-3 p-6">
      <p className="text-lg">In cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
          },
          note: "<code>useState&lt;number&gt;</code> is optional here: TypeScript already infers <code>number</code> from <code>0</code>.",
        },
        {
          label: "named handler + updater",
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  function handleAdd() {
    setCount((c) => c + 1);
  }
  return (
    <div className="space-y-3 p-6">
      <p>In cart: {count}</p>
      <button onClick={handleAdd}>Add to cart</button>
    </div>
  );
}
`,
          },
          note: "A named handler keeps the JSX tidy once the logic grows beyond one line.",
        },
      ],
    },
    {
      id: "w4-02",
      title: "Say hello",
      difficulty: 1,
      prompt: `<p>Add a text field with the label <b>Your name</b> (a real <code>&lt;label&gt;</code> connected to the input). Below it, a paragraph greets the person: <b>Hello, Ada!</b></p>
<p>When the field is empty (or only spaces) the paragraph says <b>Hello, stranger!</b> Make it a controlled input: its <code>value</code> comes from state.</p>`,
      hint: ["<code>&lt;label htmlFor=\"name\"&gt;Your name&lt;/label&gt;</code> plus <code>&lt;input id=\"name\" … /&gt;</code> connects them.", "<code>value={name} onChange={(e) =&gt; setName(e.target.value)}</code>", "<code>name.trim() || \"stranger\"</code>"],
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
    },
    {
      id: "w4-03",
      title: "Reward points",
      difficulty: 2,
      prompt: `<p>The <b>+1</b> button works, but <b>+3</b> only adds one point. It calls <code>setPoints(points + 1)</code> three times, and <code>points</code> is the same snapshot in all three calls.</p>
<p>Fix <b>+3</b> so it adds three points. The display reads <b>Points: 0</b>.</p>`,
      hint: "Use the updater form: <code>setPoints((p) =&gt; p + 1)</code>. Each call then receives the latest value.",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [points, setPoints] = useState(0);

  function addOne() {
    setPoints(points + 1);
  }
  function addThree() {
    setPoints(points + 1);
    setPoints(points + 1);
    setPoints(points + 1);
  }

  return (
    <div className="space-y-3 p-6">
      <p className="text-xl font-semibold">Points: {points}</p>
      <div className="flex gap-2">
        <button onClick={addOne} className="rounded border px-3 py-1">+1</button>
        <button onClick={addThree} className="rounded bg-blue-600 px-3 py-1 text-white">+3</button>
      </div>
    </div>
  );
}
`,
      },
      tests: `
const btn = (name) => screen.getByRole("button", { name });
test("+3 adds three points", async () => {
  render(<App />);
  await user.click(btn("+3"));
  expect(screen.getByText("Points: 3")).toBeInTheDocument();
});
test("+1 and +3 work together", async () => {
  render(<App />);
  await user.click(btn("+1"));
  await user.click(btn("+3"));
  await user.click(btn("+3"));
  expect(screen.getByText("Points: 7")).toBeInTheDocument();
});`,
      solutions: [
        {
          label: "updater functions",
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [points, setPoints] = useState(0);

  function addOne() {
    setPoints((p) => p + 1);
  }
  function addThree() {
    setPoints((p) => p + 1);
    setPoints((p) => p + 1);
    setPoints((p) => p + 1);
  }

  return (
    <div className="space-y-3 p-6">
      <p className="text-xl font-semibold">Points: {points}</p>
      <div className="flex gap-2">
        <button onClick={addOne} className="rounded border px-3 py-1">+1</button>
        <button onClick={addThree} className="rounded bg-blue-600 px-3 py-1 text-white">+3</button>
      </div>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

export default function App() {
  const [points, setPoints] = useState(0);
  const add = (n: number) => {
    for (let i = 0; i < n; i++) setPoints((p: number) => p + 1);
  };

  return (
    <div className="space-y-3 p-6">
      <p className="text-xl font-semibold">Points: {points}</p>
      <div className="flex gap-2">
        <button onClick={() => add(1)} className="rounded border px-3 py-1">+1</button>
        <button onClick={() => add(3)} className="rounded bg-blue-600 px-3 py-1 text-white">+3</button>
      </div>
    </div>
  );
}
`,
          },
          note: "React queues the three updaters and runs them one after another: 0 → 1 → 2 → 3. All of it happens in one re-render thanks to batching.",
        },
        {
          label: "one update",
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [points, setPoints] = useState(0);
  return (
    <div className="space-y-3 p-6">
      <p>Points: {points}</p>
      <button onClick={() => setPoints(points + 1)}>+1</button>
      <button onClick={() => setPoints(points + 3)}>+3</button>
    </div>
  );
}
`,
          },
          note: "When you control the code, a single update with the final value is simplest. Updaters matter when several updates to the same state happen in one event.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
export default function App() {
  const [points, setPoints] = useState(0);
  return (
    <div>
      <p>Points: {points}</p>
      <button onClick={() => setPoints(points + 1)}>+1</button>
      <button onClick={() => { setPoints(points + 1); setPoints(points + 1); setPoints(points + 1); }}>+3</button>
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w4-04",
      title: "Like button",
      difficulty: 1,
      prompt: `<p>Build <code>LikeButton</code> with a prop <code>initialLikes</code>. It renders:</p>
<ul>
<li>a button labelled <b>Like</b>, which becomes <b>Liked</b> after clicking, with <code>aria-pressed</code> <code>false</code>/<code>true</code> to match;</li>
<li>a paragraph with the count: <b>41 likes</b> (or <b>1 like</b>).</li>
</ul>
<p>Clicking toggles: liking adds one, clicking again removes it.</p>`,
      hint: ["Keep one boolean: <code>const [liked, setLiked] = useState(false)</code>.", "The count is derived: <code>initialLikes + (liked ? 1 : 0)</code>."],
      files: {
        "App.jsx": `export function LikeButton({ initialLikes }) {
  return (
    <div className="flex items-center gap-3">
      <button aria-pressed="false" className="rounded-full border px-4 py-1">Like</button>
      <p>{initialLikes} likes</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <LikeButton initialLikes={41} />
    </div>
  );
}
`,
      },
      tests: `
const { LikeButton } = mod;
test("starts unliked with the initial count", () => {
  render(<LikeButton initialLikes={41} />);
  expect(screen.getByRole("button", { name: "Like" })).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByText("41 likes")).toBeInTheDocument();
});
test("clicking likes: Liked, pressed, +1", async () => {
  render(<LikeButton initialLikes={41} />);
  await user.click(screen.getByRole("button", { name: "Like" }));
  expect(screen.getByRole("button", { name: "Liked" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("42 likes")).toBeInTheDocument();
});
test("clicking again unlikes", async () => {
  render(<LikeButton initialLikes={41} />);
  await user.click(screen.getByRole("button"));
  await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button", { name: "Like" })).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByText("41 likes")).toBeInTheDocument();
});
test("singular: 1 like", async () => {
  render(<LikeButton initialLikes={0} />);
  expect(screen.getByText("0 likes")).toBeInTheDocument();
  await user.click(screen.getByRole("button"));
  expect(screen.getByText("1 like")).toBeInTheDocument();
});`,
      solutions: [
        {
          label: "one boolean, derived count",
          files: {
            "App.jsx": `import { useState } from "react";

export function LikeButton({ initialLikes }) {
  const [liked, setLiked] = useState(false);
  const likes = initialLikes + (liked ? 1 : 0);
  return (
    <div className="flex items-center gap-3">
      <button
        aria-pressed={liked}
        onClick={() => setLiked(!liked)}
        className={"rounded-full border px-4 py-1 " + (liked ? "border-blue-600 bg-blue-600 text-white" : "")}
      >
        {liked ? "Liked" : "Like"}
      </button>
      <p>{likes} {likes === 1 ? "like" : "likes"}</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <LikeButton initialLikes={41} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

type LikeButtonProps = { initialLikes: number };

export function LikeButton({ initialLikes }: LikeButtonProps) {
  const [liked, setLiked] = useState(false);
  const likes = initialLikes + (liked ? 1 : 0);
  return (
    <div className="flex items-center gap-3">
      <button
        aria-pressed={liked}
        onClick={() => setLiked((l) => !l)}
        className={"rounded-full border px-4 py-1 " + (liked ? "border-blue-600 bg-blue-600 text-white" : "")}
      >
        {liked ? "Liked" : "Like"}
      </button>
      <p>{likes} {likes === 1 ? "like" : "likes"}</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <LikeButton initialLikes={41} />
    </div>
  );
}
`,
          },
          note: "Storing only <code>liked</code> means the count can never disagree with it.",
        },
        {
          label: "two pieces of state",
          files: {
            "App.jsx": `import { useState } from "react";

export function LikeButton({ initialLikes }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  function toggle() {
    setLikes(liked ? likes - 1 : likes + 1);
    setLiked(!liked);
  }
  return (
    <div>
      <button aria-pressed={liked} onClick={toggle}>{liked ? "Liked" : "Like"}</button>
      <p>{likes} {likes === 1 ? "like" : "likes"}</p>
    </div>
  );
}

export default function App() {
  return <LikeButton initialLikes={41} />;
}
`,
          },
          note: "This works, but two values must now be kept in sync by hand. Deriving one from the other is safer.",
        },
      ],
    },
    {
      id: "w4-05",
      title: "Quantity stepper",
      difficulty: 2,
      prompt: `<p>Build <code>Stepper</code> with props <code>min</code> (default 1), <code>max</code> (default 10) and <code>initial</code> (default 1). It shows:</p>
<ul>
<li>a button with <code>aria-label="Decrease quantity"</code> (text <b>-</b>) and one with <code>aria-label="Increase quantity"</code> (text <b>+</b>);</li>
<li>the value in an <code>&lt;output aria-label="Quantity"&gt;</code>.</li>
</ul>
<p>The value never goes below <code>min</code> or above <code>max</code>, and each button is <b>disabled</b> when its limit is reached.</p>`,
      hint: ["<code>disabled={value &lt;= min}</code> on the decrease button.", "Clamp too: <code>setValue((v) =&gt; Math.min(max, v + 1))</code>."],
      files: {
        "App.jsx": `import { useState } from "react";

export function Stepper({ min = 1, max = 10, initial = 1 }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="inline-flex items-center gap-2">
      <button aria-label="Decrease quantity" onClick={() => setValue(value - 1)} className="h-8 w-8 rounded border">-</button>
      <output aria-label="Quantity" className="w-8 text-center">{value}</output>
      <button aria-label="Increase quantity" onClick={() => setValue(value + 1)} className="h-8 w-8 rounded border">+</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Stepper max={5} />
    </div>
  );
}
`,
      },
      tests: `
const { Stepper } = mod;
const dec = () => screen.getByRole("button", { name: "Decrease quantity" });
const inc = () => screen.getByRole("button", { name: "Increase quantity" });
const out = () => screen.getByLabelText("Quantity");
test("starts at initial with decrease disabled at the minimum", () => {
  render(<Stepper />);
  expect(out()).toHaveTextContent("1");
  expect(dec()).toBeDisabled();
  expect(inc()).toBeEnabled();
});
test("cannot go above max; increase is disabled there", async () => {
  render(<Stepper max={3} />);
  await user.click(inc());
  await user.click(inc());
  expect(out()).toHaveTextContent("3");
  expect(inc()).toBeDisabled();
  await user.click(inc());
  expect(out()).toHaveTextContent("3");
});
test("respects custom min and initial", async () => {
  render(<Stepper min={2} max={4} initial={3} />);
  await user.click(dec());
  expect(out()).toHaveTextContent("2");
  expect(dec()).toBeDisabled();
  await user.click(inc());
  await user.click(inc());
  expect(out()).toHaveTextContent("4");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export function Stepper({ min = 1, max = 10, initial = 1 }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="inline-flex items-center gap-2">
      <button
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => setValue((v) => Math.max(min, v - 1))}
        className="h-8 w-8 rounded border disabled:opacity-40"
      >
        -
      </button>
      <output aria-label="Quantity" className="w-8 text-center">{value}</output>
      <button
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => setValue((v) => Math.min(max, v + 1))}
        className="h-8 w-8 rounded border disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Stepper max={5} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

type StepperProps = { min?: number; max?: number; initial?: number };

export function Stepper({ min = 1, max = 10, initial = 1 }: StepperProps) {
  const [value, setValue] = useState(initial);
  const change = (delta: number) => setValue((v) => Math.min(max, Math.max(min, v + delta)));
  return (
    <div className="inline-flex items-center gap-2">
      <button aria-label="Decrease quantity" disabled={value <= min} onClick={() => change(-1)} className="h-8 w-8 rounded border disabled:opacity-40">-</button>
      <output aria-label="Quantity" className="w-8 text-center">{value}</output>
      <button aria-label="Increase quantity" disabled={value >= max} onClick={() => change(1)} className="h-8 w-8 rounded border disabled:opacity-40">+</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Stepper max={5} />
    </div>
  );
}
`,
          },
          note: "Disabling the button is the user-facing rule; clamping in the setter is a safety net. Tailwind's <code>disabled:</code> variant styles the disabled state.",
        },
      ],
    },
    {
      id: "w4-06",
      title: "Shipping address",
      difficulty: 2,
      prompt: `<p>The address lives in one state object, <code>{ name, city }</code>. Two inputs with labels <b>Name</b> and <b>City</b> edit it, and a paragraph shows <b>Ship to: Ada, Pune</b>.
While either field is empty, it shows <b>Ship to: (incomplete)</b>.</p>
<p>The starter changes the object in place, so React never re-renders and the inputs seem frozen. Update it immutably.</p>`,
      hint: ["<code>setForm({ ...form, name: e.target.value })</code> copies the object with one field changed.", "One handler for both: give the inputs <code>name=\"name\"</code> / <code>name=\"city\"</code> and use <code>{ ...form, [e.target.name]: e.target.value }</code>."],
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ name: "", city: "" });

  function handleName(e) {
    form.name = e.target.value;
    setForm(form);
  }
  function handleCity(e) {
    form.city = e.target.value;
    setForm(form);
  }

  const complete = form.name && form.city;
  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="flex flex-col gap-1">Name<input value={form.name} onChange={handleName} className="rounded border px-2 py-1" /></label>
      <label className="flex flex-col gap-1">City<input value={form.city} onChange={handleCity} className="rounded border px-2 py-1" /></label>
      <p>Ship to: {complete ? form.name + ", " + form.city : "(incomplete)"}</p>
    </div>
  );
}
`,
      },
      tests: `
test("typing updates the fields", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Name"), "Ada");
  await user.type(screen.getByLabelText("City"), "Pune");
  expect(screen.getByLabelText("Name")).toHaveValue("Ada");
  expect(screen.getByLabelText("City")).toHaveValue("Pune");
});
test("shows the full address once both are filled", async () => {
  render(<App />);
  expect(screen.getByText("Ship to: (incomplete)")).toBeInTheDocument();
  await user.type(screen.getByLabelText("Name"), "Ada");
  expect(screen.getByText("Ship to: (incomplete)")).toBeInTheDocument();
  await user.type(screen.getByLabelText("City"), "Pune");
  expect(screen.getByText("Ship to: Ada, Pune")).toBeInTheDocument();
});
test("editing one field keeps the other", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("City"), "Oslo");
  await user.type(screen.getByLabelText("Name"), "Liam");
  expect(screen.getByLabelText("City")).toHaveValue("Oslo");
});`,
      solutions: [
        {
          label: "spread per field",
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ name: "", city: "" });
  const complete = form.name && form.city;
  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="flex flex-col gap-1">
        Name
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded border px-2 py-1" />
      </label>
      <label className="flex flex-col gap-1">
        City
        <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded border px-2 py-1" />
      </label>
      <p>Ship to: {complete ? form.name + ", " + form.city : "(incomplete)"}</p>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

type Address = { name: string; city: string };

export default function App() {
  const [form, setForm] = useState<Address>({ name: "", city: "" });

  function update(field: keyof Address) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value });
  }

  const complete = form.name && form.city;
  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="flex flex-col gap-1">Name<input value={form.name} onChange={update("name")} className="rounded border px-2 py-1" /></label>
      <label className="flex flex-col gap-1">City<input value={form.city} onChange={update("city")} className="rounded border px-2 py-1" /></label>
      <p>Ship to: {complete ? form.name + ", " + form.city : "(incomplete)"}</p>
    </div>
  );
}
`,
          },
          note: "<code>{ ...form, name: … }</code> creates a new object: React sees a different value and re-renders. In TypeScript, <code>keyof Address</code> only allows <code>\"name\"</code> or <code>\"city\"</code>.",
        },
        {
          label: "one generic handler",
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ name: "", city: "" });
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }
  const complete = form.name && form.city;
  return (
    <div className="space-y-3 p-6">
      <label>Name<input name="name" value={form.name} onChange={handleChange} /></label>
      <label>City<input name="city" value={form.city} onChange={handleChange} /></label>
      <p>Ship to: {complete ? form.name + ", " + form.city : "(incomplete)"}</p>
    </div>
  );
}
`,
          },
          note: "The input's <code>name</code> attribute says which field to update, and <code>[name]</code> is a computed property key. This scales to forms with many fields.",
        },
      ],
    },
    {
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
      hint: ["Two pieces of state: the text and the array of names.", "Add: <code>setItems([...items, name])</code>. Remove: <code>setItems(items.filter((x) =&gt; x !== name))</code>.", "Duplicate check: <code>items.some((x) =&gt; x.toLowerCase() === name.toLowerCase())</code>."],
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
      explain: "Why not <code>items.push(name); setItems(items)</code>? React compares the old and new array, sees the same object and may skip the update. It can <i>look</i> fine when something else re-renders the component at the same moment (like clearing the text field), which is exactly why mutation bugs are so sneaky.",
    },
    {
      id: "w4-08",
      title: "Packing checklist",
      difficulty: 3,
      prompt: `<p>Build <code>Checklist</code> with a prop <code>initialItems</code>: an array of <code>{ id, label, packed }</code>. Render:</p>
<ul>
<li>for each item, a checkbox labelled with its <code>label</code>, checked when <code>packed</code>;</li>
<li>a paragraph <b>2 of 5 packed</b>;</li>
<li>a button <b>Clear packed</b> that removes every packed item.</li>
</ul>
<p>Update items immutably: the tests check that the objects in <code>initialItems</code> are never changed.</p>`,
      hint: ["Toggle: <code>items.map((it) =&gt; it.id === id ? { ...it, packed: !it.packed } : it)</code>.", "The summary is derived: <code>items.filter((it) =&gt; it.packed).length</code>."],
      files: {
        "App.jsx": `import { useState } from "react";

export function Checklist({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  return (
    <div className="space-y-2">
      {items.map((it) => (
        <label key={it.id} className="flex items-center gap-2">
          <input type="checkbox" checked={it.packed} readOnly />
          {it.label}
        </label>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Checklist
        initialItems={[
          { id: 1, label: "Passport", packed: true },
          { id: 2, label: "Charger", packed: false },
          { id: 3, label: "Headphones", packed: false },
        ]}
      />
    </div>
  );
}
`,
      },
      tests: `
const make = () => [
  { id: 1, label: "Passport", packed: true },
  { id: 2, label: "Charger", packed: false },
  { id: 3, label: "Headphones", packed: false },
];
test("shows each item as a checkbox", () => {
  render(<mod.Checklist initialItems={make()} />);
  expect(screen.getByLabelText("Passport")).toBeChecked();
  expect(screen.getByLabelText("Charger")).not.toBeChecked();
  expect(screen.getByText("1 of 3 packed")).toBeInTheDocument();
});
test("ticking items updates the summary", async () => {
  render(<mod.Checklist initialItems={make()} />);
  await user.click(screen.getByLabelText("Charger"));
  expect(screen.getByLabelText("Charger")).toBeChecked();
  expect(screen.getByText("2 of 3 packed")).toBeInTheDocument();
  await user.click(screen.getByLabelText("Passport"));
  expect(screen.getByText("1 of 3 packed")).toBeInTheDocument();
});
test("Clear packed removes the packed items", async () => {
  render(<mod.Checklist initialItems={make()} />);
  await user.click(screen.getByLabelText("Headphones"));
  await user.click(screen.getByRole("button", { name: "Clear packed" }));
  expect(screen.queryByLabelText("Passport")).toBeNull();
  expect(screen.queryByLabelText("Headphones")).toBeNull();
  expect(screen.getByLabelText("Charger")).toBeInTheDocument();
  expect(screen.getByText("0 of 1 packed")).toBeInTheDocument();
});
test("never changes the original objects", async () => {
  const original = make();
  render(<mod.Checklist initialItems={original} />);
  await user.click(screen.getByLabelText("Charger"));
  await user.click(screen.getByLabelText("Passport"));
  expect(original[1].packed).toBe(false);
  expect(original[0].packed).toBe(true);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export function Checklist({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const packed = items.filter((it) => it.packed).length;

  const toggle = (id) =>
    setItems(items.map((it) => (it.id === id ? { ...it, packed: !it.packed } : it)));
  const clearPacked = () => setItems(items.filter((it) => !it.packed));

  return (
    <div className="space-y-2">
      {items.map((it) => (
        <label key={it.id} className="flex items-center gap-2">
          <input type="checkbox" checked={it.packed} onChange={() => toggle(it.id)} />
          <span className={it.packed ? "text-slate-400 line-through" : ""}>{it.label}</span>
        </label>
      ))}
      <p className="text-sm text-slate-500">{packed} of {items.length} packed</p>
      <button onClick={clearPacked} className="rounded border px-3 py-1 text-sm">Clear packed</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Checklist
        initialItems={[
          { id: 1, label: "Passport", packed: true },
          { id: 2, label: "Charger", packed: false },
          { id: 3, label: "Headphones", packed: false },
        ]}
      />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

type Item = { id: number; label: string; packed: boolean };

export function Checklist({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState<Item[]>(initialItems);
  const packed = items.filter((it) => it.packed).length;

  const toggle = (id: number) =>
    setItems(items.map((it) => (it.id === id ? { ...it, packed: !it.packed } : it)));
  const clearPacked = () => setItems(items.filter((it) => !it.packed));

  return (
    <div className="space-y-2">
      {items.map((it) => (
        <label key={it.id} className="flex items-center gap-2">
          <input type="checkbox" checked={it.packed} onChange={() => toggle(it.id)} />
          <span className={it.packed ? "text-slate-400 line-through" : ""}>{it.label}</span>
        </label>
      ))}
      <p className="text-sm text-slate-500">{packed} of {items.length} packed</p>
      <button onClick={clearPacked} className="rounded border px-3 py-1 text-sm">Clear packed</button>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Checklist
        initialItems={[
          { id: 1, label: "Passport", packed: true },
          { id: 2, label: "Charger", packed: false },
          { id: 3, label: "Headphones", packed: false },
        ]}
      />
    </div>
  );
}
`,
          },
          note: "<code>map</code> returns a new array where only the changed item is a new object; the others are reused as they are. Here copying <code>initialItems</code> into state is intended: it's only the starting list.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
export function Checklist({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const toggle = (id) => {
    const it = items.find((x) => x.id === id);
    it.packed = !it.packed;
    setItems([...items]);
  };
  return (
    <div>
      {items.map((it) => (
        <label key={it.id}><input type="checkbox" checked={it.packed} onChange={() => toggle(it.id)} />{it.label}</label>
      ))}
      <p>{items.filter((it) => it.packed).length} of {items.length} packed</p>
      <button onClick={() => setItems(items.filter((it) => !it.packed))}>Clear packed</button>
    </div>
  );
}
export default function App() { return <Checklist initialItems={[]} />; }
`,
          },
        },
      ],
      explain: "The trap that mutates <code>it.packed</code> and then copies the array looks like it works on screen. But it silently changed the parent's data, which causes bugs that are very hard to track down later.",
    },
    {
      id: "w4-09",
      title: "Search without extra state",
      difficulty: 2,
      prompt: `<p><code>SearchableList</code> receives <code>items</code> (products with <code>id</code> and <code>name</code>). Add a text field with <code>aria-label="Search"</code>.
Show only the items whose name contains the text (ignoring case) in a <code>&lt;ul&gt;</code>, and a paragraph <b>3 results</b> (or <b>1 result</b>).</p>
<p>Keep only the search text in state and compute the list during render. The tests also change the <code>items</code> prop after the first render, and the list must follow.</p>`,
      hint: ["<code>const visible = items.filter((p) =&gt; p.name.toLowerCase().includes(query.toLowerCase()));</code>", "Don't copy <code>items</code> into state: <code>useState(items)</code> ignores later prop changes."],
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function SearchableList({ items }) {
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(items);

  function handleChange(e) {
    setQuery(e.target.value);
    setVisible(items.filter((p) => p.name.toLowerCase().includes(e.target.value.toLowerCase())));
  }

  return (
    <div className="space-y-2 p-6">
      <input aria-label="Search" value={query} onChange={handleChange} className="rounded border px-2 py-1" />
      <ul>
        {visible.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <SearchableList items={products} />;
}
`,
      },
      tests: `
const { SearchableList } = mod;
const a = [{ id: 1, name: "Red Lamp" }, { id: 2, name: "Blue Lamp" }, { id: 3, name: "Rug" }];
test("filters as you type, ignoring case", async () => {
  render(<SearchableList items={a} />);
  await user.type(screen.getByLabelText("Search"), "LAMP");
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Red Lamp", "Blue Lamp"]);
  expect(screen.getByText("2 results")).toBeInTheDocument();
});
test("singular: 1 result", async () => {
  render(<SearchableList items={a} />);
  await user.type(screen.getByLabelText("Search"), "rug");
  expect(screen.getByText("1 result")).toBeInTheDocument();
});
test("follows new items from the parent", async () => {
  const { rerender } = render(<SearchableList items={a} />);
  rerender(<SearchableList items={[...a, { id: 4, name: "Green Lamp" }]} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  expect(screen.getByText("4 results")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function SearchableList({ items }) {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const visible = items.filter((p) => p.name.toLowerCase().includes(q));

  return (
    <div className="space-y-2 p-6">
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="rounded border px-2 py-1"
        placeholder="Search products"
      />
      <p className="text-sm text-slate-500">{visible.length} {visible.length === 1 ? "result" : "results"}</p>
      <ul>
        {visible.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <SearchableList items={products} />;
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";
import { products } from "shopverse";

type Item = { id: number; name: string };

export function SearchableList({ items }: { items: Item[] }) {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const visible = items.filter((p) => p.name.toLowerCase().includes(q));

  return (
    <div className="space-y-2 p-6">
      <input aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} className="rounded border px-2 py-1" />
      <p className="text-sm text-slate-500">{visible.length} {visible.length === 1 ? "result" : "results"}</p>
      <ul>
        {visible.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  return <SearchableList items={products} />;
}
`,
          },
          note: "One source of truth (the query) and one calculation. Filtering 24 items on every render is instant; World 10 covers what to do when a calculation really is expensive.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
export function SearchableList({ items }) {
  const [all] = useState(items);
  const [query, setQuery] = useState("");
  const visible = all.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div>
      <input aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p>{visible.length} {visible.length === 1 ? "result" : "results"}</p>
      <ul>{visible.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </div>
  );
}
export default function App() { return <SearchableList items={[]} />; }
`,
          },
        },
      ],
    },
    {
      id: "w4-10",
      title: "Lifting state up",
      difficulty: 3,
      prompt: `<p><code>CategoryPicker</code> keeps the selected category in its own state, so <code>Summary</code> can't know about it. Lift the state into <code>App</code>:</p>
<ul>
<li>Make <code>CategoryPicker</code> controlled: props <code>categories</code>, <code>selected</code> and <code>onSelect(category)</code>. The selected button has <code>aria-pressed="true"</code>.</li>
<li><code>App</code> owns the selected category and passes it to both children. <code>Summary</code> then shows, for example, <b>Showing Audio (4)</b>: the category and how many ShopVerse products are in it.</li>
</ul>`,
      hint: ["In App: <code>const [selected, setSelected] = useState(null);</code>", "<code>&lt;CategoryPicker … selected={selected} onSelect={setSelected} /&gt;</code>", "Count: <code>products.filter((p) =&gt; p.category === selected).length</code>."],
      files: {
        "App.jsx": `import { categories } from "shopverse";
import CategoryPicker from "./CategoryPicker";
import Summary from "./Summary";

export default function App() {
  return (
    <div className="space-y-4 p-6">
      <CategoryPicker categories={categories} />
      <Summary category={null} count={0} />
    </div>
  );
}
`,
        "CategoryPicker.jsx": `import { useState } from "react";

export default function CategoryPicker({ categories }) {
  const [selected, setSelected] = useState(null);
  return (
    <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <button
          key={c}
          aria-pressed={selected === c}
          onClick={() => setSelected(c)}
          className={"rounded-full border px-3 py-1 text-sm " + (selected === c ? "border-blue-600 bg-blue-600 text-white" : "")}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
`,
        "Summary.jsx": `export default function Summary({ category, count }) {
  return <p className="text-slate-600">{category ? "Showing " + category + " (" + count + ")" : "Pick a category"}</p>;
}
`,
      },
      tests: `
import CategoryPicker from "./CategoryPicker";
test("App: picking a category updates the summary", async () => {
  render(<App />);
  expect(screen.getByText("Pick a category")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Audio" }));
  expect(screen.getByText("Showing Audio (4)")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Books" }));
  expect(screen.getByText("Showing Books (2)")).toBeInTheDocument();
});
test("App: the picked button is pressed", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Home" }));
  expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Audio" })).toHaveAttribute("aria-pressed", "false");
});
test("CategoryPicker is controlled: it reports clicks with onSelect", async () => {
  const onSelect = fn();
  render(<CategoryPicker categories={["Pens", "Lamps"]} selected={null} onSelect={onSelect} />);
  await user.click(screen.getByRole("button", { name: "Lamps" }));
  expect(onSelect).toHaveBeenCalledWith("Lamps");
});
test("CategoryPicker shows the selected prop", () => {
  render(<CategoryPicker categories={["Pens", "Lamps"]} selected="Pens" onSelect={fn()} />);
  expect(screen.getByRole("button", { name: "Pens" })).toHaveAttribute("aria-pressed", "true");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { categories, products } from "shopverse";
import CategoryPicker from "./CategoryPicker";
import Summary from "./Summary";

export default function App() {
  const [selected, setSelected] = useState(null);
  const count = products.filter((p) => p.category === selected).length;
  return (
    <div className="space-y-4 p-6">
      <CategoryPicker categories={categories} selected={selected} onSelect={setSelected} />
      <Summary category={selected} count={count} />
    </div>
  );
}
`,
            "CategoryPicker.jsx": `export default function CategoryPicker({ categories, selected, onSelect }) {
  return (
    <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <button
          key={c}
          aria-pressed={selected === c}
          onClick={() => onSelect(c)}
          className={"rounded-full border px-3 py-1 text-sm " + (selected === c ? "border-blue-600 bg-blue-600 text-white" : "")}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";
import { categories, products } from "shopverse";
import CategoryPicker from "./CategoryPicker";
import Summary from "./Summary";

export default function App() {
  const [selected, setSelected] = useState<string | null>(null);
  const count = products.filter((p) => p.category === selected).length;
  return (
    <div className="space-y-4 p-6">
      <CategoryPicker categories={categories} selected={selected} onSelect={setSelected} />
      <Summary category={selected} count={count} />
    </div>
  );
}
`,
            "CategoryPicker.tsx": `type Props = {
  categories: string[];
  selected: string | null;
  onSelect: (category: string) => void;
};

export default function CategoryPicker({ categories, selected, onSelect }: Props) {
  return (
    <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <button
          key={c}
          aria-pressed={selected === c}
          onClick={() => onSelect(c)}
          className={"rounded-full border px-3 py-1 text-sm " + (selected === c ? "border-blue-600 bg-blue-600 text-white" : "")}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
`,
          },
          note: "The picker no longer decides anything: it shows <code>selected</code> and calls <code>onSelect</code>. The single source of truth lives in <code>App</code>, so both children always agree. The count is derived, not stored.",
        },
      ],
    },
    {
      id: "w4-11",
      title: "Product tabs",
      difficulty: 2,
      prompt: `<p>Build <code>Tabs</code> with a prop <code>tabs</code>: an array of <code>{ label, content }</code>. Render:</p>
<ul>
<li>a container with <code>role="tablist"</code> holding one button per tab with <code>role="tab"</code>, the label as text, and <code>aria-selected</code> <code>true</code> for the active tab, <code>false</code> for the others;</li>
<li>one element with <code>role="tabpanel"</code> showing the active tab's <code>content</code>.</li>
</ul>
<p>The first tab is active at first; clicking a tab makes it active.</p>`,
      hint: "Store the active index: <code>const [active, setActive] = useState(0);</code> then <code>tabs[active].content</code>.",
      files: {
        "App.jsx": `export function Tabs({ tabs }) {
  return (
    <div>
      {tabs.map((t) => (
        <button key={t.label}>{t.label}</button>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Tabs
        tabs={[
          { label: "Description", content: "A fast phone with a great camera." },
          { label: "Specs", content: "6.1 inch screen, 128 GB." },
          { label: "Reviews", content: "4.6 stars from 214 reviews." },
        ]}
      />
    </div>
  );
}
`,
      },
      tests: `
const tabs = [
  { label: "One", content: "First panel" },
  { label: "Two", content: "Second panel" },
  { label: "Three", content: "Third panel" },
];
test("renders a tablist with one tab per item", () => {
  render(<mod.Tabs tabs={tabs} />);
  expect(within(screen.getByRole("tablist")).getAllByRole("tab")).toHaveLength(3);
});
test("first tab is active at first", () => {
  render(<mod.Tabs tabs={tabs} />);
  expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("aria-selected", "false");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("First panel");
});
test("clicking a tab shows its panel", async () => {
  render(<mod.Tabs tabs={tabs} />);
  await user.click(screen.getByRole("tab", { name: "Three" }));
  expect(screen.getByRole("tab", { name: "Three" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "false");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Third panel");
  expect(screen.queryByText("First panel")).toBeNull();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export function Tabs({ tabs }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div role="tablist" className="flex gap-1 border-b border-slate-200">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={"-mb-px border-b-2 px-4 py-2 text-sm " + (i === active ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="py-4">{tabs[active].content}</div>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Tabs
        tabs={[
          { label: "Description", content: "A fast phone with a great camera." },
          { label: "Specs", content: "6.1 inch screen, 128 GB." },
          { label: "Reviews", content: "4.6 stars from 214 reviews." },
        ]}
      />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState, type ReactNode } from "react";

type Tab = { label: string; content: ReactNode };

export function Tabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div role="tablist" className="flex gap-1 border-b border-slate-200">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={"-mb-px border-b-2 px-4 py-2 text-sm " + (i === active ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="py-4">{tabs[active].content}</div>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Tabs
        tabs={[
          { label: "Description", content: "A fast phone with a great camera." },
          { label: "Specs", content: "6.1 inch screen, 128 GB." },
          { label: "Reviews", content: "4.6 stars from 214 reviews." },
        ]}
      />
    </div>
  );
}
`,
          },
          note: "The index works as state here because the tabs list is fixed. <code>ReactNode</code> lets content be text or any JSX.",
        },
        {
          label: "store the label",
          files: {
            "App.jsx": `import { useState } from "react";

export function Tabs({ tabs }) {
  const [activeLabel, setActiveLabel] = useState(tabs[0].label);
  const current = tabs.find((t) => t.label === activeLabel) || tabs[0];
  return (
    <div>
      <div role="tablist">
        {tabs.map((t) => (
          <button key={t.label} role="tab" aria-selected={t === current} onClick={() => setActiveLabel(t.label)}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{current.content}</div>
    </div>
  );
}

export default function App() {
  return <Tabs tabs={[{ label: "A", content: "a" }, { label: "B", content: "b" }]} />;
}
`,
          },
          note: "Storing an identifier instead of a position keeps the right tab selected even if tabs are added or reordered later.",
        },
      ],
    },
    {
      id: "w4-12",
      title: "FAQ accordion",
      difficulty: 2,
      prompt: `<p>Build <code>Faq</code> with a prop <code>items</code>: an array of <code>{ question, answer }</code>. Each question is a button with <code>aria-expanded</code>.
Clicking a question shows its answer; <b>only one answer is open at a time</b>, and clicking the open question closes it. Answers that are closed are not rendered at all.</p>`,
      hint: ["Store the open index, or <code>null</code> when all are closed.", "<code>onClick={() =&gt; setOpen(open === i ? null : i)}</code>"],
      files: {
        "App.jsx": `export function Faq({ items }) {
  return (
    <div className="divide-y rounded-xl border">
      {items.map((item) => (
        <div key={item.question} className="p-4">
          <button aria-expanded="false" className="w-full text-left font-medium">{item.question}</button>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Faq
        items={[
          { question: "How long is delivery?", answer: "2 to 5 working days." },
          { question: "Can I return items?", answer: "Yes, within 30 days." },
          { question: "Do you ship abroad?", answer: "We ship to 7 countries." },
        ]}
      />
    </div>
  );
}
`,
      },
      tests: `
const items = [
  { question: "Q1?", answer: "Answer one" },
  { question: "Q2?", answer: "Answer two" },
];
const q = (name) => screen.getByRole("button", { name });
test("all closed at first", () => {
  render(<mod.Faq items={items} />);
  expect(q("Q1?")).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("Answer one")).toBeNull();
});
test("clicking a question opens it", async () => {
  render(<mod.Faq items={items} />);
  await user.click(q("Q1?"));
  expect(q("Q1?")).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Answer one")).toBeInTheDocument();
});
test("only one open at a time", async () => {
  render(<mod.Faq items={items} />);
  await user.click(q("Q1?"));
  await user.click(q("Q2?"));
  expect(screen.queryByText("Answer one")).toBeNull();
  expect(screen.getByText("Answer two")).toBeInTheDocument();
  expect(q("Q1?")).toHaveAttribute("aria-expanded", "false");
});
test("clicking the open question closes it", async () => {
  render(<mod.Faq items={items} />);
  await user.click(q("Q2?"));
  await user.click(q("Q2?"));
  expect(screen.queryByText("Answer two")).toBeNull();
  expect(q("Q2?")).toHaveAttribute("aria-expanded", "false");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export function Faq({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="divide-y rounded-xl border">
      {items.map((item, i) => (
        <div key={item.question} className="p-4">
          <button
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full justify-between text-left font-medium"
          >
            {item.question}
            <span aria-hidden="true">{open === i ? "-" : "+"}</span>
          </button>
          {open === i && <p className="mt-2 text-slate-600">{item.answer}</p>}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Faq
        items={[
          { question: "How long is delivery?", answer: "2 to 5 working days." },
          { question: "Can I return items?", answer: "Yes, within 30 days." },
          { question: "Do you ship abroad?", answer: "We ship to 7 countries." },
        ]}
      />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";

type FaqItem = { question: string; answer: string };

export function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="divide-y rounded-xl border">
      {items.map((item, i) => (
        <div key={item.question} className="p-4">
          <button
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full justify-between text-left font-medium"
          >
            {item.question}
          </button>
          {open === i && <p className="mt-2 text-slate-600">{item.answer}</p>}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="max-w-md p-6">
      <Faq items={[{ question: "How long is delivery?", answer: "2 to 5 working days." }]} />
    </div>
  );
}
`,
          },
          note: "One piece of state for the whole list makes \"only one open\" automatic. The decorative +/- is <code>aria-hidden</code>, so it isn't read out and doesn't become part of the button's name.",
        },
      ],
      explain: "If each item kept its own <code>open</code> state, several could be open at once. Owning the state in the parent is what lets it enforce the rule.",
    },
    {
      id: "w4-13",
      title: "BOSS: The shopping cart",
      difficulty: 4,
      prompt: `<p>Build <code>Shop</code>, with a prop <code>items</code> (products with <code>id</code>, <code>name</code>, <code>price</code>):</p>
<ul>
<li><b>Product list:</b> each product shows its name and a button <b>Add to cart</b> with <code>aria-label="Add &lt;name&gt; to cart"</code>. Adding a product that's already in the cart increases its quantity.</li>
<li><b>Cart</b> in a <code>&lt;section aria-label="Cart"&gt;</code>. When empty it says <b>Your cart is empty</b>. Otherwise each line is an <code>&lt;li&gt;</code> with the name, <b>Qty: 2</b>, and buttons labelled <code>Increase &lt;name&gt;</code>, <code>Decrease &lt;name&gt;</code> and <code>Remove &lt;name&gt;</code> (as <code>aria-label</code>). Decreasing at quantity 1 removes the line.</li>
<li>Below the lines: <b>3 items</b> (the sum of quantities; <b>1 item</b> for one) and <b>Total: $1,947.00</b> using <code>formatPrice</code> from <code>shopverse</code>.</li>
</ul>`,
      hint: [
        "Store cart lines as <code>[{ id, qty }]</code> and look up the product in <code>items</code> when rendering.",
        "Add: if the line exists, <code>map</code> it to <code>{ ...line, qty: line.qty + 1 }</code>, else append <code>{ id, qty: 1 }</code>.",
        "Decrease: map the quantity down, then <code>filter((l) =&gt; l.qty &gt; 0)</code>.",
      ],
      files: {
        "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";

export function Shop({ items }) {
  return (
    <div className="grid gap-6 p-6 md:grid-cols-2">
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border p-3">
            <span>{p.name}</span>
            <button className="rounded bg-blue-600 px-3 py-1 text-sm text-white">Add to cart</button>
          </li>
        ))}
      </ul>
      <section aria-label="Cart" className="rounded-lg border p-4">
        <h2 className="mb-2 font-semibold">Cart</h2>
      </section>
    </div>
  );
}

export default function App() {
  return <Shop items={products.slice(0, 6)} />;
}
`,
      },
      tests: `
const cart = () => screen.getByRole("region", { name: "Cart" });
const btn = (name) => screen.getByRole("button", { name });
const lines = () => within(cart()).queryAllByRole("listitem");
test("starts empty", () => {
  render(<App />);
  expect(within(cart()).getByText("Your cart is empty")).toBeInTheDocument();
});
test("adding the same product twice increases its quantity", async () => {
  render(<App />);
  await user.click(btn("Add Nova X1 Smartphone to cart"));
  await user.click(btn("Add Nova X1 Smartphone to cart"));
  await user.click(btn("Add Pixelite 8 to cart"));
  expect(lines()).toHaveLength(2);
  expect(lines()[0]).toHaveTextContent("Nova X1 Smartphone");
  expect(lines()[0]).toHaveTextContent("Qty: 2");
  expect(within(cart()).queryByText("Your cart is empty")).toBeNull();
});
test("shows the item count and formatted total", async () => {
  render(<App />);
  await user.click(btn("Add Nova X1 Smartphone to cart"));
  await user.click(btn("Add Nova X1 Smartphone to cart"));
  await user.click(btn("Add Pixelite 8 to cart"));
  expect(cart()).toHaveTextContent("3 items");
  expect(cart()).toHaveTextContent("Total: $1,947.00");
});
test("increase, decrease (to removal) and remove", async () => {
  render(<App />);
  await user.click(btn("Add AeroBook 14 to cart"));
  await user.click(btn("Increase AeroBook 14"));
  expect(lines()[0]).toHaveTextContent("Qty: 2");
  await user.click(btn("Decrease AeroBook 14"));
  expect(cart()).toHaveTextContent("1 item");
  await user.click(btn("Decrease AeroBook 14"));
  expect(lines()).toHaveLength(0);
  expect(within(cart()).getByText("Your cart is empty")).toBeInTheDocument();
  await user.click(btn("Add Nova X1 Pro to cart"));
  await user.click(btn("Remove Nova X1 Pro"));
  expect(lines()).toHaveLength(0);
});
test("works with any products (cents add up)", async () => {
  render(<mod.Shop items={[{ id: 50, name: "Pencil", price: 9.99 }, { id: 51, name: "Ruler", price: 0.5 }]} />);
  await user.click(btn("Add Pencil to cart"));
  await user.click(btn("Increase Pencil"));
  await user.click(btn("Increase Pencil"));
  await user.click(btn("Add Ruler to cart"));
  expect(cart()).toHaveTextContent("4 items");
  expect(cart()).toHaveTextContent("Total: $30.47");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";

export function Shop({ items }) {
  const [cart, setCart] = useState([]); // [{ id, qty }]

  function add(id) {
    setCart((c) =>
      c.some((l) => l.id === id)
        ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { id, qty: 1 }]
    );
  }
  function change(id, delta) {
    setCart((c) => c.map((l) => (l.id === id ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0));
  }
  const remove = (id) => setCart((c) => c.filter((l) => l.id !== id));

  const rows = cart.map((l) => ({ ...l, product: items.find((p) => p.id === l.id) }));
  const count = rows.reduce((s, r) => s + r.qty, 0);
  const total = rows.reduce((s, r) => s + r.qty * r.product.price, 0);

  return (
    <div className="grid gap-6 p-6 md:grid-cols-2">
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border p-3">
            <span>{p.name} <span className="text-slate-500">{formatPrice(p.price)}</span></span>
            <button
              aria-label={"Add " + p.name + " to cart"}
              onClick={() => add(p.id)}
              className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
            >
              Add to cart
            </button>
          </li>
        ))}
      </ul>

      <section aria-label="Cart" className="rounded-lg border p-4">
        <h2 className="mb-2 font-semibold">Cart</h2>
        {rows.length === 0 ? (
          <p className="text-slate-500">Your cart is empty</p>
        ) : (
          <>
            <ul className="space-y-2">
              {rows.map(({ id, qty, product }) => (
                <li key={id} className="flex items-center gap-2">
                  <span className="flex-1">{product.name}</span>
                  <span className="text-sm">Qty: {qty}</span>
                  <button aria-label={"Decrease " + product.name} onClick={() => change(id, -1)} className="h-7 w-7 rounded border">-</button>
                  <button aria-label={"Increase " + product.name} onClick={() => change(id, 1)} className="h-7 w-7 rounded border">+</button>
                  <button aria-label={"Remove " + product.name} onClick={() => remove(id)} className="text-sm text-red-600">Remove</button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-slate-500">{count} {count === 1 ? "item" : "items"}</p>
            <p className="font-semibold">Total: {formatPrice(total)}</p>
          </>
        )}
      </section>
    </div>
  );
}

export default function App() {
  return <Shop items={products.slice(0, 6)} />;
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";

type Product = { id: number; name: string; price: number };
type Line = { id: number; qty: number };

export function Shop({ items }: { items: Product[] }) {
  const [cart, setCart] = useState<Line[]>([]);

  function add(id: number) {
    setCart((c) =>
      c.some((l) => l.id === id)
        ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { id, qty: 1 }]
    );
  }
  function change(id: number, delta: number) {
    setCart((c) => c.map((l) => (l.id === id ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0));
  }
  const remove = (id: number) => setCart((c) => c.filter((l) => l.id !== id));

  const rows = cart.map((l) => ({ ...l, product: items.find((p) => p.id === l.id)! }));
  const count = rows.reduce((s, r) => s + r.qty, 0);
  const total = rows.reduce((s, r) => s + r.qty * r.product.price, 0);

  return (
    <div className="grid gap-6 p-6 md:grid-cols-2">
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border p-3">
            <span>{p.name}</span>
            <button aria-label={"Add " + p.name + " to cart"} onClick={() => add(p.id)} className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
              Add to cart
            </button>
          </li>
        ))}
      </ul>
      <section aria-label="Cart" className="rounded-lg border p-4">
        <h2 className="mb-2 font-semibold">Cart</h2>
        {rows.length === 0 ? (
          <p className="text-slate-500">Your cart is empty</p>
        ) : (
          <>
            <ul className="space-y-2">
              {rows.map(({ id, qty, product }) => (
                <li key={id} className="flex items-center gap-2">
                  <span className="flex-1">{product.name}</span>
                  <span className="text-sm">Qty: {qty}</span>
                  <button aria-label={"Decrease " + product.name} onClick={() => change(id, -1)} className="h-7 w-7 rounded border">-</button>
                  <button aria-label={"Increase " + product.name} onClick={() => change(id, 1)} className="h-7 w-7 rounded border">+</button>
                  <button aria-label={"Remove " + product.name} onClick={() => remove(id)} className="text-sm text-red-600">Remove</button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-slate-500">{count} {count === 1 ? "item" : "items"}</p>
            <p className="font-semibold">Total: {formatPrice(total)}</p>
          </>
        )}
      </section>
    </div>
  );
}

export default function App() {
  return <Shop items={products.slice(0, 6)} />;
}
`,
          },
          note: "The cart stores only ids and quantities; names and prices come from the product list, so they can't go out of date. Count and total are derived with <code>reduce</code>. The <code>!</code> after <code>find</code> tells TypeScript the product is always there.",
        },
        {
          label: "an object keyed by id",
          files: {
            "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";

export function Shop({ items }) {
  const [qty, setQty] = useState({}); // { [id]: quantity }, in order of first add

  const setLine = (id, n) =>
    setQty((q) => {
      const next = { ...q };
      if (n <= 0) delete next[id];
      else next[id] = n;
      return next;
    });

  const lines = Object.keys(qty).map((id) => ({ product: items.find((p) => p.id === Number(id)), n: qty[id] }));
  const count = lines.reduce((s, l) => s + l.n, 0);
  const total = lines.reduce((s, l) => s + l.n * l.product.price, 0);

  return (
    <div className="space-y-4 p-6">
      {items.map((p) => (
        <div key={p.id}>
          {p.name}
          <button aria-label={"Add " + p.name + " to cart"} onClick={() => setLine(p.id, (qty[p.id] || 0) + 1)}>Add to cart</button>
        </div>
      ))}
      <section aria-label="Cart">
        {lines.length === 0 && <p>Your cart is empty</p>}
        <ul>
          {lines.map(({ product, n }) => (
            <li key={product.id}>
              {product.name} Qty: {n}
              <button aria-label={"Increase " + product.name} onClick={() => setLine(product.id, n + 1)}>+</button>
              <button aria-label={"Decrease " + product.name} onClick={() => setLine(product.id, n - 1)}>-</button>
              <button aria-label={"Remove " + product.name} onClick={() => setLine(product.id, 0)}>Remove</button>
            </li>
          ))}
        </ul>
        {count > 0 && (
          <>
            <p>{count} {count === 1 ? "item" : "items"}</p>
            <p>Total: {formatPrice(total)}</p>
          </>
        )}
      </section>
    </div>
  );
}

export default function App() {
  return <Shop items={products.slice(0, 6)} />;
}
`,
          },
          note: "An object keyed by id makes lookups direct. It's still copied before changing (<code>{ ...q }</code>), so the update is immutable. Integer-like keys are ordered numerically in JavaScript objects, so this version lists lines by id rather than by when they were added: fine here, but an array keeps the order you'd expect.",
        },
      ],
    },
  ],
});
