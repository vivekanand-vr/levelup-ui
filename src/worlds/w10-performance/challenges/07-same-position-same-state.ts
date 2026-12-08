import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 7
export const challenge: Challenge = {
  id: "w10-07",
  title: "Same position, same state",
  difficulty: 2,
  prompt: `<p>In the quiz game, two players take turns. Aarav scores 2 points, you click <b>Next player</b>, and Emma starts with 2 points too.</p>
<p>Fix it so that each turn starts with <b>Score: 0</b> for the new player. The heading shows the player's name (<b>Aarav</b> or <b>Emma</b>) and <b>Add point</b> adds one.</p>`,
  hint: [
    "Both branches render a <code>Scoreboard</code> in the same spot, so React treats them as the same component.",
    "Give each a different <code>key</code>, or render them in different positions.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

function Scoreboard({ player }) {
  const [score, setScore] = useState(0);
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-4">
      <h3 className="text-lg font-semibold">{player}</h3>
      <p>Score: {score}</p>
      <button onClick={() => setScore(score + 1)} className="rounded-md bg-blue-600 px-3 py-1 text-white">
        Add point
      </button>
    </div>
  );
}

export default function App() {
  const [isAarav, setIsAarav] = useState(true);
  return (
    <div className="max-w-xs space-y-3 p-6">
      {isAarav ? <Scoreboard player="Aarav" /> : <Scoreboard player="Emma" />}
      <button onClick={() => setIsAarav(!isAarav)} className="text-sm text-blue-700 underline">
        Next player
      </button>
    </div>
  );
}
`,
  },
  tests: `
test("Add point counts", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add point" }));
  await user.click(screen.getByRole("button", { name: "Add point" }));
  expect(screen.getByText("Score: 2")).toBeInTheDocument();
});
test("the next player starts at 0", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add point" }));
  await user.click(screen.getByRole("button", { name: "Add point" }));
  await user.click(screen.getByRole("button", { name: "Next player" }));
  expect(screen.getByRole("heading", { name: "Emma" })).toBeInTheDocument();
  expect(screen.getByText("Score: 0")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "different keys",
      files: {
        "App.jsx": `import { useState } from "react";

function Scoreboard({ player }) {
  const [score, setScore] = useState(0);
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-4">
      <h3 className="text-lg font-semibold">{player}</h3>
      <p>Score: {score}</p>
      <button onClick={() => setScore(score + 1)} className="rounded-md bg-blue-600 px-3 py-1 text-white">
        Add point
      </button>
    </div>
  );
}

export default function App() {
  const [isAarav, setIsAarav] = useState(true);
  return (
    <div className="max-w-xs space-y-3 p-6">
      {isAarav ? <Scoreboard key="Aarav" player="Aarav" /> : <Scoreboard key="Emma" player="Emma" />}
      <button onClick={() => setIsAarav(!isAarav)} className="text-sm text-blue-700 underline">
        Next player
      </button>
    </div>
  );
}
`,
      },
      note: "Different keys make them different components to React, so switching unmounts one and mounts the other with fresh state.",
    },
    {
      label: "different positions",
      files: {
        "App.jsx": `import { useState } from "react";

function Scoreboard({ player }) {
  const [score, setScore] = useState(0);
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-4">
      <h3 className="text-lg font-semibold">{player}</h3>
      <p>Score: {score}</p>
      <button onClick={() => setScore(score + 1)} className="rounded-md bg-blue-600 px-3 py-1 text-white">
        Add point
      </button>
    </div>
  );
}

export default function App() {
  const [isAarav, setIsAarav] = useState(true);
  return (
    <div className="max-w-xs space-y-3 p-6">
      {isAarav && <Scoreboard player="Aarav" />}
      {!isAarav && <Scoreboard player="Emma" />}
      <button onClick={() => setIsAarav(!isAarav)} className="text-sm text-blue-700 underline">
        Next player
      </button>
    </div>
  );
}
`,
      },
      note: "Two separate <code>{… &amp;&amp; …}</code> slots are two positions in the tree (the <code>false</code> one is an empty slot), so each player has their own spot.",
    },
  ],
};
