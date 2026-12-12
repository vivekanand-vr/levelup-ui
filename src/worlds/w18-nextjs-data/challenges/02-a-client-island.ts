import type { Challenge } from "../../types";
import { layout } from "../shared";

const page = `import { fetchProducts } from "shopverse";
import LikeButton from "@/components/LikeButton";

export default async function HomePage() {
  const { items } = await fetchProducts({ category: "Phones" });
  return (
    <ul className="space-y-2">
      {items.map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
          <span>{p.name}</span>
          <LikeButton name={p.name} />
        </li>
      ))}
    </ul>
  );
}
`;

const likeButton = (head: string) => `${head}import { useState } from "react";

export default function LikeButton({ name }) {
  const [liked, setLiked] = useState(false);
  return (
    <button
      aria-pressed={liked}
      aria-label={"Like " + name}
      onClick={() => setLiked(!liked)}
      className={"rounded-full px-3 py-1 text-sm " + (liked ? "bg-rose-600 text-white" : "border border-slate-300")}
    >
      {liked ? "♥ Liked" : "♡ Like"}
    </button>
  );
}
`;

export const challenge: Challenge = {
  id: "w18-02",
  title: "A client island",
  difficulty: 2,
  prompt: `<p>The phones list is a Server Component, which is right: it fetches data and needs no interactivity. Each row also has a <b>Like</b> button with state, and the preview fails: <code>LikeButton</code> uses <code>useState</code>, but it is a Server Component.</p>
<p>Make <b>only</b> <code>components/LikeButton.jsx</code> a Client Component. The page stays a Server Component (it is <code>async</code> and fetches data). Each button is named <b>Like <i>product name</i></b> and toggles <code>aria-pressed</code>.</p>`,
  hint: [
    "<code>\"use client\"</code> marks a file, and everything it imports, as client code. Put it on the smallest piece that needs the browser.",
    "Putting <code>\"use client\"</code> on the page would turn it into a client component, which cannot be <code>async</code>.",
  ],
  files: {
    "components/LikeButton.jsx": likeButton("// TODO: this needs the browser (state and a click handler)\n"),
    "app/page.jsx": page,
    "app/layout.jsx": layout,
  },
  entry: "app/page.jsx",
  tests: `
test("the server-rendered list has a Like button per phone", async () => {
  await renderRoute("/");
  expect(screen.getAllByRole("button", { name: /^Like / })).toHaveLength(3);
  expect(api.calls("fetchProducts")).toHaveLength(1);
});
test("each button keeps its own state", async () => {
  await renderRoute("/");
  await user.click(screen.getByRole("button", { name: "Like Nova X1 Pro" }));
  expect(screen.getByRole("button", { name: "Like Nova X1 Pro" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Like Pixelite 8" })).toHaveAttribute("aria-pressed", "false");
  await user.click(screen.getByRole("button", { name: "Like Nova X1 Pro" }));
  expect(screen.getByRole("button", { name: "Like Nova X1 Pro" })).toHaveAttribute("aria-pressed", "false");
});`,
  solutions: [
    {
      label: '"use client" on the leaf',
      files: { "components/LikeButton.jsx": likeButton(`"use client";\n\n`) },
      note: "This is the <i>islands</i> pattern: a server-rendered page with small interactive islands. Only <code>LikeButton</code>'s code is sent to the browser; the list, the fetch and the shopverse import stay on the server.",
    },
  ],
  traps: [
    {
      label: '"use client" on the whole page',
      files: { "components/LikeButton.jsx": likeButton(""), "app/page.jsx": `"use client";\n` + page },
    },
  ],
};
