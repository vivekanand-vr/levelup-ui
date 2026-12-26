import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-31",
  title: "Fix this React app",
  difficulty: 3,
  companies: ["Amazon", "Walmart", "Wayfair"],
  prompt: `<p>Candidates reported being given an unfamiliar app with bugs, but not its code. This one is ours: a small task tracker with <b>five bugs</b> from users' reports. Fix them without rewriting the app.</p>
<ol>
<li>"I tick a task and nothing happens."</li>
<li>"The timer jumps to 1 second and stops." It should count every <code>tickMs</code>.</li>
<li>"I wrote a note on a task, deleted the task above it, and my note moved to another task."</li>
<li>"When I switch to another project, I still see the tasks of the first one." If you switch quickly, a slow answer must not win either.</li>
<li>"<b>0</b> appears in the corner when everything is done." It should show <b>All done</b> instead.</li>
</ol>`,
  hint: [
    `1: the same array comes back from the update. 3: look at the <code>key</code>. 5: <code>0 &amp;&amp; …</code> is 0.`,
    `2: the interval's function remembers the <code>seconds</code> of the first render. 4: look at the dependency array, and add a cleanup.`,
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import TaskList from "./TaskList";
import Timer from "./Timer";

export default function App({ tickMs = 1000 }) {
  const [project, setProject] = useState("web");
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <div className="flex gap-3">
        {["web", "mobile"].map((name) => (
          <button key={name} aria-pressed={name === project} onClick={() => setProject(name)} className="aria-pressed:font-bold">
            {name}
          </button>
        ))}
        <Timer tickMs={tickMs} />
      </div>
      <TaskList project={project} />
    </main>
  );
}
`,
    "TaskList.jsx": `import { useEffect, useState } from "react";
import { fetchTasks } from "./api";
import Task from "./Task";

