import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-04",
  title: "Like button for a design system",
  difficulty: 2,
  companies: ["Amazon"],
  prompt: `<p>Write a <code>LikeButton</code> that any team can drop in. It keeps its own state and tells the page through callbacks.</p>
<ul>
<li>Props: <code>initialLiked</code> (default <code>false</code>), <code>onLike</code> and <code>onUnlike</code> (both optional).</li>
<li>One button reading <b>Like</b> or <b>Liked</b>, with <code>aria-pressed</code> set to match.</li>
<li>Clicking flips it and calls <code>onLike</code> when it becomes liked, <code>onUnlike</code> when it becomes not liked.</li>
</ul>`,
  hint: [`Call the callback in the click handler, not in an effect or inside a state updater: it must run once per click.`],
  files: {
    "App.jsx": `import LikeButton from "./LikeButton";

export default function App() {
  return (
    <main className="p-6">
      <LikeButton onLike={() => console.log("liked")} onUnlike={() => console.log("unliked")} />
    </main>
  );
}
`,
    "LikeButton.jsx": `export default function LikeButton({ initialLiked = false, onLike, onUnlike }) {
  // TODO
  return <button>Like</button>;
}
`,
  },
  tests: `
import LikeButton from "./LikeButton";
const button = () => screen.getByRole("button");
test("starts from initialLiked", () => {
  render(<LikeButton initialLiked />);
  expect(button()).toHaveTextContent(/^Liked$/);
  expect(button()).toHaveAttribute("aria-pressed", "true");
});
test("a click flips it and runs the matching callback once", async () => {
  const onLike = fn(), onUnlike = fn();
  render(<LikeButton onLike={onLike} onUnlike={onUnlike} />);
  expect(button()).toHaveAttribute("aria-pressed", "false");
  await user.click(button());
  await waitFor(() => expect(button()).toHaveTextContent(/^Liked$/));
  expect(onLike).toHaveBeenCalledTimes(1);
  expect(onUnlike).toHaveBeenCalledTimes(0);
  await user.click(button());
  await waitFor(() => expect(button()).toHaveTextContent(/^Like$/));
  expect(onUnlike).toHaveBeenCalledTimes(1);
});
test("works without callbacks", async () => {
  render(<LikeButton />);
  await user.click(button());
  expect(button()).toHaveAttribute("aria-pressed", "true");
});`,
  followUps: [
    {
      title: "The server can say no",
      prompt: `<p>The callbacks may return a promise. Keep the button fast and honest:</p>
<ul>
<li>It flips <b>at once</b>, without waiting for the promise.</li>
<li>If the promise rejects, it flips back and shows <b>Could not save. Try again.</b> in an element with <code>role="alert"</code>. The next click removes the message.</li>
<li>Clicks while a promise is pending are ignored.</li>
</ul>`,
      tests: `
test("flips before the server answers, and ignores clicks until it does", async () => {
  const onLike = fn(() => sleep(80)), onUnlike = fn();
  render(<LikeButton onLike={onLike} onUnlike={onUnlike} />);
  fireEvent.click(button());
  expect(button()).toHaveTextContent(/^Liked$/);
  fireEvent.click(button());
  fireEvent.click(button());
  await act(() => sleep(120));
  expect(button()).toHaveTextContent(/^Liked$/);
  expect(onLike).toHaveBeenCalledTimes(1);
  expect(onUnlike).toHaveBeenCalledTimes(0);
});
test("a failure flips it back and says so", async () => {
  let ok = false;
  render(<LikeButton onLike={() => (ok ? Promise.resolve() : Promise.reject(new Error("500")))} />);
  await user.click(button());
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not save. Try again.");
  expect(button()).toHaveTextContent(/^Like$/);
  ok = true;
  await user.click(button());
  await waitFor(() => expect(button()).toHaveTextContent(/^Liked$/));
  expect(screen.queryByRole("alert")).toBeNull();
});`,
    },
  ],
  solutions: [
    {
      label: "optimistic, with a rollback",
      files: {
        "LikeButton.jsx": `import { useRef, useState } from "react";

export default function LikeButton({ initialLiked = false, onLike, onUnlike }) {
  const [liked, setLiked] = useState(initialLiked);
  const [failed, setFailed] = useState(false);
  const pending = useRef(false); // a ref blocks a second click even before the next render

  async function toggle() {
    if (pending.current) return;
    pending.current = true;
    const next = !liked;
    setLiked(next);
    setFailed(false);
    try {
      await (next ? onLike?.() : onUnlike?.());
    } catch {
      setLiked(!next);
      setFailed(true);
    } finally {
      pending.current = false;
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        aria-pressed={liked}
        onClick={toggle}
        className={
          "rounded-full border px-4 py-1.5 font-medium " + (liked ? "border-rose-600 bg-rose-600 text-white" : "border-slate-300")
        }
      >
        {liked ? "Liked" : "Like"}
      </button>
      {failed && (
        <span role="alert" className="text-sm text-red-700">
          Could not save. Try again.
        </span>
      )}
    </div>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "waits for the server before flipping",
      files: {
        "LikeButton.jsx": `import { useState } from "react";
export default function LikeButton({ initialLiked = false, onLike, onUnlike }) {
  const [liked, setLiked] = useState(initialLiked);
  async function toggle() {
    await (liked ? onUnlike?.() : onLike?.());
    setLiked(!liked);
  }
  return <button aria-pressed={liked} onClick={toggle}>{liked ? "Liked" : "Like"}</button>;
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> a design-system component does not know about your API. It reports what happened and lets the caller decide.`,
};
