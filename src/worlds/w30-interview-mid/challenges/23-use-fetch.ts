import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-23",
  title: "useFetch hook",
  difficulty: 3,
  prompt: `<p>Write a hook <code>useFetch(url)</code> in <code>useFetch.js</code> that returns <code>{ data, error, loading, refetch }</code>.</p>
<ul>
<li>It requests the URL with <code>fetch</code> and reads JSON. <code>loading</code> is true from the first render on.</li>
<li>A status such as 404 is an error too: <code>error</code> is an <code>Error</code> with the message <b>Request failed: 404</b>.</li>
<li>When the URL changes, load the new one: <code>data</code> and <code>error</code> are cleared, and a late answer to the old URL is ignored. The old request is <b>aborted</b>.</li>
<li>A URL of <code>null</code> means "do nothing yet".</li>
<li><code>refetch()</code> loads again and keeps the current data on screen meanwhile.</li>
</ul>`,
  hint: [
    `<code>fetch</code> only rejects when the network fails. Check <code>response.ok</code>.`,
    `Create an <code>AbortController</code> in the effect, pass its <code>signal</code> to fetch, and call <code>abort()</code> in the cleanup. An aborted request rejects: do not show that as an error.`,
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { useFetch } from "./useFetch";

export default function App() {
  const [id, setId] = useState(1);
  const { data, error, loading, refetch } = useFetch("https://jsonplaceholder.typicode.com/users/" + id);
  return (
    <main className="space-y-3 p-6">
      <button onClick={() => setId(id + 1)}>Next user</button> <button onClick={refetch}>Reload</button>
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error.message}</p>}
      {data && <p>{data.name}</p>}
    </main>
  );
}
`,
    "useFetch.js": `export function useFetch(url) {
  // TODO
  return { data: null, error: null, loading: true, refetch() {} };
}
`,
  },
  tests: `
import { useFetch } from "./useFetch";
let state, calls;
const Probe = ({ url }) => { state = useFetch(url); return <p>{state.loading ? "loading" : state.error ? "error: " + state.error.message : state.data ? "data: " + state.data.name : "nothing"}</p>; };
const mock = (answers) => { calls = []; globalThis.fetch = window.fetch = (url, options = {}) => { calls.push({ url, signal: options.signal }); const { ms = 10, status = 200, body = { name: url }, fail, ignoreAbort } = answers[url] ?? {}; return new Promise((resolve, reject) => { const t = setTimeout(() => (fail ? reject(new TypeError("Failed to fetch")) : resolve({ ok: status < 400, status, json: async () => (typeof body === "function" ? body() : body) })), ms); if (!ignoreAbort) options.signal?.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("Aborted", "AbortError")); }); }); }; };
test("loads data", async () => {
  mock({});
  render(<Probe url="/a" />);
  expect(screen.getByText("loading")).toBeInTheDocument();
  expect(await screen.findByText("data: /a")).toBeInTheDocument();
  expect(calls).toHaveLength(1);
});
test("reports a bad status and a broken network", async () => {
  mock({ "/a": { status: 404 }, "/b": { fail: true } });
  const { rerender } = render(<Probe url="/a" />);
  expect(await screen.findByText("error: Request failed: 404")).toBeInTheDocument();
  rerender(<Probe url="/b" />);
  expect(await screen.findByText("error: Failed to fetch")).toBeInTheDocument();
  rerender(<Probe url="/c" />);
  expect(await screen.findByText("data: /c")).toBeInTheDocument();
  expect(state.error).toBe(null);
});
test("a new URL clears the old data, aborts and ignores the old request", async () => {
  mock({ "/slow": { ms: 120, ignoreAbort: true }, "/fast": { ms: 20 } });
  const { rerender } = render(<Probe url="/first" />);
  await screen.findByText("data: /first");
  rerender(<Probe url="/slow" />);
  expect(state.data).toBe(null);
  expect(state.loading).toBe(true);
  rerender(<Probe url="/fast" />);
  expect(calls[1].signal.aborted).toBe(true);
  await screen.findByText("data: /fast");
  await act(() => sleep(150));
  expect(screen.getByText("data: /fast")).toBeInTheDocument();
});
test("null waits", async () => {
  mock({});
  const { rerender } = render(<Probe url={null} />);
  await act(() => sleep(30));
  expect(screen.getByText("nothing")).toBeInTheDocument();
  expect(calls).toHaveLength(0);
  rerender(<Probe url="/a" />);
  expect(await screen.findByText("data: /a")).toBeInTheDocument();
});
test("refetch keeps the data while loading", async () => {
  let n = 0;
  mock({ "/a": { ms: 30, body: () => ({ name: "v" + ++n }) } });
  render(<Probe url="/a" />);
  await screen.findByText("data: v1");
  act(() => state.refetch());
  expect(state.loading).toBe(true);
  expect(state.data).toEqual({ name: "v1" });
  expect(await screen.findByText("data: v2")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "the result remembers which URL it belongs to",
      files: {
        "useFetch.js": `import { useCallback, useEffect, useState } from "react";

const EMPTY = { url: null, data: null, error: null, version: -1 };

export function useFetch(url) {
  const [result, setResult] = useState(EMPTY);
  const [version, setVersion] = useState(0); // refetch() raises it

  useEffect(() => {
    if (url === null) return;
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(\`Request failed: \${response.status}\`);
        const data = await response.json();
        if (!controller.signal.aborted) setResult({ url, data, error: null, version });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ url, data: null, error, version });
      }
    }
    load();
    return () => controller.abort();
  }, [url, version]);

  const refetch = useCallback(() => setVersion((v) => v + 1), []);
  // A result for another URL is outdated: nothing has to be reset, it is simply not used
  const current = result.url === url ? result : EMPTY;
  return {
    data: current.data,
    error: current.error,
    loading: url !== null && current.version !== version,
    refetch,
  };
}
`,
      },
      note: `In a real project this hook is TanStack Query or SWR. Name what is missing here: a cache shared between components, retries, and reloading when the window gets the focus.`,
    },
  ],
  traps: [
    {
      label: "no check of the status",
      files: {
        "useFetch.js": `import { useEffect, useState } from "react";
export function useFetch(url) {
  const [data, setData] = useState(null), [error, setError] = useState(null), [loading, setLoading] = useState(!!url), [n, setN] = useState(0);
  useEffect(() => { setData(null); setError(null); }, [url]);
  useEffect(() => {
    if (!url) return;
    const c = new AbortController();
    setLoading(true);
    fetch(url, { signal: c.signal }).then((r) => r.json()).then((d) => { if (!c.signal.aborted) { setData(d); setLoading(false); } }, (e) => { if (!c.signal.aborted) { setError(e); setLoading(false); } });
    return () => c.abort();
  }, [url, n]);
  return { data, error, loading, refetch: () => setN(n + 1) };
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> three traps: the status, the race between two URLs, and the abort that looks like an error.`,
};
