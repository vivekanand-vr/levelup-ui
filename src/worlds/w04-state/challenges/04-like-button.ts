import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-04",
  title: "Like button",
  difficulty: 1,
  prompt: `<p>Build <code>LikeButton</code> with a prop <code>initialLikes</code>. It renders:</p>
<ul>
<li>a button labelled <b>Like</b>, which becomes <b>Liked</b> after clicking, with <code>aria-pressed</code> <code>false</code>/<code>true</code> to match;</li>
<li>a paragraph with the count: <b>41 likes</b> (or <b>1 like</b>).</li>
</ul>
<p>Clicking toggles: liking adds one, clicking again removes it.</p>`,
  hint: [
    "Keep one boolean: <code>const [liked, setLiked] = useState(false)</code>.",
    "The count is derived: <code>initialLikes + (liked ? 1 : 0)</code>.",
  ],
  files: {
    "App.jsx": `export function LikeButton({ initialLikes }) {
  return (
    <div className="flex items-center gap-3">
      <button aria-pressed="false" className="rounded-full border px-4 py-1">Like</button>
      <p>{initialLikes} likes</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <LikeButton initialLikes={41} />
    </div>
  );
}
`,
  },
  tests: `
const { LikeButton } = mod;
test("starts unliked with the initial count", () => {
  render(<LikeButton initialLikes={41} />);
  expect(screen.getByRole("button", { name: "Like" })).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByText("41 likes")).toBeInTheDocument();
});
test("clicking likes: Liked, pressed, +1", async () => {
  render(<LikeButton initialLikes={41} />);
  await user.click(screen.getByRole("button", { name: "Like" }));
  expect(screen.getByRole("button", { name: "Liked" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("42 likes")).toBeInTheDocument();
});
test("clicking again unlikes", async () => {
  render(<LikeButton initialLikes={41} />);
  await user.click(screen.getByRole("button"));
  await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button", { name: "Like" })).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByText("41 likes")).toBeInTheDocument();
});
test("singular: 1 like", async () => {
  render(<LikeButton initialLikes={0} />);
  expect(screen.getByText("0 likes")).toBeInTheDocument();
  await user.click(screen.getByRole("button"));
  expect(screen.getByText("1 like")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "one boolean, derived count",
      files: {
        "App.jsx": `import { useState } from "react";

export function LikeButton({ initialLikes }) {
  const [liked, setLiked] = useState(false);
  const likes = initialLikes + (liked ? 1 : 0);
  return (
    <div className="flex items-center gap-3">
      <button
        aria-pressed={liked}
        onClick={() => setLiked(!liked)}
        className={"rounded-full border px-4 py-1 " + (liked ? "border-blue-600 bg-blue-600 text-white" : "")}
      >
        {liked ? "Liked" : "Like"}
      </button>
      <p>{likes} {likes === 1 ? "like" : "likes"}</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <LikeButton initialLikes={41} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

type LikeButtonProps = { initialLikes: number };

export function LikeButton({ initialLikes }: LikeButtonProps) {
  const [liked, setLiked] = useState(false);
  const likes = initialLikes + (liked ? 1 : 0);
  return (
    <div className="flex items-center gap-3">
      <button
        aria-pressed={liked}
        onClick={() => setLiked((l) => !l)}
        className={"rounded-full border px-4 py-1 " + (liked ? "border-blue-600 bg-blue-600 text-white" : "")}
      >
        {liked ? "Liked" : "Like"}
      </button>
      <p>{likes} {likes === 1 ? "like" : "likes"}</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <LikeButton initialLikes={41} />
    </div>
  );
}
`,
      },
      note: "Storing only <code>liked</code> means the count can never disagree with it.",
    },
    {
      label: "two pieces of state",
      files: {
        "App.jsx": `import { useState } from "react";

export function LikeButton({ initialLikes }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  function toggle() {
    setLikes(liked ? likes - 1 : likes + 1);
    setLiked(!liked);
  }
  return (
    <div>
      <button aria-pressed={liked} onClick={toggle}>{liked ? "Liked" : "Like"}</button>
      <p>{likes} {likes === 1 ? "like" : "likes"}</p>
    </div>
  );
}

export default function App() {
  return <LikeButton initialLikes={41} />;
}
`,
      },
      note: "This works, but two values must now be kept in sync by hand. Deriving one from the other is safer.",
    },
  ],
};
