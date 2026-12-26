import type { Challenge } from "../../types";

const app = (imports: string, panels: string) => `import { ${imports} } from "react";
import ReviewForm from "./ReviewForm";
import Viewers from "./Viewers";

const TABS = ["Review", "Live"];

export default function App() {
  const [tab, setTab] = useState("Review");
  return (
    <div className="space-y-4 p-4">
      <div className="flex gap-2">
        {TABS.map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)} className="rounded-full border border-slate-300 px-3 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white">
            {t}
          </button>
        ))}
      </div>
${panels}
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w24-04",
  title: "Tabs that remember",
  difficulty: 2,
  prompt: `<p>The product page has two tabs. A shopper writes half a review, looks at <b>Live</b>, comes back, and the text is gone. Keep both panels alive with <code>&lt;Activity&gt;</code> in <code>App.jsx</code>:</p>
<ul>
<li>Only the open tab's panel can be seen.</li>
<li>The review text survives switching tabs, and so does the number of refreshes in <b>Live</b>.</li>
<li>While <b>Live</b> is hidden, its connection must be closed (its effect is cleaned up).</li>
</ul>`,
  hint: [
    "<code>import { Activity } from \"react\"</code>, and wrap <b>each</b> panel: <code>&lt;Activity mode={tab === \"Review\" ? \"visible\" : \"hidden\"}&gt;</code>.",
    "Hiding with CSS or the <code>hidden</code> attribute keeps the text too, but leaves the connection open.",
  ],
  files: {
    "App.jsx": app(
      "useState",
      `      {/* TODO: these are thrown away when the tab changes */}
      {tab === "Review" && <ReviewForm />}
      {tab === "Live" && <Viewers />}`,
    ),
    "ReviewForm.jsx": `import { useState } from "react";

export default function ReviewForm() {
  const [text, setText] = useState("");
  return (
    <label className="block">
      Your review
      <textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 block w-full rounded border border-slate-300 p-2" />
    </label>
  );
}
`,
    "Viewers.jsx": `import { useEffect, useState } from "react";
import { connections } from "./live";

export default function Viewers() {
  const [refreshes, setRefreshes] = useState(0);
  useEffect(() => {
    connections.open += 1;
    return () => {
      connections.open -= 1;
    };
  }, []);
  return (
    <div>
      <p>12 people are looking at this product. Refreshed {refreshes} times.</p>
      <button onClick={() => setRefreshes(refreshes + 1)} className="rounded bg-slate-200 px-3 py-1">Refresh</button>
    </div>
  );
}
`,
    "live.js": `// How many live connections are open right now
export const connections = { open: 0 };
`,
  },
  entry: "App.jsx",
  tests: `
import { connections } from "./live";
const open = (name) => user.click(screen.getByRole("button", { name }));
test("shows one panel at a time", async () => {
  render(<App />);
  expect(screen.getByRole("textbox", { name: "Your review" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Refresh" })).toBeNull();
  await open("Live");
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.getByRole("button", { name: "Refresh" })).toBeInTheDocument();
});
test("both panels keep their state", async () => {
  render(<App />);
  await user.type(screen.getByRole("textbox"), "Great phone, but");
  await open("Live");
  await open("Refresh");
  await open("Review");
  expect(screen.getByRole("textbox")).toHaveValue("Great phone, but");
  await open("Live");
  expect(screen.getByText(/Refreshed 1 times/)).toBeInTheDocument();
});
test("the live connection is open only while its tab is", async () => {
  render(<App />);
  expect(connections.open).toBe(0);
  await open("Live");
  expect(connections.open).toBe(1);
  await open("Review");
  expect(connections.open).toBe(0);
});`,
  solutions: [
    {
      label: "Activity",
      files: {
        "App.jsx": app(
          "Activity, useState",
          `      <Activity mode={tab === "Review" ? "visible" : "hidden"}>
        <ReviewForm />
      </Activity>
      <Activity mode={tab === "Live" ? "visible" : "hidden"}>
        <Viewers />
      </Activity>`,
        ),
      },
      note: "Hidden children stay in the DOM with <code>display: none</code>, keep their state and render at low priority, and their effects are cleaned up. Moving the text up into <code>App</code> would also save it, but then <code>App</code> has to know about every field of every panel.",
    },
  ],
  traps: [
    {
      label: "hiding with an attribute",
      files: {
        "App.jsx": app(
          "useState",
          `      <div hidden={tab !== "Review"}><ReviewForm /></div>
      <div hidden={tab !== "Live"}><Viewers /></div>`,
        ),
      },
    },
  ],
};
