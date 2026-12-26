import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-11",
  title: "Nested comments",
  difficulty: 3,
  companies: ["Adobe", "Uber", "Amazon", "Intuit", "CoinDCX"],
  prompt: `<p>Write <code>Comments</code> in <code>Comments.jsx</code>. It takes <code>initial</code>: a <b>flat</b> array of <code>{ id, parentId, author, text }</code>, where <code>parentId</code> is <code>null</code> at the top.</p>
<ul>
<li>Show the comments as a tree of any depth. Each is an <code>&lt;article aria-label="Comment by Ana"&gt;</code>, and replies are inside the article they answer.</li>
<li>Every comment has a <b>Reply</b> button. It opens a text box labelled <b>Your reply</b> with a button <b>Post</b>. Posting adds a reply by <b>You</b> below the others and closes the box. Empty replies are ignored.</li>
<li>Only one reply box is open at a time.</li>
</ul>`,
  hint: [
    `Keep the array flat in state: adding a comment is then a plain <code>[...comments, reply]</code>. Build the tree while rendering.`,
    `Group once: <code>Map&lt;parentId, comments[]&gt;</code>. Then every comment finds its replies without searching the whole list.`,
  ],
  files: {
    "App.jsx": `import Comments from "./Comments";

const COMMENTS = [
  { id: 1, parentId: null, author: "Ana", text: "Does it fit a 14 inch laptop?" },
  { id: 2, parentId: 1, author: "Ben", text: "Mine does, with room to spare." },
  { id: 3, parentId: null, author: "Chloe", text: "Arrived in two days." },
  { id: 4, parentId: 2, author: "Dev", text: "Even with a sleeve?" },
];

export default function App() {
  return (
    <main className="mx-auto max-w-lg p-6">
      <Comments initial={COMMENTS} />
    </main>
  );
}
`,
    "Comments.jsx": `export default function Comments({ initial }) {
  // TODO
  return <p>{initial.length} comments</p>;
}
`,
  },
  tests: `
const by = (name) => screen.getByRole("article", { name: "Comment by " + name });
/** The buttons of one comment, without those of its replies. */
const own = (name, label) => { const a = by(name); return within(a).queryAllByRole("button", { name: label }).find((b) => b.closest("article") === a); };
const reply = async (to, text) => { await user.click(own(to, "Reply")); const box = screen.getByLabelText("Your reply"); await user.clear(box); if (text) await user.type(box, text); await user.click(screen.getByRole("button", { name: "Post" })); };
test("shows the tree", () => {
  localStorage.clear();
  render(<App />);
  expect(by("Ana").contains(by("Ben"))).toBe(true);
  expect(by("Ben").contains(by("Dev"))).toBe(true);
  expect(by("Ana").contains(by("Chloe"))).toBe(false);
});
test("replies at any depth", async () => {
  localStorage.clear();
  render(<App />);
  await reply("Dev", "Yes, a thin one.");
  expect(by("Dev").contains(by("You"))).toBe(true);
  expect(by("You")).toHaveTextContent("Yes, a thin one.");
  expect(screen.queryByLabelText("Your reply")).toBeNull();
});
test("ignores empty replies, one box at a time", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(own("Ana", "Reply"));
  await user.click(own("Chloe", "Reply"));
  expect(screen.getAllByLabelText("Your reply")).toHaveLength(1);
  expect(by("Chloe").contains(screen.getByLabelText("Your reply"))).toBe(true);
  await user.type(screen.getByLabelText("Your reply"), "   ");
  await user.click(screen.getByRole("button", { name: "Post" }));
  expect(screen.getAllByRole("article")).toHaveLength(4);
});`,
  followUps: [
    {
      title: "Delete without losing the thread",
      prompt: `<p>Every comment gets a <b>Delete</b> button. A comment without replies disappears. One with replies stays in place with the text <b>This comment was deleted</b> and without buttons; it disappears as well once its last reply is gone.</p>`,
      tests: `
test("a comment without replies disappears", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(own("Chloe", "Delete"));
  expect(screen.queryByText("Arrived in two days.")).toBeNull();
  expect(screen.getAllByRole("article")).toHaveLength(3);
});
test("a comment with replies keeps its place until they are gone", async () => {
  localStorage.clear();
  render(<App />);
  await user.click(own("Ben", "Delete"));
  expect(screen.queryByText("Mine does, with room to spare.")).toBeNull();
  expect(screen.getByText("This comment was deleted")).toBeInTheDocument();
  expect(by("Ana").contains(by("Dev"))).toBe(true);
  await user.click(own("Dev", "Delete"));
  expect(screen.queryByText("This comment was deleted")).toBeNull();
  expect(screen.getAllByRole("article")).toHaveLength(2);
});`,
    },
    {
      title: "Keep my draft",
      prompt: `<p>A half-written reply must survive a reload. Save it while typing in <code>localStorage</code> under <code>draft-</code> + the comment's id, show it when the box opens again, and remove it after posting.</p>`,
      tests: `
test("a draft survives a reload and is removed after posting", async () => {
  localStorage.clear();
  const { unmount } = render(<App />);
  await user.click(own("Chloe", "Reply"));
  await user.type(screen.getByLabelText("Your reply"), "Same here");
  expect(localStorage.getItem("draft-3")).toBe("Same here");
  unmount();
  render(<App />);
  await user.click(own("Ana", "Reply"));
  expect(screen.getByLabelText("Your reply")).toHaveValue("");
  await user.click(own("Chloe", "Reply"));
  expect(screen.getByLabelText("Your reply")).toHaveValue("Same here");
  await user.click(screen.getByRole("button", { name: "Post" }));
  expect(by("You")).toHaveTextContent("Same here");
  expect(localStorage.getItem("draft-3")).toBeNull();
});`,
    },
  ],
  solutions: [
    {
      label: "flat state, tree while rendering",
      files: {
        "Comments.jsx": `import { useState } from "react";

function ReplyForm({ commentId, onPost }) {
  const key = \`draft-\${commentId}\`;
  const [text, setText] = useState(() => localStorage.getItem(key) ?? "");

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    localStorage.removeItem(key);
    onPost(text.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2 flex gap-2">
      <textarea
        autoFocus
        aria-label="Your reply"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          localStorage.setItem(key, e.target.value);
        }}
        className="flex-1 rounded border p-2"
      />
      <button className="rounded bg-blue-600 px-3 text-white">Post</button>
    </form>
  );
}

function Comment({ comment, thread }) {
  const replies = thread.repliesOf(comment.id);
  return (
    <article aria-label={\`Comment by \${comment.author}\`} className="mt-4 border-l-2 pl-4">
      {comment.deleted ? (
        <p className="text-slate-500 italic">This comment was deleted</p>
      ) : (
        <>
          <b>{comment.author}</b>
          <p>{comment.text}</p>
          <div className="flex gap-3 text-sm text-slate-500">
            <button onClick={() => thread.openReply(comment.id)}>Reply</button>
            <button onClick={() => thread.remove(comment.id)}>Delete</button>
          </div>
          {thread.replyingTo === comment.id && <ReplyForm commentId={comment.id} onPost={(text) => thread.post(comment.id, text)} />}
        </>
      )}
      {replies.map((reply) => (
        <Comment key={reply.id} comment={reply} thread={thread} />
      ))}
    </article>
  );
}

/** Mark as deleted, then drop every deleted comment that has no replies (left). */
function removeComment(comments, id) {
  let next = comments.map((c) => (c.id === id ? { ...c, deleted: true } : c));
  for (;;) {
    const kept = next.filter((c) => !c.deleted || next.some((reply) => reply.parentId === c.id));
    if (kept.length === next.length) return kept;
    next = kept; // its parent may be a deleted comment without replies now
  }
}

export default function Comments({ initial }) {
  const [comments, setComments] = useState(initial);
  const [replyingTo, setReplyingTo] = useState(null);
  const byParent = Map.groupBy(comments, (c) => c.parentId);

  const thread = {
    replyingTo,
    openReply: setReplyingTo,
    repliesOf: (id) => byParent.get(id) ?? [],
    remove: (id) => setComments((prev) => removeComment(prev, id)),
    post(parentId, text) {
      setComments((prev) => [...prev, { id: \`new-\${prev.length}-\${Date.now()}\`, parentId, author: "You", text }]);
      setReplyingTo(null);
    },
  };

  return thread.repliesOf(null).map((comment) => <Comment key={comment.id} comment={comment} thread={thread} />);
}
`,
      },
      note: `A nested structure in state looks natural, but every change then needs a recursive copy. Flat data with <code>parentId</code> is also what a database sends you.`,
    },
  ],
  traps: [
    {
      label: "deleting takes the replies with it",
      files: {
        "Comments.jsx": `import { useState } from "react";
export default function Comments({ initial }) {
  const [cs, set] = useState(initial);
  const [open, setOpen] = useState(null);
  const [text, setText] = useState("");
  const draw = (p) => cs.filter((c) => c.parentId === p).map((c) => (
    <article key={c.id} aria-label={"Comment by " + c.author}>
      <p>{c.text}</p>
      <button onClick={() => { setOpen(c.id); setText(localStorage.getItem("draft-" + c.id) || ""); }}>Reply</button>
      <button onClick={() => set(cs.filter((x) => x.id !== c.id))}>Delete</button>
      {open === c.id && <><textarea aria-label="Your reply" value={text} onChange={(e) => { setText(e.target.value); localStorage.setItem("draft-" + c.id, e.target.value); }} /><button onClick={() => { if (!text.trim()) return; set([...cs, { id: Date.now(), parentId: c.id, author: "You", text }]); setOpen(null); localStorage.removeItem("draft-" + c.id); }}>Post</button></>}
      {draw(c.id)}
    </article>
  ));
  return draw(null);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the data structure first. After that, re-renders: with 5,000 comments, memoise <code>Comment</code> and keep the reply text inside the form, as here.`,
};
