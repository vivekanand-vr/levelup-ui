import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-08",
  title: "Refetch when the category changes",
  difficulty: 2,
  prompt: `<p>Show a <code>&lt;select&gt;</code> labelled <b>Category</b> with the option <b>All</b> followed by every name in <code>categories</code> (from <code>"shopverse"</code>). Whenever the choice changes, ask the server with <code>fetchProducts({ category })</code> (pass no category for All) and show the result's <code>total</code> as <b>24 products</b>.</p>
<p>Filter on the server, not by filtering a list in the browser.</p>`,
  hint: ["Put <code>category</code> in the dependency array.", '<code>fetchProducts(category === "All" ? {} : { category })</code>'],
  files: {
    "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState("All");
  const [total, setTotal] = useState(null);

  useEffect(() => {
    fetchProducts({}).then((res) => setTotal(res.total));
  }, []);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="ml-2 rounded border px-2 py-1">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <p>{total === null ? "Loading..." : total + " products"}</p>
    </div>
  );
}
`,
  },
  tests: `
test("shows 24 products for All", async () => {
  render(<App />);
  expect(await screen.findByText("24 products")).toBeInTheDocument();
});
test("shows 4 products for Audio", async () => {
  render(<App />);
  await screen.findByText("24 products");
  await user.selectOptions(screen.getByLabelText("Category"), "Audio");
  expect(await screen.findByText("4 products")).toBeInTheDocument();
});
test("asks the server for the chosen category", async () => {
  render(<App />);
  await screen.findByText("24 products");
  await user.selectOptions(screen.getByLabelText("Category"), "Phones");
  await screen.findByText("3 products");
  const calls = api.calls("fetchProducts");
  expect(calls[calls.length - 1].args.category).toBe("Phones");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState("All");
  const [total, setTotal] = useState(null);

  useEffect(() => {
    let ignore = false;
    setTotal(null);
    fetchProducts(category === "All" ? {} : { category }).then((res) => {
      if (!ignore) setTotal(res.total);
    });
    return () => { ignore = true; };
  }, [category]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="ml-2 rounded border px-2 py-1">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <p>{total === null ? "Loading..." : total + " products"}</p>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState<string>("All");
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    let ignore = false;
    setTotal(null);
    fetchProducts(category === "All" ? {} : { category }).then((res: { total: number }) => {
      if (!ignore) setTotal(res.total);
    });
    return () => { ignore = true; };
  }, [category]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="ml-2 rounded border px-2 py-1">
          <option>All</option>
          {categories.map((c: string) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <p>{total === null ? "Loading..." : total + " products"}</p>
    </div>
  );
}
`,
      },
      note: 'The fix is one word: <code>[category]</code> instead of <code>[]</code>. The <code>ignore</code> flag stops a slow "All" response from overwriting a quicker "Audio" one if the user switches fast.',
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState("All");
  const [all, setAll] = useState(null);
  useEffect(() => { fetchProducts({}).then((res) => setAll(res.items)); }, []);
  const total = all && (category === "All" ? all.length : all.filter((p) => p.category === category).length);
  return (
    <div>
      <label>Category
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <p>{total === null ? "Loading..." : total + " products"}</p>
    </div>
  );
}
`,
      },
    },
  ],
};
