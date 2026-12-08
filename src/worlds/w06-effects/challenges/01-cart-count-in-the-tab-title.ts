import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-01",
  title: "Cart count in the tab title",
  difficulty: 1,
  prompt: `<p>The page has a button <b>Add to cart</b> and shows <b>Items in cart: 0</b>. Keep the browser tab's title in sync with the count, in the format <b>Cart (0) | ShopVerse</b>, from the very first render.</p>`,
  hint: [
    "Use <code>useEffect</code> with <code>count</code> as a dependency.",
    '<code>document.title = "Cart (" + count + ") | ShopVerse";</code>',
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div className="p-6 space-y-3">
      <p>Items in cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
  },
  tests: `
test("sets the title on the first render", () => {
  document.title = "";
  render(<App />);
  expect(document.title).toBe("Cart (0) | ShopVerse");
});
test("updates the title when the count changes", async () => {
  document.title = "";
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(screen.getByText("Items in cart: 2")).toBeInTheDocument();
  expect(document.title).toBe("Cart (2) | ShopVerse");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = "Cart (" + count + ") | ShopVerse";
  }, [count]);

  return (
    <div className="p-6 space-y-3">
      <p>Items in cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";

export default function App() {
  const [count, setCount] = useState<number>(0);

  useEffect((): void => {
    document.title = \`Cart (\${count}) | ShopVerse\`;
  }, [count]);

  return (
    <div className="p-6 space-y-3">
      <p>Items in cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
      },
      note: "The tab title lives outside React, so keeping it in sync is exactly what effects are for. With <code>[count]</code>, it runs after the first render and after every change to the count.",
    },
    {
      label: "React 19: render a <title>",
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div className="p-6 space-y-3">
      <title>{"Cart (" + count + ") | ShopVerse"}</title>
      <p>Items in cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
      },
      note: "Preview of World 12: React 19 lets you render <code>&lt;title&gt;</code> anywhere and moves it into the document head for you, no effect needed. Pass it a single string.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Items in cart: {count}</p>
      <button onClick={() => { setCount(count + 1); document.title = "Cart (" + (count + 1) + ") | ShopVerse"; }}>Add to cart</button>
    </div>
  );
}
`,
      },
    },
  ],
};
