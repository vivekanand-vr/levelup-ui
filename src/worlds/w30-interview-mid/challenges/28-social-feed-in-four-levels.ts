import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-28",
  title: "Social feed in four levels",
  difficulty: 3,
  companies: ["X", "Uber"],
  prompt: `<p><b>Level 1 and 2.</b> The real question grows in levels; so does this one. You are user 1.</p>
<ul>
<li>Show the posts of <code>POSTS</code> (<code>{ id, authorId, text, likes }</code>, from <code>api.js</code>) as <code>&lt;article&gt;</code>s, in the given order.</li>
<li>A text box labelled <b>What is happening?</b> and a button <b>Post</b> add a post at the top and clear the box. Empty posts are ignored.</li>
</ul>`,
  hint: [
    `Give a new post the same shape as the others, with <code>authorId: 1</code> and <code>likes: 0</code>. The next levels build on that.`,
  ],
  files: {
    "App.jsx": `import { POSTS } from "./api";

export default function App() {
  // TODO
  return <p>{POSTS.length} posts</p>;
}
`,
    "api.js": `export const ME = 1;

export const POSTS = [
  { id: 11, authorId: 2, text: "Shipped the new editor today.", likes: 4 },
  { id: 12, authorId: 1, text: "Coffee first.", likes: 1 },
  { id: 13, authorId: 3, text: "Reading about layout effects.", likes: 9 },
];
const USERS = [
  { id: 1, name: "Sam" },
  { id: 2, name: "Ana" },
  { id: 3, name: "Ben" },
];

// The pretend server. Tests change these settings.
export const server = { delay: 300, fail: false, calls: [] };

async function answer(name, data) {
  server.calls.push(name);
  const { delay, fail } = server;
  await new Promise((resolve) => setTimeout(resolve, delay));
  if (fail) throw new Error("500");
  return data;
}

export const fetchPosts = () => answer("posts", POSTS);
export const fetchUsers = () => answer("users", USERS);
export const likePost = (id) => answer("like " + id, { ok: true });
`,
  },
  tests: `
import { server } from "./api";
const posts = () => screen.queryAllByRole("article").map((a) => a.textContent);
const start = async (over) => { Object.assign(server, { delay: 5, fail: false, calls: [] }, over); render(<App />); await waitFor(() => expect(posts().length).toBeGreaterThan(2)); };
const article = (text) => screen.getAllByRole("article").find((a) => a.textContent.includes(text));
const write = async (text) => { const box = screen.getByLabelText("What is happening?"); await user.clear(box); await user.type(box, text); await user.click(screen.getByRole("button", { name: "Post" })); };
test("shows the posts", async () => {
  await start();
  expect(posts()).toHaveLength(3);
  for (const t of ["Shipped the new editor today.", "Coffee first.", "Reading about layout effects."]) expect(article(t)).toBeInTheDocument();
});
test("adds a post and clears the box", async () => {
  await start();
  await write("Hello there");
  expect(posts()).toHaveLength(4);
  expect(article("Hello there")).toBeInTheDocument();
  expect(screen.getByLabelText("What is happening?")).toHaveValue("");
  await write("   ");
  expect(posts()).toHaveLength(4);
});`,
  followUps: [
    {
      title: "Level 3: the server",
      prompt: `<ul>
<li>Load the posts with <code>fetchPosts()</code> and the authors with <code>fetchUsers()</code>, <b>at the same time</b>. Show <b>Loading feed...</b> meanwhile and <b>Could not load the feed</b> on failure.</li>
<li>Every post shows its author's name in a <code>&lt;b&gt;</code>, or <b>You</b> for your own.</li>
</ul>`,
      tests: `
test("loads posts and authors together", async () => {
  Object.assign(server, { delay: 60, fail: false, calls: [] });
  render(<App />);
  expect(screen.getByText("Loading feed...")).toBeInTheDocument();
  await act(() => sleep(10));
  expect([...server.calls].sort()).toEqual(["posts", "users"]);
  await screen.findAllByRole("article");
  const author = (t) => article(t).querySelector("b").textContent;
  expect(author("Shipped")).toBe("Ana");
  expect(author("Reading")).toBe("Ben");
  expect(author("Coffee")).toBe("You");
  await write("Mine");
  expect(author("Mine")).toBe("You");
});
test("says when the feed cannot be loaded", async () => {
  Object.assign(server, { delay: 5, fail: true, calls: [] });
  render(<App />);
  expect(await screen.findByText("Could not load the feed")).toBeInTheDocument();
  expect(screen.queryByText("Loading feed...")).toBeNull();
});`,
    },
    {
      title: "Level 4: likes",
      prompt: `<ul>
<li>Every post gets a button <b>Like (4)</b>. Clicking adds your like, changes the button to <b>Unlike (5)</b>, and clicking again takes it back.</li>
<li>Posts are sorted by likes, most first; with equal likes, the newer one (higher <code>id</code>) first.</li>
<li>The number changes <b>at once</b>. <code>likePost(id)</code> tells the server about each click; if that fails, put the old value back and show <b>Could not save your like</b>.</li>
</ul>`,
      tests: `
const order = () => screen.getAllByRole("article").map((a) => ["Shipped", "Coffee", "Reading"].find((t) => a.textContent.includes(t)));
const likeButton = (t) => within(article(t)).getByRole("button", { name: /like/i });
test("likes at once and sorts by likes", async () => {
  await start();
  expect(order()).toEqual(["Reading", "Shipped", "Coffee"]);
  server.delay = 300;
  await user.click(likeButton("Shipped"));
  expect(likeButton("Shipped")).toHaveTextContent("Unlike (5)");
  expect(server.calls.at(-1)).toBe("like 11");
  await user.click(likeButton("Shipped"));
  expect(likeButton("Shipped")).toHaveTextContent(/^Like \\(4\\)/);
});
test("a new post goes behind the liked ones, before older equals", async () => {
  await start();
  await write("Fresh");
  expect(posts().findIndex((p) => p.includes("Fresh"))).toBe(3);
  await user.click(likeButton("Fresh"));
  expect(posts().findIndex((p) => p.includes("Fresh"))).toBe(2);
});
test("a failed like goes back", async () => {
  await start();
  Object.assign(server, { delay: 40, fail: true });
  await user.click(likeButton("Reading"));
  expect(likeButton("Reading")).toHaveTextContent("Unlike (10)");
  expect(await screen.findByText("Could not save your like")).toBeInTheDocument();
  expect(likeButton("Reading")).toHaveTextContent(/^Like \\(9\\)/);
});`,
    },
  ],
  solutions: [
    {
      label: "all four levels",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchPosts, fetchUsers, likePost, ME } from "./api";

export default function App() {
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [posts, setPosts] = useState([]);
  const [names, setNames] = useState({}); // { [userId]: name }
  const [text, setText] = useState("");
  const [likeError, setLikeError] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchPosts(), fetchUsers()]).then(
      ([loadedPosts, users]) => {
        if (ignore) return;
        setPosts(loadedPosts);
        setNames(Object.fromEntries(users.map((u) => [u.id, u.name])));
        setStatus("ready");
      },
      () => !ignore && setStatus("error"),
    );
    return () => {
      ignore = true;
    };
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setPosts([{ id: Date.now(), authorId: ME, text: text.trim(), likes: 0 }, ...posts]);
    setText("");
  }

  const setLiked = (id, liked) => setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, liked } : p)));

  async function toggleLike(post) {
    setLikeError(false);
    setLiked(post.id, !post.liked); // at once
    try {
      await likePost(post.id);
    } catch {
      setLiked(post.id, !!post.liked); // the server said no: back to the old value
      setLikeError(true);
    }
  }

  if (status === "loading") return <p>Loading feed...</p>;
  if (status === "error") return <p role="alert">Could not load the feed</p>;

  const likesOf = (post) => post.likes + (post.liked ? 1 : 0);
  const sorted = posts.toSorted((a, b) => likesOf(b) - likesOf(a) || b.id - a.id);

  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          aria-label="What is happening?"
          placeholder="What is happening?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 rounded-full border px-4 py-2"
        />
        <button className="rounded-full bg-sky-600 px-4 text-white">Post</button>
      </form>
      {likeError && <p role="alert">Could not save your like</p>}
      {sorted.map((post) => (
        <article key={post.id} className="rounded-xl border p-4">
          <b>{post.authorId === ME ? "You" : names[post.authorId]}</b>
          <p>{post.text}</p>
          <button onClick={() => toggleLike(post)}>
            {post.liked ? "Unlike" : "Like"} ({likesOf(post)})
          </button>
        </article>
      ))}
    </main>
  );
}
`,
      },
      note: `"Liked by me" is stored next to the server's number instead of changing the number itself. Taking the like back can then never end up one too low.`,
    },
  ],
  traps: [
    {
      label: "authors are loaded after the posts, likes wait for the server",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchPosts, fetchUsers, likePost } from "./api";
export default function App() {
  const [p, setP] = useState(null), [u, setU] = useState([]), [t, setT] = useState(""), [e, setE] = useState(false);
  useEffect(() => { fetchPosts().then(async (x) => { setU(await fetchUsers()); setP(x); }).catch(() => setE(true)); }, []);
  if (e) return "Could not load the feed";
  if (!p) return "Loading feed...";
  return (<><input aria-label="What is happening?" value={t} onChange={(x) => setT(x.target.value)} /><button onClick={() => { if (t.trim()) { setP([{ id: Date.now(), authorId: 1, text: t, likes: 0 }, ...p]); setT(""); } }}>Post</button>{[...p].sort((a, b) => b.likes - a.likes || b.id - a.id).map((x) => <article key={x.id}><b>{x.authorId === 1 ? "You" : u.find((y) => y.id === x.authorId)?.name}</b>{x.text}<button onClick={() => likePost(x.id).then(() => setP(p.map((y) => (y === x ? { ...y, likes: y.likes + 1 } : y))))}>Like ({x.likes})</button></article>)}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> whether level 1 survives level 4. Uber's version went on with infinite scroll, an error boundary and optimistic likes.`,
};
