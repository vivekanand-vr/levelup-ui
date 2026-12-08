import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w7-01",
  title: "Focus the search box",
  difficulty: 1,
  prompt: `<p>The ShopVerse header has a search input (label <b>Search products</b>) and a button <b>Focus search</b>. Make the button move the keyboard focus into the input.</p>`,
  hint: [
    "Create a ref with <code>useRef(null)</code> and attach it: <code>&lt;input ref={searchRef} … /&gt;</code>.",
    "In the button's <code>onClick</code>, call <code>searchRef.current.focus()</code>.",
  ],
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <input
        aria-label="Search products"
        placeholder="Search products"
        className="w-64 rounded-lg border border-slate-300 px-3 py-2"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">
        Focus search
      </button>
    </div>
  );
}
`,
  },
  tests: `
test("the input starts without focus", () => {
  render(<App />);
  expect(screen.getByLabelText("Search products")).not.toHaveFocus();
});
test("clicking Focus search focuses the input", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Focus search" }));
  expect(screen.getByLabelText("Search products")).toHaveFocus();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useRef } from "react";

export default function App() {
  const searchRef = useRef(null);

  return (
    <div className="flex gap-2 p-6">
      <input
        ref={searchRef}
        aria-label="Search products"
        placeholder="Search products"
        className="w-64 rounded-lg border border-slate-300 px-3 py-2"
      />
      <button
        onClick={() => searchRef.current.focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus search
      </button>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useRef } from "react";

export default function App() {
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex gap-2 p-6">
      <input
        ref={searchRef}
        aria-label="Search products"
        placeholder="Search products"
        className="w-64 rounded-lg border border-slate-300 px-3 py-2"
      />
      <button
        onClick={() => searchRef.current?.focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus search
      </button>
    </div>
  );
}
`,
      },
      note: "<code>searchRef.current</code> is the real <code>&lt;input&gt;</code> element, so any DOM method works on it. In TypeScript it may be <code>null</code>, hence <code>?.</code>.",
    },
    {
      label: "document.getElementById (avoid)",
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <input
        id="search"
        aria-label="Search products"
        placeholder="Search products"
        className="w-64 rounded-lg border border-slate-300 px-3 py-2"
      />
      <button
        onClick={() => document.getElementById("search").focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus search
      </button>
    </div>
  );
}
`,
      },
      note: "Looking the element up with <code>document.getElementById</code> also works, but avoid it in React: ids must be unique on the whole page, so the component breaks if it's rendered twice. A ref always points to <i>this</i> component's input.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <input autoFocus aria-label="Search products" />
      <button>Focus search</button>
    </div>
  );
}
`,
      },
    },
  ],
};
