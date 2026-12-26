import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-15",
  title: "Feed grid: static, then fetched",
  difficulty: 1,
  companies: ["Atlassian"],
  prompt: `<p>About 20 minutes in the real round. First the layout, with data you already have.</p>
<ul>
<li>Write <code>FeedGrid</code> in <code>FeedGrid.jsx</code>. It takes <code>feeds</code>: <code>{ feed_id, feed_text, createdAt }</code>.</li>
<li>Show at most six feeds, one <code>&lt;li&gt;</code> each, in a grid of 2 rows by 3 columns (class <code>grid-cols-3</code> on the list).</li>
<li>Each shows its text and its day in a <code>&lt;time&gt;</code> with <code>dateTime</code> set to <code>createdAt</code>.</li>
<li><code>App</code> renders the grid with <code>STATIC_FEEDS</code> from <code>feeds.js</code>.</li>
</ul>`,
  hint: [`<code>display: grid</code> with <code>grid-template-columns: repeat(3, 1fr)</code> makes the rows by itself.`],
  files: {
    "App.jsx": `import { STATIC_FEEDS } from "./feeds";

export default function App() {
  // TODO
  return <p>{STATIC_FEEDS.length} feeds</p>;
}
`,
    "FeedGrid.jsx": `export default function FeedGrid({ feeds }) {
  // TODO
  return null;
}
`,
    "feeds.js": `export const STATIC_FEEDS = [
  { feed_id: "f1", feed_text: "Sprint 12 has started", createdAt: "2026-05-04T09:00:00Z" },
  { feed_id: "f2", feed_text: "Release notes published", createdAt: "2026-05-04T11:30:00Z" },
  { feed_id: "f3", feed_text: "Build server upgraded", createdAt: "2026-05-05T08:15:00Z" },
  { feed_id: "f4", feed_text: "Design review at noon", createdAt: "2026-05-05T10:00:00Z" },
  { feed_id: "f5", feed_text: "Two new teammates", createdAt: "2026-05-06T07:45:00Z" },
  { feed_id: "f6", feed_text: "Incident 88 resolved", createdAt: "2026-05-06T16:20:00Z" },
  { feed_id: "f7", feed_text: "Retro notes are ready", createdAt: "2026-05-07T15:00:00Z" },
];

// The pretend server. Tests change these settings.
export const server = { delay: 600, fail: false, calls: 0 };

export async function fetchFeeds() {
  server.calls++;
  const { delay, fail } = server;
  await new Promise((resolve) => setTimeout(resolve, delay));
  if (fail) throw new Error("503");
  return STATIC_FEEDS;
}
`,
  },
  tests: `
import FeedGrid from "./FeedGrid";
import { server, STATIC_FEEDS } from "./feeds";
test("the grid has three columns and at most six feeds", () => {
  render(<FeedGrid feeds={STATIC_FEEDS} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(6);
  expect(screen.getByRole("list")).toHaveClass("grid-cols-3");
  expect(screen.queryByText("Retro notes are ready")).toBeNull();
});
test("each feed shows its text and a machine-readable date", () => {
  const { container } = render(<FeedGrid feeds={[{ feed_id: "x", feed_text: "Hi", createdAt: "2025-02-03T10:00:00Z" }]} />);
  expect(screen.getByText("Hi")).toBeInTheDocument();
  expect(container.querySelector("time").getAttribute("datetime")).toBe("2025-02-03T10:00:00Z");
});
test("App shows the feeds", async () => {
  Object.assign(server, { delay: 10, fail: false });
  render(<App />);
  expect(await screen.findByText("Sprint 12 has started")).toBeInTheDocument();
});`,
  followUps: [
    {
      title: "Now from the API",
      prompt: `<p>Load the feeds with <code>fetchFeeds()</code> from <code>feeds.js</code> instead. Show <b>Loading feeds...</b> meanwhile. When it fails, show <b>Could not load the feeds</b> and a button <b>Try again</b>. Be ready to explain every hook you use.</p>`,
      tests: `
test("shows a loading message, then the feeds", async () => {
  Object.assign(server, { delay: 60, fail: false, calls: 0 });
  render(<App />);
  expect(screen.getByText("Loading feeds...")).toBeInTheDocument();
  expect(await screen.findAllByRole("listitem")).toHaveLength(6);
  expect(screen.queryByText("Loading feeds...")).toBeNull();
  expect(server.calls).toBe(1);
});
test("a failure can be retried", async () => {
  Object.assign(server, { delay: 10, fail: true });
  render(<App />);
  expect(await screen.findByText("Could not load the feeds")).toBeInTheDocument();
  server.fail = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findAllByRole("listitem")).toHaveLength(6);
  expect(screen.queryByText("Could not load the feeds")).toBeNull();
});`,
    },
  ],
  solutions: [
    {
      label: "one status, one effect",
      files: {
        "FeedGrid.jsx": `export default function FeedGrid({ feeds }) {
  return (
    <ul className="grid grid-cols-3 gap-4">
      {feeds.slice(0, 6).map((feed) => (
        <li key={feed.feed_id} className="flex min-h-28 flex-col justify-between rounded-xl border p-4">
          <p className="font-medium">{feed.feed_text}</p>
          <time dateTime={feed.createdAt} className="text-sm text-slate-500">
            {new Date(feed.createdAt).toLocaleDateString("en", { day: "numeric", month: "short" })}
          </time>
        </li>
      ))}
    </ul>
  );
}
`,
        "App.jsx": `import { useEffect, useState } from "react";
import FeedGrid from "./FeedGrid";
import { fetchFeeds } from "./feeds";

export default function App() {
  const [feeds, setFeeds] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetchFeeds().then(
      (data) => !ignore && setFeeds(data),
      () => !ignore && setFailed(true),
    );
    return () => {
      ignore = true;
    };
  }, [attempt]);

  function retry() {
    setFailed(false);
    setAttempt((n) => n + 1);
  }

  return (
    <main className="p-6">
      {failed ? (
        <div role="alert">
          <p>Could not load the feeds</p>
          <button onClick={retry} className="mt-2 rounded border px-3 py-1">
            Try again
          </button>
        </div>
      ) : feeds ? (
        <FeedGrid feeds={feeds} />
      ) : (
        <p>Loading feeds...</p>
      )}
    </main>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> a component that takes <code>feeds</code> as a prop, so moving from static data to an API changes only <code>App</code>. The candidate who reported this ran out of time for the design question that followed: finish the layout quickly.`,
};
