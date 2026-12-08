import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w3-06",
  title: "The stray zero",
  difficulty: 2,
  prompt: `<p><code>CartBadge</code> shows a badge like <b>3 items</b> (or <b>1 item</b> for exactly one). When <code>count</code> is <code>0</code> it must render <b>nothing at all</b>.</p>
<p>The starter uses <code>count &amp;&amp; …</code>. Run it and look at the preview: a lonely <b>0</b> appears. Fix it, and get the singular right.</p>`,
  hint: [
    "<code>{count &gt; 0 &amp;&amp; …}</code> makes the left side a real boolean.",
    'Singular: <code>count === 1 ? "item" : "items"</code>.',
  ],
  files: {
    "App.jsx": `export function CartBadge({ count }) {
  return (
    <>
      {count && (
        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-sm text-white">
          {count} items
        </span>
      )}
    </>
  );
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <CartBadge count={0} />
      <CartBadge count={1} />
      <CartBadge count={3} />
    </div>
  );
}
`,
  },
  tests: `
const { CartBadge } = mod;
test("count 0 renders nothing (not even a 0)", () => {
  const { container } = render(<CartBadge count={0} />);
  expect(container.textContent).toBe("");
});
test("count 3 shows 3 items", () => {
  render(<CartBadge count={3} />);
  expect(screen.getByText("3 items")).toBeInTheDocument();
});
test("count 1 shows 1 item (singular)", () => {
  render(<CartBadge count={1} />);
  expect(screen.getByText("1 item")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `export function CartBadge({ count }) {
  return (
    <>
      {count > 0 && (
        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-sm text-white">
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </>
  );
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <CartBadge count={0} />
      <CartBadge count={1} />
      <CartBadge count={3} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `export function CartBadge({ count }: { count: number }) {
  return (
    <>
      {count > 0 && (
        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-sm text-white">
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </>
  );
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <CartBadge count={0} />
      <CartBadge count={1} />
      <CartBadge count={3} />
    </div>
  );
}
`,
      },
    },
    {
      label: "return null",
      files: {
        "App.jsx": `export function CartBadge({ count }) {
  if (count === 0) return null;
  return (
    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-sm text-white">
      {count} {count === 1 ? "item" : "items"}
    </span>
  );
}

export default function App() {
  return (
    <div className="flex gap-3 p-6">
      <CartBadge count={0} />
      <CartBadge count={1} />
      <CartBadge count={3} />
    </div>
  );
}
`,
      },
      note: 'Returning <code>null</code> is the clearest way to say "this component renders nothing".',
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export function CartBadge({ count }) {
  return <>{count && <span>{count} {count === 1 ? "item" : "items"}</span>}</>;
}
export default function App() { return <CartBadge count={0} />; }
`,
      },
    },
  ],
};
