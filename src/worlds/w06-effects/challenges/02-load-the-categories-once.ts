import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-02",
  title: "Load the categories once",
  difficulty: 2,
  prompt: `<p>When the page appears, load the categories with <code>fetchCategories()</code> from <code>"shopverse"</code>.</p>
<ul>
<li>While loading, show <b>Loading categories...</b></li>
<li>Then show a list with one <code>&lt;li&gt;</code> per category.</li>
<li>Fetch <b>exactly once</b>, not after every render.</li>
</ul>`,
  hint: [
    "State starts as <code>null</code>; render the loading text while it's null.",
    "<code>useEffect(() =&gt; { fetchCategories().then(setCategories); }, [])</code>: the empty array means once.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState(null);

  if (!categories) return <p className="p-6 text-slate-500">Loading categories...</p>;
  return (
    <ul className="p-6 list-disc pl-10">
      {categories.map((c) => <li key={c}>{c}</li>)}
    </ul>
  );
}
`,
  },
  tests: `
test("shows the loading text first", () => {
  render(<App />);
  expect(screen.getByText("Loading categories...")).toBeInTheDocument();
});
test("shows all 8 categories", async () => {
  render(<App />);
  expect(await screen.findAllByRole("listitem")).toHaveLength(8);
  expect(screen.getByText("Audio")).toBeInTheDocument();
  expect(screen.queryByText("Loading categories...")).toBeNull();
});
test("fetches exactly once", async () => {
  render(<App />);
  await screen.findAllByRole("listitem");
  await sleep(150);
  expect(api.calls("fetchCategories")).toHaveLength(1);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  if (!categories) return <p className="p-6 text-slate-500">Loading categories...</p>;
  return (
    <ul className="p-6 list-disc pl-10">
      {categories.map((c) => <li key={c}>{c}</li>)}
    </ul>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState<string[] | null>(null);

  useEffect(() => {
    fetchCategories().then((list: string[]) => setCategories(list));
  }, []);

  if (!categories) return <p className="p-6 text-slate-500">Loading categories...</p>;
  return (
    <ul className="p-6 list-disc pl-10">
      {categories.map((c) => <li key={c}>{c}</li>)}
    </ul>
  );
}
`,
      },
      note: '<code>.then(setCategories)</code> passes the setter directly as the callback. The type <code>string[] | null</code> covers both "not loaded yet" and "loaded".',
    },
    {
      label: "async function inside the effect",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      const list = await fetchCategories();
      if (!ignore) setCategories(list);
    }
    load();
    return () => { ignore = true; };
  }, []);

  if (!categories) return <p className="p-6 text-slate-500">Loading categories...</p>;
  return <ul className="p-6 list-disc pl-10">{categories.map((c) => <li key={c}>{c}</li>)}</ul>;
}
`,
      },
      note: "The effect itself can't be <code>async</code>, but it can define and call an async function. The <code>ignore</code> flag avoids setting state after the component is gone.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState(null);
  useEffect(() => {
    fetchCategories().then(setCategories);
  });
  if (!categories) return <p>Loading categories...</p>;
  return <ul>{categories.map((c) => <li key={c}>{c}</li>)}</ul>;
}
`,
      },
    },
  ],
  explain:
    "The trap has no dependency array: each fetch stores a new array, which re-renders, which runs the effect again, which fetches again. It never stops.",
};
