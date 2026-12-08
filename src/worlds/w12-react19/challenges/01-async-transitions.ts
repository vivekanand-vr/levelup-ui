import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-01",
  title: "Async transitions",
  difficulty: 2,
  prompt: `<p>Make the category buttons <b>Phones</b>, <b>Audio</b> and <b>Books</b> load products with <code>fetchProducts({ category })</code> from <code>shopverse</code>.</p>
<ul>
<li>Run the loading inside <code>startTransition</code> from <code>useTransition</code> (an async function is fine).</li>
<li>While it's pending, show <code>&lt;p role="status"&gt;Updating...&lt;/p&gt;</code>.</li>
<li>Show the loaded products' names as <code>&lt;li&gt;</code> items inside <code>&lt;ul aria-label="Products"&gt;</code>.</li>
</ul>`,
  hint: [
    "<code>const [isPending, startTransition] = useTransition();</code>",
    "<code>startTransition(async () =&gt; { const r = await fetchProducts({ category }); startTransition(() =&gt; setItems(r.items)); });</code>",
  ],
  files: {
    "App.jsx": `import { useState, useTransition } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState([]);

  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        {["Phones", "Audio", "Books"].map((c) => (
          <button key={c} className="rounded-lg border px-3 py-1.5">{c}</button>
        ))}
      </div>
      <ul aria-label="Products">
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
  },
  tests: `
test("shows Updating... while loading, then the products", async () => {
  api.setDelay(200);
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Audio" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Updating...");
  expect(await screen.findByText("BassPro Headphones")).toBeInTheDocument();
  expect(within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem")).toHaveLength(4);
  expect(screen.queryByRole("status")).toBeNull();
});
test("asks the API for the clicked category", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Books" }));
  await screen.findByText("SQL for Beginners");
  expect(api.calls("fetchProducts")[0].args).toEqual({ category: "Books" });
});
test("switching category replaces the list", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Audio" }));
  await screen.findByText("BassPro Headphones");
  await user.click(screen.getByRole("button", { name: "Phones" }));
  expect(await screen.findByText("Pixelite 8")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText("BassPro Headphones")).toBeNull());
  expect(within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem")).toHaveLength(3);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState, useTransition } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState([]);
  const [isPending, startTransition] = useTransition();

  function load(category) {
    startTransition(async () => {
      const result = await fetchProducts({ category });
      startTransition(() => setItems(result.items));
    });
  }

  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        {["Phones", "Audio", "Books"].map((c) => (
          <button key={c} onClick={() => load(c)} className="rounded-lg border px-3 py-1.5 hover:bg-slate-50">{c}</button>
        ))}
      </div>
      {isPending && <p role="status" className="text-sm text-blue-600">Updating...</p>}
      <ul aria-label="Products" className={isPending ? "opacity-50" : ""}>
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState, useTransition } from "react";
import { fetchProducts } from "shopverse";

type Product = { id: number; name: string };

export default function App() {
  const [items, setItems] = useState<Product[]>([]);
  const [isPending, startTransition] = useTransition();

  function load(category: string) {
    startTransition(async () => {
      const result = await fetchProducts({ category });
      startTransition(() => setItems(result.items));
    });
  }

  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        {["Phones", "Audio", "Books"].map((c) => (
          <button key={c} onClick={() => load(c)} className="rounded-lg border px-3 py-1.5 hover:bg-slate-50">{c}</button>
        ))}
      </div>
      {isPending && <p role="status" className="text-sm text-blue-600">Updating...</p>}
      <ul aria-label="Products" className={isPending ? "opacity-50" : ""}>
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
      },
      note: "The old list stays visible (dimmed) while the new one loads, instead of flashing empty. <code>isPending</code> covers the whole async function.",
    },
    {
      label: "the pre-19 way: a loading flag",
      files: {
        "App.jsx": `import { useState } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  async function load(category) {
    setLoading(true);
    try {
      const result = await fetchProducts({ category });
      setItems(result.items);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 p-6">
      {["Phones", "Audio", "Books"].map((c) => (
        <button key={c} onClick={() => load(c)}>{c}</button>
      ))}
      {loading && <p role="status">Updating...</p>}
      <ul aria-label="Products">
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
      },
      note: "This works too, but you manage the flag yourself (and must remember <code>finally</code>). The transition version also lets React interrupt the work if a more urgent update arrives.",
    },
  ],
};
