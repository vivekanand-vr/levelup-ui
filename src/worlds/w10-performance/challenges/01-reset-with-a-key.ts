import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 1
export const challenge: Challenge = {
  id: "w10-01",
  title: "Reset with a key",
  difficulty: 2,
  prompt: `<p>On the review page, a shopper typed a review for the Nova X1, switched to the AirBuds, and their half-written text was still there. Reviews must <b>start empty for every product</b>.</p>
<p>Fix it so that switching product (buttons <b>Nova X1</b> and <b>AirBuds</b>) gives a fresh, empty <b>Your review</b> box and <b>Characters: 0</b>. Typing must still work normally.</p>`,
  hint: [
    "React keeps <code>ReviewForm</code>'s state because it's the same component at the same position.",
    "Give it a key that changes with the product: <code>&lt;ReviewForm key={selectedId} … /&gt;</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

const PRODUCTS = [{ id: 1, name: "Nova X1" }, { id: 8, name: "AirBuds" }];

function ReviewForm({ productName }) {
  const [draft, setDraft] = useState("");
  return (
    <div className="space-y-2">
      <textarea
        aria-label="Your review"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="h-24 w-full rounded-lg border border-slate-300 p-2"
        placeholder={"What do you think of the " + productName + "?"}
      />
      <p className="text-sm text-slate-500">Characters: {draft.length}</p>
    </div>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = PRODUCTS.find((p) => p.id === selectedId);
  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex gap-2">
        {PRODUCTS.map((p) => (
          <button key={p.id} onClick={() => setSelectedId(p.id)}
            className={"rounded-md px-3 py-1 " + (p.id === selectedId ? "bg-blue-600 text-white" : "bg-slate-100")}>
            {p.name}
          </button>
        ))}
      </div>
      <h2 className="text-lg font-semibold">Review: {product.name}</h2>
      <ReviewForm productName={product.name} />
    </div>
  );
}
`,
  },
  tests: `
const box = () => screen.getByLabelText("Your review");
test("typing works and counts characters", async () => {
  render(<App />);
  await user.type(box(), "Great");
  expect(box()).toHaveValue("Great");
  expect(screen.getByText("Characters: 5")).toBeInTheDocument();
});
test("switching product clears the review", async () => {
  render(<App />);
  await user.type(box(), "Great phone");
  await user.click(screen.getByRole("button", { name: "AirBuds" }));
  expect(screen.getByRole("heading", { name: "Review: AirBuds" })).toBeInTheDocument();
  expect(box()).toHaveValue("");
  expect(screen.getByText("Characters: 0")).toBeInTheDocument();
});
test("switching back also starts empty", async () => {
  render(<App />);
  await user.type(box(), "Great phone");
  await user.click(screen.getByRole("button", { name: "AirBuds" }));
  await user.type(box(), "Nice");
  await user.click(screen.getByRole("button", { name: "Nova X1" }));
  expect(box()).toHaveValue("");
});`,
  solutions: [
    {
      label: "a key",
      files: {
        "App.jsx": `import { useState } from "react";

const PRODUCTS = [{ id: 1, name: "Nova X1" }, { id: 8, name: "AirBuds" }];

function ReviewForm({ productName }) {
  const [draft, setDraft] = useState("");
  return (
    <div className="space-y-2">
      <textarea
        aria-label="Your review"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="h-24 w-full rounded-lg border border-slate-300 p-2"
        placeholder={"What do you think of the " + productName + "?"}
      />
      <p className="text-sm text-slate-500">Characters: {draft.length}</p>
    </div>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = PRODUCTS.find((p) => p.id === selectedId);
  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex gap-2">
        {PRODUCTS.map((p) => (
          <button key={p.id} onClick={() => setSelectedId(p.id)}
            className={"rounded-md px-3 py-1 " + (p.id === selectedId ? "bg-blue-600 text-white" : "bg-slate-100")}>
            {p.name}
          </button>
        ))}
      </div>
      <h2 className="text-lg font-semibold">Review: {product.name}</h2>
      <ReviewForm key={selectedId} productName={product.name} />
    </div>
  );
}
`,
      },
      note: "A new key means a new component instance: React unmounts the old form (and its state) and mounts a fresh one. One attribute, no extra logic.",
    },
    {
      label: "reset in an effect (works, but worse)",
      files: {
        "App.jsx": `import { useState, useEffect } from "react";

const PRODUCTS = [{ id: 1, name: "Nova X1" }, { id: 8, name: "AirBuds" }];

function ReviewForm({ productName }) {
  const [draft, setDraft] = useState("");
  useEffect(() => {
    setDraft("");
  }, [productName]);
  return (
    <div className="space-y-2">
      <textarea
        aria-label="Your review"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="h-24 w-full rounded-lg border border-slate-300 p-2"
        placeholder={"What do you think of the " + productName + "?"}
      />
      <p className="text-sm text-slate-500">Characters: {draft.length}</p>
    </div>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = PRODUCTS.find((p) => p.id === selectedId);
  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex gap-2">
        {PRODUCTS.map((p) => (
          <button key={p.id} onClick={() => setSelectedId(p.id)}
            className={"rounded-md px-3 py-1 " + (p.id === selectedId ? "bg-blue-600 text-white" : "bg-slate-100")}>
            {p.name}
          </button>
        ))}
      </div>
      <h2 className="text-lg font-semibold">Review: {product.name}</h2>
      <ReviewForm productName={product.name} />
    </div>
  );
}
`,
      },
      note: "This first renders the new product with the <i>old</i> text, then the effect clears it and renders again: an extra render and a brief flash of stale content. It also has to reset every piece of state by hand. Prefer the key.",
    },
  ],
};