export default function TaskList({ project }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetchTasks(project).then(setTasks);
  }, []);

  function toggle(id) {
    const task = tasks.find((t) => t.id === id);
    task.done = !task.done;
    setTasks(tasks);
  }

  const open = tasks.filter((t) => !t.done).length;

  return (
    <section>
      <p data-testid="open">{open && \`\${open} open\`}</p>
      <ul className="space-y-2">
        {tasks.map((task, i) => (
          <Task key={i} task={task} onToggle={() => toggle(task.id)} onDelete={() => setTasks(tasks.filter((t) => t.id !== task.id))} />
        ))}
      </ul>
    </section>
  );
}
`,
    "Task.jsx": `export default function Task({ task, onToggle, onDelete }) {
  return (
    <li className="flex items-center gap-3 rounded border p-2">
      <label className="flex-1">
        <input type="checkbox" checked={task.done} onChange={onToggle} /> {task.title}
      </label>
      <input aria-label={\`Note for \${task.title}\`} placeholder="Note" className="w-28 border-b" />
      <button aria-label={\`Delete \${task.title}\`} onClick={onDelete}>
        ✕
      </button>
    </li>
  );
}
`,
    "Timer.jsx": `import { useEffect, useState } from "react";

export default function Timer({ tickMs }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds(seconds + 1), tickMs);
    return () => clearInterval(id);
  }, []);

  return <span role="timer">{seconds} s</span>;
}
`,
    "api.js": `const TASKS = {
  web: ["Fix the header", "Write tests", "Update the docs"],
  mobile: ["Dark mode", "App icon"],
};

// The pretend server. Tests change these settings.
export const server = { delay: { web: 200, mobile: 200 } };

export async function fetchTasks(project) {
  await new Promise((resolve) => setTimeout(resolve, server.delay[project]));
  return TASKS[project].map((title, i) => ({ id: \`\${project}-\${i}\`, title, done: false }));
}
`,
  },
  tests: `
import { server } from "./api";
const start = async (delay) => { server.delay = { web: 10, mobile: 10, ...delay }; const r = render(<App tickMs={40} />); await screen.findByText("Fix the header"); return r; };
const box = (name) => screen.getByRole("checkbox", { name });
const tasks = () => screen.queryAllByRole("listitem").map((l) => l.querySelector("label").textContent.trim());
test("1. a task can be ticked and unticked", async () => {
  await start();
  await user.click(box("Write tests"));
  expect(box("Write tests")).toBeChecked();
  expect(screen.getByTestId("open")).toHaveTextContent("2 open");
  await user.click(box("Write tests"));
  expect(box("Write tests")).not.toBeChecked();
});
test("2. the timer keeps counting", async () => {
  await start();
  await waitFor(() => expect(parseInt(screen.getByRole("timer").textContent)).toBeGreaterThan(3));
});
test("3. a note stays with its task", async () => {
  await start();
  await user.type(screen.getByLabelText("Note for Write tests"), "ask Ana");
  await user.click(screen.getByRole("button", { name: "Delete Fix the header" }));
  expect(tasks()).toEqual(["Write tests", "Update the docs"]);
  expect(screen.getByLabelText("Note for Write tests")).toHaveValue("ask Ana");
  expect(screen.getByLabelText("Note for Update the docs")).toHaveValue("");
});
test("4. switching projects loads the right tasks", async () => {
  await start();
  await user.click(screen.getByRole("button", { name: "mobile" }));
  await waitFor(() => expect(tasks()).toEqual(["Dark mode", "App icon"]));
});
test("4. a slow old answer does not win", async () => {
  await start({ mobile: 120 });
  fireEvent.click(screen.getByRole("button", { name: "mobile" }));
  fireEvent.click(screen.getByRole("button", { name: "web" }));
  await act(() => sleep(200));
  expect(tasks()).toEqual(["Fix the header", "Write tests", "Update the docs"]);
});
test("5. says when everything is done", async () => {
  await start();
  for (const c of screen.getAllByRole("checkbox")) await user.click(c);
  expect(screen.getByTestId("open").textContent).toBe("All done");
});`,
  solutions: [
    {
      label: "five small changes",
      files: {
        "TaskList.jsx": `import { useEffect, useState } from "react";
import { fetchTasks } from "./api";
import Task from "./Task";

export default function TaskList({ project }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    let ignore = false;
    fetchTasks(project).then((loaded) => {
      if (!ignore) setTasks(loaded);
    });
    return () => {
      ignore = true; // the project has changed: this answer is outdated
    };
  }, [project]);

  function toggle(id) {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  const open = tasks.filter((t) => !t.done).length;

  return (
    <section>
      <p data-testid="open">{open > 0 ? \`\${open} open\` : tasks.length > 0 && "All done"}</p>
      <ul className="space-y-2">
        {tasks.map((task) => (
          <Task key={task.id} task={task} onToggle={() => toggle(task.id)} onDelete={() => setTasks(tasks.filter((t) => t.id !== task.id))} />
        ))}
      </ul>
    </section>
  );
}
`,
        "Timer.jsx": `import { useEffect, useState } from "react";

export default function Timer({ tickMs }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), tickMs);
    return () => clearInterval(id);
  }, [tickMs]);

  return <span role="timer">{seconds} s</span>;
}
`,
      },
      note: `Bugs 2 and 4 are both reported by the ESLint rule <code>react-hooks/exhaustive-deps</code>. Saying "I would turn the linter on first" is a good start for this round.`,
    },
  ],
  traps: [
    {
      label: "the race is still there",
      files: {
        "TaskList.jsx": `import { useEffect, useState } from "react";
import { fetchTasks } from "./api";
import Task from "./Task";
export default function TaskList({ project }) {
  const [tasks, setTasks] = useState([]);
  useEffect(() => { fetchTasks(project).then(setTasks); }, [project]);
  const open = tasks.filter((t) => !t.done).length;
  return (<section><p data-testid="open">{open ? open + " open" : "All done"}</p><ul>{tasks.map((t) => <Task key={t.id} task={t} onToggle={() => setTasks(tasks.map((x) => (x === t ? { ...t, done: !t.done } : x)))} onDelete={() => setTasks(tasks.filter((x) => x !== t))} />)}</ul></section>);
}
`,
        "Timer.jsx": `import { useEffect, useState } from "react";
export default function Timer({ tickMs }) { const [s, setS] = useState(0); useEffect(() => { const id = setInterval(() => setS((x) => x + 1), tickMs); return () => clearInterval(id); }, []); return <span role="timer">{s} s</span>; }
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> how you work. Reproduce the bug, name the cause, change as little as possible, check again. Rewriting the component hides which line was wrong.`,
};
