import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w4-01",
  title: "Add to cart counter",
  difficulty: 1,
  prompt: `<p>The <b>Add to cart</b> button should increase the number shown in <b>In cart: 0</b> by one per click.</p>
<p>The starter uses a normal variable, so nothing changes on screen. Use <code>useState</code>.</p>`,
  hint: [
    '<code>import { useState } from "react";</code>',
    "<code>const [count, setCount] = useState(0);</code> and <code>onClick={() =&gt; setCount(count + 1)}</code>.",
  ],
  files: {
    "App.jsx": `export default function App() {
  let count = 0;
  return (
    <div className="space-y-3 p-6">
      <p className="text-lg">In cart: {count}</p>
      <button
        onClick={() => {
          count = count + 1;
        }}
        className="rounded-lg bg-blue-600 px-4 py-2 text-white"
      >
        Add to cart
      </button>
    </div>
  );
}
`,
  },
  tests: `
test("starts at 0", () => {
  render(<App />);
  expect(screen.getByText("In cart: 0")).toBeInTheDocument();
});
test("each click adds one", async () => {
  render(<App />);
  const btn = screen.getByRole("button", { name: "Add to cart" });
  await user.click(btn);
  await user.click(btn);
  await user.click(btn);
  expect(screen.getByText("In cart: 3")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div className="space-y-3 p-6">
      <p className="text-lg">In cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState<number>(0);
  return (
    <div className="space-y-3 p-6">
      <p className="text-lg">In cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
      },
      note: "<code>useState&lt;number&gt;</code> is optional here: TypeScript already infers <code>number</code> from <code>0</code>.",
    },
    {
      label: "named handler + updater",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  function handleAdd() {
    setCount((c) => c + 1);
  }
  return (
    <div className="space-y-3 p-6">
      <p>In cart: {count}</p>
      <button onClick={handleAdd}>Add to cart</button>
    </div>
  );
}
`,
      },
      note: "A named handler keeps the JSX tidy once the logic grows beyond one line.",
    },
  ],
};
