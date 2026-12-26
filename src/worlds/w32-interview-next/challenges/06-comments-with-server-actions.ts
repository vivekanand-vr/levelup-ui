import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w32-06",
  title: "Comments with Server Actions",
  difficulty: 4,
  prompt: `<p>The comment thread from the mid rounds, stored on the server. <code>lib/db.js</code> has <code>getComments()</code> (a flat array of <code>{ id, parentId, author, text }</code>), <code>addComment()</code> and <code>removeComment()</code>. You are <b>Sam</b>: <code>currentUser()</code> says so.</p>
<ul>
<li><code>/</code> shows the comments as a tree, rendered on the server: each an <code>&lt;article aria-label="Comment by Ana"&gt;</code> with its replies inside.</li>
<li>A form at the top with a box labelled <b>Your comment</b> and a button <b>Post</b> adds a comment. Every comment has a button <b>Reply</b> that opens the same form inside it; after posting it closes.</li>
<li>The Server Action checks the text: empty shows <b>Write something first</b>, more than 200 characters shows <b>At most 200 characters</b>, and what was typed stays in the box. A <code>parentId</code> that does not exist shows <b>This comment is gone</b>.</li>
<li>Your own comments have a button <b>Delete</b>, which also deletes the replies. The action refuses to delete comments of others, whoever calls it: it returns <code>{ error: "Not allowed" }</code>.</li>
<li>The author is never sent by the form.</li>
</ul>`,
  hint: [
    `A component can render itself on the server too. Only the form and the Reply button need the browser.`,
    `React empties a form after its action. To keep the text after an error, return it from the action and use it as <code>defaultValue</code>.`,
  ],
  files: {
    "app/page.jsx": `import { getComments } from "@/lib/db";

export default async function CommentsPage() {
  const comments = await getComments();
  // TODO
  return <p>{comments.length} comments</p>;
}
`,
    "app/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { addComment, currentUser, getComments, removeComment } from "@/lib/db";

export async function postComment(previous, formData) {
  // TODO
}

export async function deleteComment(id) {
  // TODO
}
`,
    "app/layout.jsx": `import "./globals.css";

export const metadata = { title: "Comments" };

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
  { id: 1, parentId: null, author: "Ana", text: "Does it fit a 14 inch laptop?" },
  { id: 2, parentId: 1, author: "Sam", text: "Mine does, with room to spare." },
  { id: 3, parentId: null, author: "Chloe", text: "Arrived in two days." },
  { id: 4, parentId: 2, author: "Dev", text: "Even with a sleeve?" },
];

// The pretend database. Tests change it.
export const db = { comments: START, nextId: 5 };
export function resetDb() {
  Object.assign(db, { comments: START, nextId: 5 });
}

/** Who is signed in. A real app reads the session cookie here. */
export async function currentUser() {
  return "Sam";
}
export async function getComments() {
  return db.comments;
}
export async function addComment({ parentId, author, text }) {
  db.comments = [...db.comments, { id: db.nextId++, parentId, author, text }];
}
/** Removes one comment, not its replies. */
export async function removeComment(id) {
  db.comments = db.comments.filter((c) => c.id !== id);
}
`,
  },
  entry: "app/page.jsx",
  tests: `
