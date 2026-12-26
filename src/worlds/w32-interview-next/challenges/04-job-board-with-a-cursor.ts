import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w32-04",
  title: "Job board, with a cursor",
  difficulty: 3,
  prompt: `<p>The job board from the mid rounds, with your own API. New jobs arrive all the time, so page numbers would repeat jobs: use a <b>cursor</b>. <code>lib/jobs.js</code> has <code>allJobs()</code>, newest first: <code>{ id, title, company }</code>. Newer jobs have higher ids.</p>
<ul>
<li><code>GET /api/jobs</code> in <code>app/api/jobs/route.js</code> answers <code>{ jobs, nextCursor }</code>: the six newest. With <code>?cursor=<i>id</i></code> it answers the six that come after the job with that id. <code>nextCursor</code> is the id of the last job sent, or <code>null</code> when there are no more.</li>
<li>A cursor that is not a whole number: status <b>400</b> and <code>{ error: "Invalid cursor" }</code>.</li>
<li><code>/</code> shows the first page from the server, without a request to the API. Each job is an <code>&lt;li&gt;</code> with title and company.</li>
<li><b>Load more</b> (a Client Component) fetches the next page and adds it. Meanwhile it reads <b>Loading...</b> and is disabled. It disappears at the end. On failure show <b>Could not load more jobs</b> and keep the button.</li>
<li>No job is ever shown twice, even if new ones were posted in between.</li>
</ul>`,
  hint: [
    `The page and the route handler need the same thing. Write <code>getJobPage(cursor)</code> in <code>lib/</code> and call it from both.`,
    `"After the job with that id" means <code>job.id &lt; cursor</code>. This also works when that job has been deleted.`,
  ],
  files: {
    "app/page.jsx": `export default async function JobsPage() {
  // TODO: the first page, and a client component for the rest
  return <h1>Jobs</h1>;
}
`,
    "app/api/jobs/route.js": `export async function GET(request) {
  // TODO
  return Response.json({ jobs: [], nextCursor: null });
}
`,
    "app/layout.jsx": `import "./globals.css";

export const metadata = { title: "Jobs" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-lg p-6">{children}</body>
    </html>
  );
}
`,
    "app/globals.css": `@import "tailwindcss";
`,
    "lib/jobs.js": `const make = (id) => ({ id, title: \`Frontend engineer \${id}\`, company: ["Acme", "Globex", "Initech"][id % 3] });
const START = Array.from({ length: 14 }, (_, i) => make(140 - i * 10));

// The pretend database. Tests change it.
export const db = { jobs: START, reads: 0, delay: 0, fail: false };
export function resetDb() {
  Object.assign(db, { jobs: START, reads: 0, delay: 0, fail: false });
}
export function postJob(id) {
  db.jobs = [make(id), ...db.jobs];
}

export async function allJobs() {
  db.reads++;
  await new Promise((resolve) => setTimeout(resolve, db.delay));
  if (db.fail) throw new Error("The database is down");
  return db.jobs;
}
`,
  },
  entry: "app/page.jsx",
  tests: `
import { db, postJob, resetDb } from "./lib/jobs";
const get = async (path) => { const r = await fetchRoute(path); return { status: r.status, body: await r.json() }; };
const ids = () => screen.queryAllByRole("listitem").map((l) => Number(l.textContent.match(/engineer (\\d+)/)[1]));
const down = (from, n) => Array.from({ length: n }, (_, i) => from - i * 10);
test("the API pages with a cursor", async () => {
  resetDb();
  const first = await get("/api/jobs");
  expect(first.body.jobs.map((j) => j.id)).toEqual(down(140, 6));
  expect(first.body.nextCursor).toBe(90);
  const second = await get("/api/jobs?cursor=90");
  expect(second.body.jobs.map((j) => j.id)).toEqual(down(80, 6));
  const last = await get("/api/jobs?cursor=" + second.body.nextCursor);
  expect(last.body.jobs.map((j) => j.id)).toEqual([20, 10]);
  expect(last.body.nextCursor).toBe(null);
  expect((await get("/api/jobs?cursor=70")).body.nextCursor).toBe(null);
});
test("the API refuses a bad cursor, and does not mind a missing job", async () => {
  resetDb();
  for (const c of ["abc", "1.5"]) expect(await get("/api/jobs?cursor=" + c)).toEqual({ status: 400, body: { error: "Invalid cursor" } });
  expect((await get("/api/jobs?cursor=85")).body.jobs[0].id).toBe(80);
});
test("the first page comes from the server, the rest on demand", async () => {
  resetDb();
  await renderRoute("/");
  expect(ids()).toEqual(down(140, 6));
  expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Initech");
  expect(db.reads).toBe(1);
  db.delay = 60;
  await user.click(screen.getByRole("button", { name: "Load more" }));
  expect(await screen.findByRole("button", { name: "Loading..." })).toBeDisabled();
  await waitFor(() => expect(ids()).toEqual(down(140, 12)));
  await user.click(await screen.findByRole("button", { name: "Load more" }));
  await waitFor(() => expect(ids()).toEqual(down(140, 14)));
  await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
});
test("new jobs in between do not repeat old ones", async () => {
  resetDb();
  await renderRoute("/");
  postJob(150);
  postJob(160);
  await user.click(screen.getByRole("button", { name: "Load more" }));
  await waitFor(() => expect(ids()).toHaveLength(12));
  expect(ids()).toEqual(down(140, 12));
});
test("a failure can be tried again", async () => {
  resetDb();
  await renderRoute("/");
  db.fail = true;
  await user.click(screen.getByRole("button", { name: "Load more" }));
  expect(await screen.findByText("Could not load more jobs")).toBeInTheDocument();
  expect(ids()).toHaveLength(6);
  db.fail = false;
  await user.click(screen.getByRole("button", { name: "Load more" }));
  await waitFor(() => expect(ids()).toHaveLength(12));
  expect(screen.queryByText("Could not load more jobs")).toBeNull();
});`,
  solutions: [
    {
      label: "one function for the page and the API",
      files: {
        "lib/jobPage.js": `import { allJobs } from "./jobs";

const SIZE = 6;

/** The newest jobs, or the ones after \`cursor\` (a job's id). */
export async function getJobPage(cursor = null) {
  const jobs = await allJobs();
  const older = cursor === null ? jobs : jobs.filter((job) => job.id < cursor);
  const page = older.slice(0, SIZE);
  return { jobs: page, nextCursor: older.length > SIZE ? page.at(-1).id : null };
}
`,
        "app/api/jobs/route.js": `import { getJobPage } from "@/lib/jobPage";

export async function GET(request) {
  const text = request.nextUrl.searchParams.get("cursor");
  if (text === null) return Response.json(await getJobPage());
  if (!/^\\d+$/.test(text)) return Response.json({ error: "Invalid cursor" }, { status: 400 });
  return Response.json(await getJobPage(Number(text)));
}
`,
        "components/JobList.jsx": `"use client";
import { useState } from "react";

export default function JobList({ firstPage }) {
  const [jobs, setJobs] = useState(firstPage.jobs);
  const [cursor, setCursor] = useState(firstPage.nextCursor);
  const [status, setStatus] = useState("idle"); // idle | loading | error

  async function loadMore() {
    setStatus("loading");
    try {
      const response = await fetch(\`/api/jobs?cursor=\${cursor}\`);
      if (!response.ok) throw new Error(\`Status \${response.status}\`);
      const page = await response.json();
      setJobs((prev) => [...prev, ...page.jobs]);
      setCursor(page.nextCursor);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <ul className="space-y-3">
        {jobs.map((job) => (
          <li key={job.id} className="rounded-xl border p-4">
            <b>{job.title}</b>
            <p className="text-slate-500">{job.company}</p>
          </li>
        ))}
      </ul>
      {status === "error" && <p role="alert">Could not load more jobs</p>}
      {cursor !== null && (
        <button
          disabled={status === "loading"}
          onClick={loadMore}
          className="mt-4 rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {status === "loading" ? "Loading..." : "Load more"}
        </button>
      )}
    </>
  );
}
`,
        "app/page.jsx": `import JobList from "@/components/JobList";
import { getJobPage } from "@/lib/jobPage";

export default async function JobsPage() {
  return (
    <main className="space-y-4">
      <h1 className="text-xl font-bold">Jobs</h1>
      <JobList firstPage={await getJobPage()} />
    </main>
  );
}
`,
      },
      note: `The server page calls the function, not its own API: a request from the server to itself costs time and needs a full address.`,
    },
  ],
  traps: [
    {
      label: "the cursor is a number of jobs to skip",
      files: {
        "lib/jobPage.js": `import { allJobs } from "./jobs";
export async function getJobPage(c = 0) { const j = await allJobs(); const s = c ? j.findIndex((x) => x.id === c) + 1 : 0; return { jobs: j.slice(s, s + 6), nextCursor: s + 6 < j.length ? j[s + 5].id : null, s }; }
`,
        "app/api/jobs/route.js": `import { allJobs } from "@/lib/jobs";
export async function GET(r) { const c = r.nextUrl.searchParams.get("cursor"); const skip = Number(r.nextUrl.searchParams.get("skip") || 0); if (c !== null && !/^\\d+$/.test(c)) return Response.json({ error: "Invalid cursor" }, { status: 400 }); const j = await allJobs(); const s = c ? j.filter((x) => x.id >= Number(c)).length : skip; return Response.json({ jobs: j.slice(s, s + 6), nextCursor: s + 6 < j.length ? j[s + 5].id : null }); }
`,
        "app/List.jsx": `"use client";
import { useState } from "react";
export default function List({ p }) {
  const [j, setJ] = useState(p.jobs), [n, setN] = useState(p.nextCursor), [s, setS] = useState("");
  const go = async () => { setS("l"); const r = await fetch("/api/jobs?skip=" + j.length); if (!r.ok) return setS("e"); const d = await r.json(); setJ([...j, ...d.jobs]); setN(d.nextCursor); setS(""); };
  return <><ul>{j.map((x, i) => <li key={i}>{x.title} {x.company}</li>)}</ul>{s === "e" && "Could not load more jobs"}{n && <button disabled={s === "l"} onClick={go}>{s === "l" ? "Loading..." : "Load more"}</button>}</>;
}
`,
        "app/page.jsx": `import { getJobPage } from "@/lib/jobPage";
import List from "./List";
export default async function P() { return <List p={await getJobPage()} />; }
`,
      },
    },
  ],
  explain: `<b>What to say about it:</b> why a cursor. With "skip 6", two new jobs push two old ones onto the next page, and the reader sees them again. In a database the cursor is also faster: <code>WHERE id &lt; ? LIMIT 6</code> uses the index, a large <code>OFFSET</code> reads everything before it.`,
};
