import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-05",
  title: "To-do app, the interview version",
  difficulty: 2,
  companies: ["Microsoft", "Amazon", "Atlassian", "Intuit", "ServiceNow", "SaaS Labs", "Arctic Wolf", "FanCode"],
  prompt: `<p>The classic. Build it cleanly, because the follow-ups come fast.</p>
<ul>
<li>A text box labelled <b>New todo</b> and a button <b>Add</b> (Enter works too). Trim the text, ignore empty ones, and clear the box after adding.</li>
<li>Todos are <code>&lt;li&gt;</code>s in a list. Each has a checkbox named after the todo and a button <b>Delete</b> + its text, such as <b>Delete Buy milk</b>.</li>
<li>Buttons <b>All</b>, <b>Active</b> and <b>Completed</b> filter the list; the current one has <code>aria-pressed="true"</code>.</li>
<li>Show <b>1 item left</b> or <b>2 items left</b>: the number of active todos, whatever the filter.</li>
</ul>`,
  hint: [`State: the todos and the filter. The visible list and the number left are calculated while rendering.`],
  files: {
    "App.jsx": `export default function App() {
  // TODO
  return <h1 className="p-6 text-xl font-bold">Todos</h1>;
}
`,
  },
  tests: `
const items = () => screen.queryAllByRole("listitem");
// clear first: user-event keeps its own idea of the value when a form is reset
const type = async (text) => { const box = screen.getByLabelText("New todo"); await user.clear(box); await user.type(box, text); };
const add = async (...texts) => { for (const t of texts) await type(t + "{Enter}"); };
const press = (name) => user.click(screen.getByRole("button", { name }));
test("adds trimmed todos and ignores empty ones", async () => {
  localStorage.clear();
  render(<App />);
  await add("  Buy milk ");
  await type("   ");
  await press("Add");
  expect(items()).toHaveLength(1);
  expect(screen.getByRole("checkbox", { name: "Buy milk" })).not.toBeChecked();
  expect(screen.getByText("1 item left")).toBeInTheDocument();
});
test("the box is cleared after adding", async () => {
  localStorage.clear();
  render(<App />);
  await add("Buy milk");
  expect(screen.getByLabelText("New todo")).toHaveValue("");
});
test("completes and deletes, even with equal texts", async () => {
  localStorage.clear();
  render(<App />);
  await add("Call", "Call", "Write");
  await user.click(screen.getAllByRole("checkbox", { name: "Call" })[0]);
  expect(screen.getAllByRole("checkbox", { name: "Call" })[1]).not.toBeChecked();
  expect(screen.getByText("2 items left")).toBeInTheDocument();
  await user.click(screen.getAllByRole("button", { name: "Delete Call" })[0]);
  expect(items()).toHaveLength(2);
  expect(screen.getByText("2 items left")).toBeInTheDocument();
});
test("filters without losing anything", async () => {
  localStorage.clear();
  render(<App />);
  await add("Read", "Write");
  await user.click(screen.getByRole("checkbox", { name: "Read" }));
  await press("Active");
  expect(items()).toHaveLength(1);
  expect(items()[0]).toHaveTextContent("Write");
  expect(screen.getByRole("button", { name: "Active" })).toHaveAttribute("aria-pressed", "true");
  await press("Completed");
  expect(items()[0]).toHaveTextContent("Read");
  expect(screen.getByText("1 item left")).toBeInTheDocument();
  await press("All");
  expect(items()).toHaveLength(2);
});`,
  followUps: [
    {
      title: "Edit in place",
      prompt: `<p>Each todo gets a button <b>Edit</b> + its text. It turns the text into a focused text box labelled <b>Edit todo</b>. Enter saves the trimmed text, Escape cancels, and saving an empty text deletes the todo.</p>`,
      tests: `
test("Enter saves, Escape cancels, empty deletes", async () => {
  localStorage.clear();
  render(<App />);
  await add("Buy milk");
  await press("Edit Buy milk");
  const box = screen.getByLabelText("Edit todo");
  expect(box).toHaveFocus();
  expect(box).toHaveValue("Buy milk");
  await user.clear(box);
  await user.type(box, " Buy bread {Enter}");
  expect(screen.getByRole("checkbox", { name: "Buy bread" })).toBeInTheDocument();
  await press("Edit Buy bread");
  await user.type(screen.getByLabelText("Edit todo"), " and jam{Escape}");
  expect(screen.getByRole("checkbox", { name: "Buy bread" })).toBeInTheDocument();
  await press("Edit Buy bread");
  await user.clear(screen.getByLabelText("Edit todo"));
  await user.keyboard("{Enter}");
  expect(items()).toHaveLength(0);
});`,
    },
    {
      title: "Survive a reload",
      prompt: `<p>Keep the todos in <code>localStorage</code> under the key <code>todos</code>. Damaged data in storage must not break the page: start with an empty list.</p>`,
      tests: `
test("todos are back after a reload", async () => {
  localStorage.clear();
  const { unmount } = render(<App />);
  await add("Read", "Write");
  await user.click(screen.getByRole("checkbox", { name: "Read" }));
  unmount();
  render(<App />);
  expect(items()).toHaveLength(2);
  expect(screen.getByRole("checkbox", { name: "Read" })).toBeChecked();
  await add("Rest");
  expect(items()).toHaveLength(3);
  expect(screen.getByText("2 items left")).toBeInTheDocument();
});
test("damaged storage is ignored", () => {
  localStorage.setItem("todos", "{oops");
  render(<App />);
  expect(items()).toHaveLength(0);
});`,
    },
  ],
  solutions: [
    {
      label: "one array, a TodoItem component",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

const FILTERS = {
  All: () => true,
  Active: (todo) => !todo.done,
  Completed: (todo) => todo.done,
};

function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem("todos"));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function TodoItem({ todo, onChange, onDelete }) {
  const [editing, setEditing] = useState(false);

  function save(value) {
    const text = value.trim();
    setEditing(false);
    if (text) onChange({ ...todo, text });
    else onDelete();
  }

  return (
    <li className="flex items-center gap-3 px-4 py-2">
      {editing ? (
        <input
          autoFocus
          aria-label="Edit todo"
          defaultValue={todo.text}
          onKeyDown={(e) => {
            if (e.key === "Enter") save(e.target.value);
            if (e.key === "Escape") setEditing(false);
          }}
          className="flex-1 rounded border px-2"
        />
      ) : (
        <>
          <label className="flex flex-1 items-center gap-2">
            <input type="checkbox" checked={todo.done} onChange={(e) => onChange({ ...todo, done: e.target.checked })} />
            <span className={todo.done ? "text-slate-400 line-through" : ""}>{todo.text}</span>
          </label>
          <button aria-label={\`Edit \${todo.text}\`} onClick={() => setEditing(true)} className="text-sm text-blue-700">
            Edit
          </button>
          <button aria-label={\`Delete \${todo.text}\`} onClick={onDelete} className="text-sm text-red-700">
            Delete
          </button>
        </>
      )}
    </li>
  );
}

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [filter, setFilter] = useState("All");
  const left = todos.filter(FILTERS.Active).length;

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  function handleAdd(e) {
    e.preventDefault();
    const text = new FormData(e.target).get("text").trim();
    e.target.reset();
    if (text) setTodos([...todos, { id: Date.now() + Math.random(), text, done: false }]);
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-xl font-bold">Todos</h1>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input name="text" aria-label="New todo" className="flex-1 rounded-lg border px-3 py-2" />
        <button className="rounded-lg bg-blue-600 px-4 text-white">Add</button>
      </form>
      <div className="flex gap-2">
        {Object.keys(FILTERS).map((name) => (
          <button
            key={name}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className="rounded-full border px-3 py-1 text-sm aria-pressed:bg-slate-900 aria-pressed:text-white"
          >
            {name}
          </button>
        ))}
      </div>
      <ul className="divide-y rounded-xl border">
        {todos.filter(FILTERS[filter]).map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onChange={(changed) => setTodos(todos.map((t) => (t.id === todo.id ? changed : t)))}
            onDelete={() => setTodos(todos.filter((t) => t.id !== todo.id))}
          />
        ))}
      </ul>
      <p className="text-sm text-slate-500">
        {left} {left === 1 ? "item" : "items"} left
      </p>
    </main>
  );
}
`,
      },
      note: `<code>useState(loadTodos)</code> reads storage once, on the first render. Reading it in an effect instead would first save the empty list over the stored one.`,
    },
  ],
  explain: `<b>What interviewers look for:</b> stable ids, no <code>visibleTodos</code> in state, and a component split that makes "edit" easy to add.`,
};
