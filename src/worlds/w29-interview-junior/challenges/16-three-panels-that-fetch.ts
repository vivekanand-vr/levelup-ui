import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-16",
  title: "Three panels that fetch",
  difficulty: 2,
  companies: ["Amazon"],
  prompt: `<p>Show three buttons, <b>1</b>, <b>2</b> and <b>3</b>. Each opens its own panel, which loads its text with <code>fetchPanel(id)</code> from <code>api.js</code>.</p>
<ul>
<li>A panel is a <code>&lt;section&gt;</code> with the accessible name <b>Panel 1</b>. It shows <b>Loading...</b>, then the text.</li>
<li>Several panels can be open. Each has a button <b>Close panel 1</b>. Pressing the number of an open panel does nothing.</li>
<li>Opening a panel again shows its text at once: each panel is fetched only once.</li>
</ul>`,
  hint: [`Keep what is open and what is loaded apart: closing a panel must not throw its text away.`],
  files: {
    "App.jsx": `import { fetchPanel } from "./api";

export default function App() {
  // TODO
  return <button>1</button>;
}
`,
    "api.js": `const TEXTS = { 1: "Orders are up 12% this week.", 2: "Three products are low in stock.", 3: "Two reviews need an answer." };

// The pretend server. Tests change these settings.
export const server = { delay: 500, failing: [], calls: [] };

export async function fetchPanel(id) {
  server.calls.push(id);
  const fail = server.failing.includes(id);
  await new Promise((resolve) => setTimeout(resolve, server.delay));
  if (fail) throw new Error("500");
  return { id, text: TEXTS[id] };
}
`,
  },
  tests: `
import { server } from "./api";
const reset = (over) => Object.assign(server, { delay: 15, failing: [], calls: [] }, over);
const press = (name) => user.click(screen.getByRole("button", { name }));
const panel = (n) => screen.queryByRole("region", { name: "Panel " + n });
test("a panel loads its text", async () => {
  reset({ delay: 60 });
  render(<App />);
  expect(panel(2)).toBeNull();
  await press("2");
  expect(panel(2)).toHaveTextContent("Loading...");
  await waitFor(() => expect(panel(2)).toHaveTextContent("Three products are low in stock."));
  expect(panel(2)).not.toHaveTextContent("Loading...");
});
test("panels are independent", async () => {
  reset();
  render(<App />);
  await press("1");
  await press("3");
  await waitFor(() => expect(panel(3)).toHaveTextContent("Two reviews need an answer."));
  await press("Close panel 3");
  expect(panel(3)).toBeNull();
  expect(panel(1)).toHaveTextContent("Orders are up 12% this week.");
});
test("each panel is fetched once", async () => {
  reset();
  render(<App />);
  await press("1");
  await press("1");
  await waitFor(() => expect(panel(1)).toHaveTextContent("Orders are up"));
  await press("Close panel 1");
  await press("1");
  expect(panel(1)).toHaveTextContent("Orders are up 12% this week.");
  expect(server.calls).toEqual([1]);
});`,
  followUps: [
    {
      title: "One of them fails",
      prompt: `<p>When a panel cannot load, only that panel says <b>Could not load this panel</b> and offers <b>Try again</b>. The others keep working.</p>`,
      tests: `
test("a failing panel does not take the others down, and can be retried", async () => {
  reset({ failing: [2] });
  render(<App />);
  await press("1");
  await press("2");
  await waitFor(() => expect(panel(2)).toHaveTextContent("Could not load this panel"));
  await waitFor(() => expect(panel(1)).toHaveTextContent("Orders are up"));
  server.failing = [];
  await press("Try again");
  await waitFor(() => expect(panel(2)).toHaveTextContent("Three products are low in stock."));
  expect(server.calls).toEqual([1, 2, 2]);
});`,
    },
  ],
  solutions: [
    {
      label: "a record of requests by panel",
      files: {
        "App.jsx": `import { useRef, useState } from "react";
import { fetchPanel } from "./api";

const IDS = [1, 2, 3];

export default function App() {
  const [open, setOpen] = useState([]);
  const [data, setData] = useState({}); // id -> { status: "loading" | "ready" | "error", text }
  const requested = useRef(new Set());

  async function load(id) {
    if (requested.current.has(id)) return;
    requested.current.add(id);
    setData((prev) => ({ ...prev, [id]: { status: "loading" } }));
    try {
      const { text } = await fetchPanel(id);
      setData((prev) => ({ ...prev, [id]: { status: "ready", text } }));
    } catch {
      requested.current.delete(id); // allow another try
      setData((prev) => ({ ...prev, [id]: { status: "error" } }));
    }
  }

  function openPanel(id) {
    if (open.includes(id)) return;
    setOpen([...open, id]);
    load(id);
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <div className="flex gap-2">
        {IDS.map((id) => (
          <button key={id} onClick={() => openPanel(id)} className="size-12 rounded-xl border text-lg font-bold">
            {id}
          </button>
        ))}
      </div>
      {IDS.filter((id) => open.includes(id)).map((id) => (
        <section key={id} aria-label={\`Panel \${id}\`} className="rounded-xl border p-4">
          <button
            aria-label={\`Close panel \${id}\`}
            onClick={() => setOpen(open.filter((x) => x !== id))}
            className="float-right px-2 text-slate-500"
          >
            ✕
          </button>
          {data[id].status === "loading" && <p>Loading...</p>}
          {data[id].status === "ready" && <p>{data[id].text}</p>}
          {data[id].status === "error" && (
            <div role="alert">
              <p>Could not load this panel</p>
              <button onClick={() => load(id)} className="underline">
                Try again
              </button>
            </div>
          )}
        </section>
      ))}
    </main>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> you ask what "open again" should do before you build it. A <code>&lt;Panel id&gt;</code> that fetches in an effect is simpler, but refetches every time it opens.`,
};
