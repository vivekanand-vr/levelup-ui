import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-29",
  title: "Job board with load more",
  difficulty: 2,
  companies: ["Walmart"],
  prompt: `<p>Build a job board on an API in the style of Hacker News: <code>fetchJobIds()</code> returns <b>all</b> ids at once, and <code>fetchJob(id)</code> returns one job <code>{ id, title, by, url, time }</code> (<code>time</code> in seconds). Both are in <code>api.js</code>.</p>
<ul>
<li>Show the first <b>six</b> jobs as <code>&lt;article&gt;</code>s in the order of the ids: the title (a link to <code>url</code>, or plain text without one), <b>By acme</b>, and the date.</li>
<li><b>Load more</b> adds the next six. Meanwhile it reads <b>Loading...</b> and is disabled. It disappears after the last job.</li>
<li>The ids are fetched once, the jobs of a page all at the same time, and no job twice.</li>
</ul>`,
  hint: [`<code>Promise.all(ids.slice(from, from + 6).map(fetchJob))</code> loads a page in parallel and keeps the order.`],
  files: {
    "App.jsx": `import { fetchJob, fetchJobIds } from "./api";

export default function App() {
  // TODO
  return <h1>Jobs</h1>;
}
`,
    "api.js": `const JOBS = Array.from({ length: 14 }, (_, i) => ({
  id: 900 - i * 7,
  title: \`Frontend engineer \${i + 1}\`,
  by: ["acme", "globex", "initech"][i % 3],
  url: i % 5 === 1 ? undefined : \`https://example.com/jobs/\${i + 1}\`,
  time: 1782000000 - i * 86400,
}));

// The pretend server. Tests change these settings.
export const server = { delay: 300, calls: [], fail: false };

async function answer(name, data, wait) {
  server.calls.push(name);
  const { fail } = server;
  await new Promise((resolve) => setTimeout(resolve, wait));
  if (fail) throw new Error("500");
  return data;
}

export const fetchJobIds = () => answer("ids", JOBS.map((job) => job.id), server.delay);

// Not every answer takes the same time
export const fetchJob = (id) => answer(id, JOBS.find((job) => job.id === id), server.delay * (1 + (id % 4) / 4));
`,
  },
  tests: `
import { server } from "./api";
const start = (over) => { Object.assign(server, { delay: 10, calls: [], fail: false }, over); return render(<App />); };
const jobs = () => screen.queryAllByRole("article").map((a) => a.textContent.match(/Frontend engineer (\\d+)/)?.[1]).map(Number);
const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
const loaded = (n) => waitFor(() => expect(jobs()).toEqual(upTo(n)));
test("shows the first six in order", async () => {
  start();
  await loaded(6);
  const [first, second] = screen.getAllByRole("article");
  expect(within(first).getByRole("link", { name: "Frontend engineer 1" })).toHaveAttribute("href", "https://example.com/jobs/1");
  expect(first).toHaveTextContent("By acme");
  expect(within(second).queryByRole("link")).toBeNull();
});
test("loads more until the end", async () => {
  start();
  await loaded(6);
  await user.click(screen.getByRole("button", { name: "Load more" }));
  expect(screen.getByRole("button", { name: "Loading..." })).toBeDisabled();
  expect(jobs()).toEqual(upTo(6));
  await loaded(12);
  await user.click(await screen.findByRole("button", { name: "Load more" }));
  await loaded(14);
  await waitFor(() => expect(screen.queryByRole("button", { name: /Load/ })).toBeNull());
  expect(server.calls.filter((c) => c === "ids")).toHaveLength(1);
  expect(new Set(server.calls).size).toBe(server.calls.length);
});
test("a page loads in parallel", async () => {
  start({ delay: 80 });
  await waitFor(() => expect(server.calls.length).toBeGreaterThan(1), { interval: 5 });
  await act(() => sleep(20));
  expect(server.calls).toHaveLength(7);
  await loaded(6);
});`,
  followUps: [
    {
      title: "When a page fails",
      prompt: `<p>If loading a page fails, keep the jobs on screen and show <b>Could not load jobs</b>. The button then reads <b>Try again</b> and loads the same page.</p>`,
      tests: `
test("a failed page can be tried again", async () => {
  start();
  await loaded(6);
  server.fail = true;
  await user.click(screen.getByRole("button", { name: "Load more" }));
  expect(await screen.findByText("Could not load jobs")).toBeInTheDocument();
  expect(jobs()).toEqual(upTo(6));
  server.fail = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  await loaded(12);
  expect(screen.queryByText("Could not load jobs")).toBeNull();
});
test("also when the very first request fails", async () => {
  start({ fail: true });
  expect(await screen.findByText("Could not load jobs")).toBeInTheDocument();
  server.fail = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  await loaded(6);
});`,
    },
  ],
  solutions: [
    {
      label: "a number of pages to show, and one effect",
      files: {
        "App.jsx": `import { useEffect, useRef, useState } from "react";
import { fetchJob, fetchJobIds } from "./api";

const PAGE = 6;

export default function App() {
  const [ids, setIds] = useState(null); // null: not known yet
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | idle | error
  const started = useRef(false);

  async function loadMore() {
    setStatus("loading");
    try {
      const allIds = ids ?? (await fetchJobIds());
      setIds(allIds);
      const page = await Promise.all(allIds.slice(jobs.length, jobs.length + PAGE).map(fetchJob));
      setJobs([...jobs, ...page]);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => {
    if (started.current) return; // Strict Mode runs effects twice in development
    started.current = true;
    loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the first page
  }, []);

  const hasMore = ids === null || jobs.length < ids.length;
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-xl font-bold">Jobs</h1>
      {jobs.map((job) => (
        <article key={job.id} className="rounded-xl border p-4">
          <h2 className="font-semibold">
            {job.url ? (
              <a href={job.url} target="_blank" rel="noreferrer" className="text-blue-700 underline">
                {job.title}
              </a>
            ) : (
              job.title
            )}
          </h2>
          <p className="text-sm text-slate-500">
            By {job.by} · {new Date(job.time * 1000).toLocaleDateString("en-GB")}
          </p>
        </article>
      ))}
      {status === "error" && <p role="alert">Could not load jobs</p>}
      {hasMore && (
        <button disabled={status === "loading"} onClick={loadMore} className="rounded bg-orange-600 px-4 py-2 text-white disabled:opacity-50">
          {{ loading: "Loading...", idle: "Load more", error: "Try again" }[status]}
        </button>
      )}
    </main>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "one job after the other",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchJob, fetchJobIds } from "./api";
export default function App() {
  const [ids, setIds] = useState([]), [jobs, setJobs] = useState([]), [busy, setBusy] = useState(true);
  const more = async (all, have) => { setBusy(true); const page = []; for (const id of all.slice(have.length, have.length + 6)) page.push(await fetchJob(id)); setJobs([...have, ...page]); setBusy(false); };
  useEffect(() => { fetchJobIds().then((x) => { setIds(x); more(x, []); }); }, []);
  return (<>{jobs.map((j) => <article key={j.id}>{j.url ? <a href={j.url}>{j.title}</a> : j.title} By {j.by}</article>)}{(!ids.length || jobs.length < ids.length) && <button disabled={busy} onClick={() => more(ids, jobs)}>{busy ? "Loading..." : "Load more"}</button>}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> requests in parallel with the order kept, seconds turned into milliseconds, and jobs without a URL. All three are in the API's documentation, and reading it is part of the task.`,
};
