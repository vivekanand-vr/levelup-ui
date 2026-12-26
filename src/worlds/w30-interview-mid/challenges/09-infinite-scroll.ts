import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-09",
  title: "Infinite scroll feed",
  difficulty: 3,
  companies: ["Adobe", "Swiggy", "LinkedIn", "Amazon", "Google", "Headout"],
  prompt: `<p>Show posts that load as the reader scrolls. <code>fetchPosts(cursor)</code> in <code>api.js</code> returns <code>{ items, nextCursor }</code>; start with no cursor, and <code>nextCursor</code> is <code>null</code> on the last page.</p>
<ul>
<li>Put an element after the list and watch it with an <code>IntersectionObserver</code>: when it comes into view, load the next page. (The tests simulate the observer.)</li>
<li>Each post is one <code>&lt;li&gt;</code>. New ones are added below the others.</li>
<li>Show <b>Loading more...</b> while loading, and <b>You have reached the end</b> after the last page.</li>
<li>Never request the same page twice, even if the observer fires several times. Disconnect the observer when the list is removed.</li>
</ul>`,
  hint: [
    `A <code>ref</code> that says "a request is running" blocks a second call at once. State would only block it after the next render.`,
  ],
  files: {
    "App.jsx": `import { fetchPosts } from "./api";

export default function App() {
  // TODO
  return <ul />;
}
`,
    "api.js": `const POSTS = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, title: \`Post \${i + 1}\` }));
const PAGE = 10;

// The pretend server. Tests change these settings.
export const server = { delay: 500, fail: false, calls: [] };

export async function fetchPosts(cursor = 0) {
  server.calls.push(cursor);
  const { delay, fail } = server;
  await new Promise((resolve) => setTimeout(resolve, delay));
  if (fail) throw new Error("500");
  const end = cursor + PAGE;
  return { items: POSTS.slice(cursor, end), nextCursor: end < POSTS.length ? end : null };
}
`,
  },
  tests: `
import { server } from "./api";
const observers = new Set();
const Real = globalThis.IntersectionObserver;
class FakeObserver {
  constructor(cb) { this.cb = cb; this.targets = new Set(); observers.add(this); }
  observe(el) { this.targets.add(el); }
  unobserve(el) { this.targets.delete(el); }
  disconnect() { observers.delete(this); }
}
const start = (over) => { observers.clear(); globalThis.IntersectionObserver = window.IntersectionObserver = FakeObserver; Object.assign(server, { delay: 15, fail: false, calls: [] }, over); return render(<App />); };
const scroll = (visible = true) => act(async () => { for (const o of [...observers]) if (o.targets.size) o.cb([...o.targets].map((target) => ({ target, isIntersecting: visible })), o); });
const posts = () => screen.queryAllByRole("listitem");
test("loads the first page when the end is in view", async () => {
  start({ delay: 60 });
  await scroll();
  expect(await screen.findByText("Loading more...")).toBeInTheDocument();
  await waitFor(() => expect(posts()).toHaveLength(10));
  expect(screen.queryByText("Loading more...")).toBeNull();
});
test("scrolling appends page after page until the end", async () => {
  start();
  await scroll();
  await waitFor(() => expect(posts()).toHaveLength(10));
  await scroll();
  await waitFor(() => expect(posts()).toHaveLength(20));
  await scroll();
  await waitFor(() => expect(posts()).toHaveLength(25));
  expect(posts()[24]).toHaveTextContent("Post 25");
  expect(await screen.findByText("You have reached the end")).toBeInTheDocument();
  await scroll();
  await act(() => sleep(50));
  expect(server.calls).toEqual([0, 10, 20]);
});
test("firing several times does not repeat a request", async () => {
  start({ delay: 50 });
  await scroll();
  await scroll();
  await scroll(false);
  await waitFor(() => expect(posts()).toHaveLength(10));
  expect(server.calls.filter((c) => c === 0)).toHaveLength(1);
});
test("disconnects when it is removed", async () => {
  const { unmount } = start();
  expect(observers.size).toBeGreaterThan(0);
  unmount();
  expect(observers.size).toBe(0);
});`,
  followUps: [
    {
      title: "The network fails",
      prompt: `<p>When a page cannot be loaded, keep the posts and show <b>Could not load more posts</b> with a button <b>Try again</b>. Do not retry by yourself, even if the end is still in view.</p>`,
      tests: `
test("a failure keeps the posts and waits for Try again", async () => {
  start();
  await scroll();
  await waitFor(() => expect(posts()).toHaveLength(10));
  server.fail = true;
  await scroll();
  expect(await screen.findByText("Could not load more posts")).toBeInTheDocument();
  await scroll();
  await act(() => sleep(50));
  expect(server.calls).toEqual([0, 10]);
  server.fail = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  await waitFor(() => expect(posts()).toHaveLength(20));
  expect(screen.queryByText("Could not load more posts")).toBeNull();
});`,
    },
  ],
  solutions: [
    {
      label: "a cursor hook and a sentinel",
      files: {
        "App.jsx": `import { useEffect, useEffectEvent, useRef, useState } from "react";
import { fetchPosts } from "./api";

/** Pages behind a cursor: every loadMore() adds the next one. */
function useCursorPages(fetchPage) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | error | done
  const cursor = useRef(undefined);
  const busy = useRef(false);

  async function loadMore() {
    if (busy.current || cursor.current === null) return;
    busy.current = true;
    setStatus("loading");
    try {
      const page = await fetchPage(cursor.current);
      cursor.current = page.nextCursor;
      setItems((prev) => [...prev, ...page.items]);
      setStatus(page.nextCursor === null ? "done" : "idle");
    } catch {
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }

  return { items, status, loadMore };
}

export default function App() {
  const { items, status, loadMore } = useCursorPages(fetchPosts);
  const sentinel = useRef(null);
  const onVisible = useEffectEvent(() => {
    if (status === "idle") loadMore();
  });

  // A new observer after each page: it reports at once if the end is still in view, so a tall screen fills up
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) onVisible();
      },
      { rootMargin: "200px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [items.length]);

  return (
    <main className="mx-auto max-w-md p-6">
      <ul className="space-y-3">
        {items.map((post) => (
          <li key={post.id} className="rounded-xl border p-6">
            {post.title}
          </li>
        ))}
      </ul>
      <div ref={sentinel} className="py-4 text-center">
        {status === "loading" && <p>Loading more...</p>}
        {status === "done" && <p>You have reached the end</p>}
        {status === "error" && (
          <div role="alert">
            <p>Could not load more posts</p>
            <button onClick={loadMore} className="underline">
              Try again
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
`,
      },
      note: `The part that is easy to miss: if the first page does not fill the screen, the sentinel never <i>changes</i> to visible, so the observer stays silent. Observing again after each page solves it.`,
    },
  ],
  traps: [
    {
      label: "no guard against a second request",
      files: {
        "App.jsx": `import { useEffect, useRef, useState } from "react";
import { fetchPosts } from "./api";
export default function App() {
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [loading, setLoading] = useState(false);
  const end = useRef();
  useEffect(() => {
    if (cursor === null) return;
    const o = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      setLoading(true);
      fetchPosts(cursor).then((p) => { setItems((x) => [...x, ...p.items]); setCursor(p.nextCursor); setLoading(false); });
    });
    o.observe(end.current);
    return () => o.disconnect();
  }, [cursor]);
  return (<><ul>{items.map((p, i) => <li key={i}>{p.title}</li>)}</ul><div ref={end}>{loading && "Loading more..."}{cursor === null && "You have reached the end"}</div></>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> an observer instead of scroll events, a cursor instead of page numbers (new posts do not shift the pages), and what happens to memory after 50 pages.`,
};