import { db, resetDb } from "./lib/db";
import { deleteComment, postComment } from "./app/actions";
const open = () => { resetDb(); return renderRoute("/"); };
const by = (name) => screen.getAllByRole("article", { name: "Comment by " + name });
const own = (article, label) => within(article).queryAllByRole("button", { name: label }).find((b) => b.closest("article") === article);
const box = (scope) => within(scope ?? document.body).getAllByLabelText("Your comment")[0];
const send = async (scope, text) => { const form = box(scope).closest("form"); if (text) await user.type(box(scope), text); await user.click(within(form).getByRole("button", { name: "Post" })); };
test("shows the tree", async () => {
  await open();
  const [ana] = by("Ana"), [sam] = by("Sam"), [dev] = by("Dev"), [chloe] = by("Chloe");
  expect(ana.contains(sam)).toBe(true);
  expect(sam.contains(dev)).toBe(true);
  expect(ana.contains(chloe)).toBe(false);
});
test("adds comments and replies", async () => {
  await open();
  await send(null, "New here");
  await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(5));
  expect(db.comments.at(-1)).toEqual({ id: 5, parentId: null, author: "Sam", text: "New here" });
  await waitFor(() => expect(box()).toHaveValue(""));
  await user.click(own(by("Dev")[0], "Reply"));
  await send(by("Dev")[0], "Yes");
  await waitFor(() => expect(within(by("Dev")[0]).getByText("Yes")).toBeInTheDocument());
  expect(db.comments.at(-1).parentId).toBe(4);
  await waitFor(() => expect(screen.getAllByLabelText("Your comment")).toHaveLength(1));
});
test("checks the text on the server and keeps it", async () => {
  await open();
  await send(null, "   ");
  expect(await screen.findByText("Write something first")).toBeInTheDocument();
  const long = "x".repeat(201);
  fireEvent.change(box(), { target: { value: long } });
  await user.click(within(box().closest("form")).getByRole("button", { name: "Post" }));
  expect(await screen.findByText("At most 200 characters")).toBeInTheDocument();
  await waitFor(() => expect(box()).toHaveValue(long));
  expect(db.comments).toHaveLength(4);
});
test("the action does not trust the form", async () => {
  await open();
  const form = new FormData();
  form.set("text", "Hi");
  form.set("author", "Ana");
  form.set("parentId", "99");
  await act(async () => { await postComment({}, form); });
  expect(db.comments).toHaveLength(4);
  form.set("parentId", "3");
  await act(async () => { await postComment({}, form); });
  expect(db.comments.at(-1)).toEqual({ id: 5, parentId: 3, author: "Sam", text: "Hi" });
});
test("a reply to a deleted comment is refused", async () => {
  await open();
  await user.click(own(by("Chloe")[0], "Reply"));
  db.comments = db.comments.filter((c) => c.id !== 3);
  await send(by("Chloe")[0], "Too late");
  expect(await screen.findByText("This comment is gone")).toBeInTheDocument();
});
test("deletes only your own, with the replies", async () => {
  await open();
  expect(own(by("Ana")[0], "Delete")).toBeUndefined();
  let result;
  await act(async () => { result = await deleteComment(1); });
  expect(result).toEqual({ error: "Not allowed" });
  expect(db.comments).toHaveLength(4);
  await user.click(own(by("Sam")[0], "Delete"));
  await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(2));
  expect(db.comments.map((c) => c.id)).toEqual([1, 3]);
});`,
  solutions: [
    {
      label: "a recursive Server Component with a small client form",
      files: {
        "app/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { addComment, currentUser, getComments, removeComment } from "@/lib/db";

export async function postComment(previous, formData) {
  const text = String(formData.get("text") ?? "");
  const parent = String(formData.get("parentId") ?? "");
  const parentId = parent === "" ? null : Number(parent);

  const fail = (error) => ({ error, text, posted: previous?.posted ?? 0 });
  if (!text.trim()) return fail("Write something first");
  if (text.trim().length > 200) return fail("At most 200 characters");
  if (parentId !== null && !(await getComments()).some((c) => c.id === parentId)) return fail("This comment is gone");

  await addComment({ parentId, author: await currentUser(), text: text.trim() });
  revalidatePath("/");
  return { error: null, text: "", posted: (previous?.posted ?? 0) + 1 };
}

export async function deleteComment(id) {
  const comments = await getComments();
  const comment = comments.find((c) => c.id === id);
  if (comment?.author !== (await currentUser())) return { error: "Not allowed" };

  const ids = [id];
  for (const current of ids) ids.push(...comments.filter((c) => c.parentId === current).map((c) => c.id));
  for (const current of ids) await removeComment(current);
  revalidatePath("/");
  return { error: null };
}
`,
        "components/CommentForm.jsx": `"use client";
import { useActionState, useEffect, useEffectEvent } from "react";
import { postComment } from "@/app/actions";

export default function CommentForm({ parentId = null, onPosted }) {
  const [state, action, pending] = useActionState(postComment, { error: null, text: "", posted: 0 });
  const notify = useEffectEvent(() => onPosted?.());

  useEffect(() => {
    if (state.posted > 0) notify();
  }, [state.posted]);

  return (
    <form action={action} className="my-2 space-y-1">
      <input type="hidden" name="parentId" value={parentId ?? ""} />
      {/* after an error, React resets the form to the text that came back */}
      <textarea
        key={state.text}
        name="text"
        aria-label="Your comment"
        defaultValue={state.text}
        className="block w-full rounded border p-2"
      />
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending} className="rounded bg-blue-600 px-3 py-1 text-white disabled:opacity-50">
        Post
      </button>
    </form>
  );
}
`,
        "components/ReplyButton.jsx": `"use client";
import { useState } from "react";
import CommentForm from "./CommentForm";

export default function ReplyButton({ parentId }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button onClick={() => setOpen(true)}>Reply</button>;
  return <CommentForm parentId={parentId} onPosted={() => setOpen(false)} />;
}
`,
        "app/page.jsx": `import CommentForm from "@/components/CommentForm";
import ReplyButton from "@/components/ReplyButton";
import { currentUser, getComments } from "@/lib/db";
import { deleteComment } from "./actions";

function Comment({ comment, comments, me }) {
  return (
    <article aria-label={\`Comment by \${comment.author}\`} className="mt-4 border-l-2 pl-4">
      <b>{comment.author}</b>
      <p>{comment.text}</p>
      <ReplyButton parentId={comment.id} />
      {comment.author === me && (
        <form action={deleteComment.bind(null, comment.id)}>
          <button>Delete</button>
        </form>
      )}
      <Thread parentId={comment.id} comments={comments} me={me} />
    </article>
  );
}

const Thread = ({ parentId, comments, me }) =>
  comments.filter((c) => c.parentId === parentId).map((c) => <Comment key={c.id} comment={c} comments={comments} me={me} />);

export default async function CommentsPage() {
  const [comments, me] = await Promise.all([getComments(), currentUser()]);
  return (
    <main>
      <CommentForm />
      <Thread parentId={null} comments={comments} me={me} />
    </main>
  );
}
`,
      },
      note: `The check for the length is on the server because that is where it counts. Add <code>maxLength={200}</code> to the box as well: it is friendlier, but it protects nothing.`,
    },
  ],
  traps: [
    {
      label: "the form says who the author is",
      files: {
        "app/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { addComment, getComments, removeComment } from "@/lib/db";
export async function postComment(p, f) { const text = f.get("text").trim(), pid = f.get("parentId") ? Number(f.get("parentId")) : null; const bad = (e) => ({ e, t: f.get("text"), n: p.n || 0 }); if (!text) return bad("Write something first"); if (text.length > 200) return bad("At most 200 characters"); if (pid && !(await getComments()).some((c) => c.id === pid)) return bad("This comment is gone"); await addComment({ parentId: pid, author: f.get("author"), text }); revalidatePath("/"); return { n: (p.n || 0) + 1, t: "" }; }
export async function deleteComment(id) { const c = await getComments(); const ids = [id]; for (const i of ids) ids.push(...c.filter((x) => x.parentId === i).map((x) => x.id)); for (const i of ids) await removeComment(i); revalidatePath("/"); }
`,
        "app/Form.jsx": `"use client";
import { useActionState, useEffect, useState } from "react";
import { postComment } from "./actions";
export default function Form({ id, done }) { const [s, a] = useActionState(postComment, {}); useEffect(() => { if (s.n) done?.(); }, [s.n]); return <form action={a}><input type="hidden" name="author" value="Sam" /><input type="hidden" name="parentId" value={id || ""} /><textarea key={s.t} name="text" aria-label="Your comment" defaultValue={s.t} />{s.e}<button>Post</button></form>; }
export function Reply({ id }) { const [o, setO] = useState(false); return o ? <Form id={id} done={() => setO(false)} /> : <button onClick={() => setO(true)}>Reply</button>; }
`,
        "app/page.jsx": `import { getComments } from "@/lib/db";
import Form, { Reply } from "./Form";
import { deleteComment } from "./actions";
export default async function P() { const c = await getComments(); const d = (p) => c.filter((x) => x.parentId === p).map((x) => <article key={x.id} aria-label={"Comment by " + x.author}>{x.text}<Reply id={x.id} />{x.author === "Sam" && <form action={deleteComment.bind(null, x.id)}><button>Delete</button></form>}{d(x.id)}</article>); return <><Form />{d(null)}</>; }
`,
      },
    },
  ],
  explain: `<b>What to say about it:</b> what the browser may decide (which box is open) and what it may not (who wrote it, what may be deleted). Then: how would two people see each other's comments? Polling with <code>router.refresh()</code>, or a socket.`,
};
