import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w32-01",
  title: "Social feed, server first",
  difficulty: 3,
  prompt: `<p>The feed from the mid rounds, with the App Router. <code>lib/db.js</code> is the pretend database: <code>getPosts()</code>, <code>addPost(text)</code>, <code>toggleLike(id)</code>. A post is <code>{ id, author, mine, text, likes, liked }</code>.</p>
<ul>
<li><code>app/page.jsx</code> stays a Server Component and shows the posts as <code>&lt;article&gt;</code>s: the author (<b>You</b> for your own), the text, most likes first.</li>
<li>A form with a box labelled <b>What is happening?</b> and a button <b>Post</b> calls a Server Action in <code>app/actions.js</code>. The new post appears and the box is empty. An empty post shows <b>Write something first</b> and never reaches the database.</li>
<li>Every post has a button <b>Like (4)</b> or <b>Unlike (5)</b>. It changes <b>at once</b> with <code>useOptimistic</code>. If the action fails, it goes back and shows <b>Could not save your like</b>.</li>
</ul>`,
  hint: [
    `Only two small parts need <code>"use client"</code>: the form (<code>useActionState</code>) and the like button (<code>useOptimistic</code>).`,
    `After a change, <code>revalidatePath("/")</code> makes the page read the posts again. Catch the error of a failed like in the action and return <code>{ error }</code>.`,
  ],
  files: {
    "app/page.jsx": `import { getPosts } from "@/lib/db";

export default async function FeedPage() {
  const posts = await getPosts();
  // TODO
  return <p>{posts.length} posts</p>;
}
`,
    "app/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { addPost, toggleLike } from "@/lib/db";

// TODO: the actions
`,
    "app/layout.jsx": `import "./globals.css";

export const metadata = { title: "Feed" };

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
    "lib/db.js": `const START = [
  { id: 1, author: "Ana", mine: false, text: "Shipped the new editor today.", likes: 4, liked: false },
  { id: 2, author: "Sam", mine: true, text: "Coffee first.", likes: 1, liked: false },
  { id: 3, author: "Ben", mine: false, text: "Reading about layout effects.", likes: 9, liked: true },
];

// The pretend database. Tests change these settings.
export const db = { posts: structuredClone(START), delay: 0, fail: false, writes: 0 };
export function resetDb() {
  Object.assign(db, { posts: structuredClone(START), delay: 0, fail: false, writes: 0 });
}

async function write(change) {
  await new Promise((resolve) => setTimeout(resolve, db.delay));
  if (db.fail) throw new Error("The database is down");
  db.writes++;
  change();
}

export async function getPosts() {
  return structuredClone(db.posts);
}
export async function addPost(text) {
  await write(() => db.posts.push({ id: db.posts.length + 1, author: "Sam", mine: true, text, likes: 0, liked: false }));
}
export async function toggleLike(id) {
  await write(() => {
    const post = db.posts.find((p) => p.id === id);
    post.likes += post.liked ? -1 : 1;
    post.liked = !post.liked;
  });
}
`,
  },
  entry: "app/page.jsx",
  tests: `
import { db, resetDb } from "./lib/db";
const posts = () => screen.getAllByRole("article");
const post = (text) => posts().find((p) => p.textContent.includes(text));
const like = (text) => within(post(text)).getByRole("button", { name: /like/i });
const open = async () => { resetDb(); await renderRoute("/"); };
const box = () => screen.getByLabelText("What is happening?");
test("shows the posts, most likes first", async () => {
  await open();
  expect(posts().map((p) => p.textContent.match(/Shipped|Coffee|Reading/)[0])).toEqual(["Reading", "Shipped", "Coffee"]);
  expect(post("Coffee")).toHaveTextContent("You");
  expect(post("Coffee")).not.toHaveTextContent("Sam");
  expect(post("Shipped")).toHaveTextContent("Ana");
  expect(like("Reading")).toHaveTextContent("Unlike (9)");
});
test("posting goes through a Server Action", async () => {
  await open();
  await user.type(box(), "Hello from the server");
  await user.click(screen.getByRole("button", { name: "Post" }));
  await waitFor(() => expect(posts()).toHaveLength(4));
  expect(post("Hello from the server")).toHaveTextContent("You");
  await waitFor(() => expect(box()).toHaveValue(""));
  expect(db.posts.at(-1).text).toBe("Hello from the server");
});
test("empty posts are refused", async () => {
  await open();
  await user.type(box(), "   ");
  await user.click(screen.getByRole("button", { name: "Post" }));
  expect(await screen.findByText("Write something first")).toBeInTheDocument();
  expect(db.writes).toBe(0);
  expect(posts()).toHaveLength(3);
});
test("a like shows at once and is saved", async () => {
  await open();
  db.delay = 300;
  await user.click(like("Shipped"));
  await waitFor(() => expect(like("Shipped")).toHaveTextContent("Unlike (5)"), { timeout: 200 });
  expect(db.writes).toBe(0);
  await waitFor(() => expect(db.writes).toBe(1));
  await act(() => sleep(60));
  expect(like("Shipped")).toHaveTextContent("Unlike (5)");
});
test("a failed like goes back", async () => {
  await open();
  Object.assign(db, { delay: 100, fail: true });
  await user.click(like("Shipped"));
  expect(await screen.findByText("Could not save your like")).toBeInTheDocument();
  await waitFor(() => expect(like("Shipped")).toHaveTextContent(/^Like \\(4\\)/));
});`,
  solutions: [
    {
      label: "two client components, the rest on the server",
      files: {
        "app/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { addPost, toggleLike } from "@/lib/db";

export async function createPost(previous, formData) {
  const text = String(formData.get("text") ?? "").trim();
  if (!text) return { error: "Write something first" };
  await addPost(text);
  revalidatePath("/");
  return { error: null };
}

export async function likePost(id) {
  try {
    await toggleLike(id);
  } catch {
    return { error: "Could not save your like" };
  }
  revalidatePath("/");
  return { error: null };
}
`,
        "components/PostForm.jsx": `"use client";
import { useActionState } from "react";
import { createPost } from "@/app/actions";

export default function PostForm() {
  // React empties the form after the action
  const [state, action, pending] = useActionState(createPost, { error: null });
  return (
    <form action={action} className="mb-6 space-y-2">
      <div className="flex gap-2">
        <input name="text" aria-label="What is happening?" placeholder="What is happening?" className="flex-1 rounded-full border px-4 py-2" />
        <button disabled={pending} className="rounded-full bg-sky-600 px-4 text-white disabled:opacity-50">
          Post
        </button>
      </div>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
`,
        "components/LikeButton.jsx": `"use client";
import { useOptimistic, useState } from "react";
import { likePost } from "@/app/actions";

export default function LikeButton({ id, likes, liked }) {
  const [error, setError] = useState(null);
  const [shown, toggle] = useOptimistic({ likes, liked }, (now) => ({
    likes: now.likes + (now.liked ? -1 : 1),
    liked: !now.liked,
  }));

  async function handleLike() {
    toggle(); // until the action ends; then the server's values are back
    const result = await likePost(id);
    setError(result.error);
  }

  return (
    <form action={handleLike}>
      <button className="text-sm text-slate-600">{\`\${shown.liked ? "Unlike" : "Like"} (\${shown.likes})\`}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
`,
        "app/page.jsx": `import LikeButton from "@/components/LikeButton";
import PostForm from "@/components/PostForm";
import { getPosts } from "@/lib/db";

export default async function FeedPage() {
  const posts = (await getPosts()).toSorted((a, b) => b.likes - a.likes || b.id - a.id);
  return (
    <main>
      <PostForm />
      {posts.map((post) => (
        <article key={post.id} className="mb-3 rounded-xl border p-4">
          <b>{post.mine ? "You" : post.author}</b>
          <p>{post.text}</p>
          <LikeButton id={post.id} likes={post.likes} liked={post.liked} />
        </article>
      ))}
    </main>
  );
}
`,
      },
      note: `The feed itself sends no JavaScript to the browser. In a real app the action also has to find out <b>who</b> is posting, from the session and never from the form.`,
    },
  ],
  traps: [
    {
      label: "the like waits for the server",
      files: {
        "app/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { addPost, toggleLike } from "@/lib/db";
export async function createPost(p, f) { const t = f.get("text").trim(); if (!t) return "Write something first"; await addPost(t); revalidatePath("/"); return null; }
export async function likePost(id) { try { await toggleLike(id); revalidatePath("/"); } catch { return "Could not save your like"; } }
`,
        "app/Parts.jsx": `"use client";
import { useActionState, useState } from "react";
import { createPost, likePost } from "./actions";
export function PostForm() { const [e, a] = useActionState(createPost, null); return <form action={a}><input name="text" aria-label="What is happening?" /><button>Post</button>{e}</form>; }
export function Like({ p }) { const [e, setE] = useState(); return <><button onClick={async () => setE(await likePost(p.id))}>{(p.liked ? "Unlike" : "Like") + " (" + p.likes + ")"}</button><p>{e}</p></>; }
`,
        "app/page.jsx": `import { getPosts } from "@/lib/db";
import { Like, PostForm } from "./Parts";
export default async function Page() { const p = (await getPosts()).sort((a, b) => b.likes - a.likes); return <><PostForm />{p.map((x) => <article key={x.id}><b>{x.mine ? "You" : x.author}</b>{x.text}<Like p={x} /></article>)}</>; }
`,
      },
    },
  ],
  explain: `<b>What to say about it:</b> which parts are client components, and why so few. Then compare with the first version: there is no loading state, no <code>useEffect</code> and no copy of the posts in the browser.`,
};
