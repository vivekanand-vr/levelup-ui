import type { Challenge } from "../../types";
import { grader } from "../shared";

const original = (toggle = "setLiked(!liked)", count = "likes + (liked ? 1 : 0)") => `import { useState } from "react";

export default function LikeButton({ likes }) {
  const [liked, setLiked] = useState(false);
  return (
    <div className="like-box">
      <button className={liked ? "btn liked" : "btn"} aria-pressed={liked} onClick={() => ${toggle}}>
        <span className="icon" aria-hidden="true">{liked ? "♥" : "♡"}</span> Like
      </button>
      <span className="count">{${count}} likes</span>
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w25-05",
  title: "Survive a refactor",
  difficulty: 3,
  prompt: `<p>The tests of <code>LikeButton</code> look at class names and at the order of elements. Tomorrow the team replaces the CSS classes with Tailwind and reorders the markup. The component will behave exactly the same, and every test will fail for no reason.</p>
<p>Rewrite <code>LikeButton.test.jsx</code> so the tests check only what a user can perceive: a toggle button named <b>Like</b> (<code>aria-pressed</code>) and the text <b><i>n</i> likes</b>. They must:</p>
<ul>
<li>pass with today's component <b>and</b> with the refactored one;</li>
<li>still notice when a click does not change the count, and when a second click does not take the like back.</li>
</ul>`,
  hint: [
    "Replace <code>container.querySelector(\".btn\")</code> with <code>screen.getByRole(\"button\", { name: \"Like\" })</code>.",
    "Instead of the class <code>liked</code>, check <code>toHaveAttribute(\"aria-pressed\", \"true\")</code>. Instead of <code>.count</code>, find the text <code>11 likes</code>.",
  ],
  files: {
    "LikeButton.test.jsx": `import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import LikeButton from "./LikeButton";

// TODO: these tests know far too much about the markup
test("likes", async () => {
  const { container } = render(<LikeButton likes={10} />);
  const button = container.querySelector(".btn");
  await userEvent.click(button);
  expect(button).toHaveClass("liked");
  expect(container.firstChild.lastChild.textContent).toBe("11 likes");
});
`,
    "LikeButton.jsx": original(),
    "App.jsx": `import LikeButton from "./LikeButton";

export default function App() {
  return <div className="p-4"><LikeButton likes={10} /></div>;
}
`,
  },
  entry: "App.jsx",
  tests: `${grader("LikeButton.test.jsx")}
const refactored = \`import { useReducer } from "react";
export default function LikeButton({ likes }) {
  const [on, toggle] = useReducer((v) => !v, false);
  return (
    <section className="flex flex-row-reverse gap-2">
      <p className="text-sm"><span>{likes + Number(on)} likes</span></p>
      <button type="button" aria-label="Like" aria-pressed={on} onClick={toggle} className={on ? "text-red-600" : "text-slate-400"}>
        <svg viewBox="0 0 10 10" width="10" height="10"><circle cx="5" cy="5" r="4" /></svg>
      </button>
    </section>
  );
}\`;
test("your tests pass with today's component", async () => passes(await suite()));
test("they pass with the refactored component", async () => {
  const r = await suite({ "LikeButton.jsx": refactored });
  if (r.failed.length) throw new Error('The behaviour is the same, but "' + r.failed[0] + '" fails: ' + r.results.find((t) => !t.pass).error);
  passes(r);
});
test("they notice a count that does not change", () => catches({ "LikeButton.jsx": ${JSON.stringify(original(undefined, "likes"))} }, "the count stays the same after a click"));
test("they notice a like that cannot be taken back", () => catches({ "LikeButton.jsx": ${JSON.stringify(original("setLiked(true)"))} }, "a second click does not take the like back"));`,
  solutions: [
    {
      label: "what the user perceives",
      files: {
        "LikeButton.test.jsx": `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import LikeButton from "./LikeButton";

test("a click likes, a second click takes it back", async () => {
  const user = userEvent.setup();
  render(<LikeButton likes={10} />);
  const button = screen.getByRole("button", { name: "Like" });
  expect(button).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByText("10 likes")).toBeInTheDocument();

  await user.click(button);
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("11 likes")).toBeInTheDocument();

  await user.click(button);
  expect(button).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByText("10 likes")).toBeInTheDocument();
});
`,
      },
      note: "The refactored version swaps <code>useState</code> for <code>useReducer</code>, changes every class, the markup and the icon. Nothing a user perceives changed, so a good test does not notice.",
    },
  ],
};
