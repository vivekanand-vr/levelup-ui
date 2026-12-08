import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 3
export const challenge: Challenge = {
  id: "w10-03",
  title: "Pass children instead",
  difficulty: 2,
  prompt: `<p><code>Highlight</code> draws a ring around a section when you click <b>Toggle highlight</b>, but every toggle also re-renders the expensive <code>FeaturedProducts</code> inside it.</p>
<ul>
<li>Change <code>Highlight</code> to accept a <code>children</code> prop and render it inside the section (after the button).</li>
<li>In <code>App</code>, render <code>&lt;Highlight&gt;&lt;FeaturedProducts /&gt;&lt;/Highlight&gt;</code>.</li>
<li>Toggling must not re-render <code>FeaturedProducts</code>. The section (<code>data-testid="box"</code>) must still get the classes <code>ring-2 ring-blue-500</code> when highlighted.</li>
</ul>`,
  hint: "Elements passed as <code>children</code> are created by <code>App</code>, which doesn't re-render when <code>Highlight</code>'s state changes, so React reuses them.",
  files: {
    "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function FeaturedProducts() {
  console.log("render FeaturedProducts");
  return (
    <div>
      <h3 className="font-semibold">Featured products</h3>
      <ul className="text-slate-600">
        {products.slice(0, 3).map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}

export function Highlight() {
  const [on, setOn] = useState(false);
  return (
    <section data-testid="box" className={"space-y-3 rounded-xl p-4 " + (on ? "ring-2 ring-blue-500" : "")}>
      <button onClick={() => setOn(!on)} className="rounded-md bg-slate-100 px-3 py-1">
        Toggle highlight
      </button>
      <FeaturedProducts />
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Highlight />
    </div>
  );
}
`,
  },
  tests: `
const featuredRenders = () => logs.filter((l) => l.text === "render FeaturedProducts").length;
test("Highlight renders its children", () => {
  render(<mod.Highlight><p>Hello child</p></mod.Highlight>);
  expect(screen.getByText("Hello child")).toBeInTheDocument();
});
test("App still shows the featured products", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Featured products" })).toBeInTheDocument();
});
test("toggling adds and removes the ring", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Toggle highlight" }));
  expect(screen.getByTestId("box")).toHaveClass("ring-2", "ring-blue-500");
  await user.click(screen.getByRole("button", { name: "Toggle highlight" }));
  expect(screen.getByTestId("box")).not.toHaveClass("ring-2");
});
test("toggling does not re-render FeaturedProducts", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Toggle highlight" }));
  await user.click(screen.getByRole("button", { name: "Toggle highlight" }));
  expect(featuredRenders()).toBe(1);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function FeaturedProducts() {
  console.log("render FeaturedProducts");
  return (
    <div>
      <h3 className="font-semibold">Featured products</h3>
      <ul className="text-slate-600">
        {products.slice(0, 3).map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}

export function Highlight({ children }) {
  const [on, setOn] = useState(false);
  return (
    <section data-testid="box" className={"space-y-3 rounded-xl p-4 " + (on ? "ring-2 ring-blue-500" : "")}>
      <button onClick={() => setOn(!on)} className="rounded-md bg-slate-100 px-3 py-1">
        Toggle highlight
      </button>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Highlight>
        <FeaturedProducts />
      </Highlight>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState, type ReactNode } from "react";
import { products } from "shopverse";

export function FeaturedProducts() {
  console.log("render FeaturedProducts");
  return (
    <div>
      <h3 className="font-semibold">Featured products</h3>
      <ul className="text-slate-600">
        {products.slice(0, 3).map((p: { id: number; name: string }) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}

export function Highlight({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  return (
    <section data-testid="box" className={"space-y-3 rounded-xl p-4 " + (on ? "ring-2 ring-blue-500" : "")}>
      <button onClick={() => setOn(!on)} className="rounded-md bg-slate-100 px-3 py-1">
        Toggle highlight
      </button>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Highlight>
        <FeaturedProducts />
      </Highlight>
    </div>
  );
}
`,
      },
      note: "This pattern is everywhere: layouts, modals, cards, providers. A wrapper with state can't slow down content it merely receives.",
    },
  ],
};
