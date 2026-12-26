import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-07",
  title: "An optimistic wishlist",
  difficulty: 3,
  prompt: `<p>Make the <b>Wishlist (N)</b> button feel instant:</p>
<ul>
<li>It starts at <b>Wishlist (0)</b>.</li>
<li>On click, the count goes up <b>immediately</b> (use <code>useOptimistic</code>), while the save request <code>placeOrder([{ id: 1, qty: 1 }])</code> runs.</li>
<li>When the request succeeds, the real count goes up by one.</li>
<li>If it fails, the count goes back and <code>&lt;p role="alert"&gt;Could not save&lt;/p&gt;</code> appears.</li>
</ul>`,
  hint: [
    "<code>const [optimisticCount, addOptimistic] = useOptimistic(count, (current, n) =&gt; current + n);</code>",
    "Inside <code>startTransition(async () =&gt; { addOptimistic(1); … await placeOrder(…) … })</code>.",
    "Wrap the state updates after the <code>await</code> in <code>startTransition(() =&gt; …)</code> too.",
  ],
  files: {
    "App.jsx": `import { useOptimistic, useState, useTransition } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState(null);

  async function add() {
    try {
      await placeOrder([{ id: 1, qty: 1 }]);
      setCount((c) => c + 1);
    } catch {
      setError("Could not save");
    }
  }

  return (
    <div className="space-y-2 p-6">
      <button onClick={add} className="rounded-full border px-4 py-2">Wishlist ({count})</button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
`,
  },
  tests: `
test("starts at Wishlist (0)", () => {
  render(<App />);
  expect(screen.getByRole("button")).toHaveTextContent("Wishlist (0)");
});
test("updates immediately, before the server answers", async () => {
  api.setDelay(300);
  render(<App />);
  await user.click(screen.getByRole("button", { name: /Wishlist/ }));
  expect(screen.getByRole("button", { name: /Wishlist/ })).toHaveTextContent("Wishlist (1)");
  expect(api.calls("placeOrder")).toHaveLength(1);
});
test("keeps the new count once saved", async () => {
  api.setDelay(100);
  render(<App />);
  await user.click(screen.getByRole("button", { name: /Wishlist/ }));
  await sleep(300);
  expect(screen.getByRole("button", { name: /Wishlist/ })).toHaveTextContent("Wishlist (1)");
  expect(screen.queryByRole("alert")).toBeNull();
});
test("rolls back and shows an error when saving fails", async () => {
  api.setDelay(200);
  api.failNext("Network error");
  render(<App />);
  await user.click(screen.getByRole("button", { name: /Wishlist/ }));
  expect(screen.getByRole("button", { name: /Wishlist/ })).toHaveTextContent("Wishlist (1)");
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not save");
  await waitFor(() => expect(screen.getByRole("button", { name: /Wishlist/ })).toHaveTextContent("Wishlist (0)"));
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useOptimistic, useState, useTransition } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState(null);
  const [optimisticCount, addOptimistic] = useOptimistic(count, (current, n) => current + n);
  const [, startTransition] = useTransition();

  function add() {
    startTransition(async () => {
      addOptimistic(1);
      setError(null);
      try {
        await placeOrder([{ id: 1, qty: 1 }]);
        startTransition(() => setCount((c) => c + 1));
      } catch {
        startTransition(() => setError("Could not save"));
      }
    });
  }

  return (
    <div className="space-y-2 p-6">
      <button onClick={add} className="rounded-full border px-4 py-2 hover:bg-slate-50">Wishlist ({optimisticCount})</button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useOptimistic, useState, useTransition } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [optimisticCount, addOptimistic] = useOptimistic(count, (current: number, n: number) => current + n);
  const [, startTransition] = useTransition();

  function add() {
    startTransition(async () => {
      addOptimistic(1);
      setError(null);
      try {
        await placeOrder([{ id: 1, qty: 1 }]);
        startTransition(() => setCount((c) => c + 1));
      } catch {
        startTransition(() => setError("Could not save"));
      }
    });
  }

  return (
    <div className="space-y-2 p-6">
      <button onClick={add} className="rounded-full border px-4 py-2 hover:bg-slate-50">Wishlist ({optimisticCount})</button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
`,
      },
      note: "There's no rollback code: when the transition ends, <code>optimisticCount</code> falls back to the real <code>count</code>, which only changed if the save worked.",
    },
    {
      label: "as a form action",
      files: {
        "App.jsx": `import { useOptimistic, useState } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState(null);
  const [optimisticCount, addOptimistic] = useOptimistic(count, (current, n) => current + n);

  async function addAction() {
    addOptimistic(1);
    setError(null);
    try {
      await placeOrder([{ id: 1, qty: 1 }]);
      setCount((c) => c + 1);
    } catch {
      setError("Could not save");
    }
  }

  return (
    <form action={addAction} className="p-6">
      <button className="rounded-full border px-4 py-2">Wishlist ({optimisticCount})</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
`,
      },
      note: "A form action already runs inside a transition, so no <code>useTransition</code> is needed. Good when the button is a real submit button anyway.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { placeOrder } from "shopverse";
export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState(null);
  async function add() {
    setError(null);
    try { await placeOrder([{ id: 1, qty: 1 }]); setCount((c) => c + 1); }
    catch { setError("Could not save"); }
  }
  return <div><button onClick={add}>Wishlist ({count})</button>{error && <p role="alert">{error}</p>}</div>;
}
`,
      },
    },
  ],
};
