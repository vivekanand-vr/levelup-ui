import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-09",
  title: "Fix the search race condition",
  difficulty: 3,
  prompt: `<p>This live search (input labelled <b>Search</b>, results as list items) has a bug: every keystroke starts a <code>searchProducts(query)</code> request, and when an older request finishes <b>after</b> a newer one, its stale results replace the right ones.</p>
<p>Fix it so the list always shows the results for the <b>current</b> text. An empty query shows no results and makes no request.</p>`,
  hint: [
    "In the effect, declare <code>let ignore = false;</code> and only set state <code>if (!ignore)</code>.",
    "Return a cleanup that sets <code>ignore = true</code>. React runs it before the next search starts.",
  ],
  files: {
    "App.jsx": `import { useEffect, useState } from "react";
import { searchProducts } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    searchProducts(query).then((items) => setResults(items));
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <ul className="list-disc pl-5">
        {results.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
  },
  tests: `
test("shows results for the typed text", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search"), "buds");
  expect(await screen.findByText("AirBuds Wireless")).toBeInTheDocument();
});
test("an empty query shows nothing and makes no request", async () => {
  render(<App />);
  await sleep(60);
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  expect(api.calls("searchProducts")).toHaveLength(0);
});
test("a slow, outdated response does not overwrite the latest results", async () => {
  render(<App />);
  const input = screen.getByLabelText("Search");
  api.setDelay(200);
  await user.type(input, "n");
  api.setDelay(10);
  await user.type(input, "ova");
  await sleep(400);
  const names = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(names).toEqual(["Nova X1 Smartphone", "Nova X1 Pro"]);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { searchProducts } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    let ignore = false;
    searchProducts(query).then((items) => {
      if (!ignore) setResults(items);
    });
    return () => {
      ignore = true;
    };
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <ul className="list-disc pl-5">
        {results.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";
import { searchProducts } from "shopverse";

type Product = { id: number; name: string };

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    let ignore = false;
    searchProducts(query).then((items: Product[]) => {
      if (!ignore) setResults(items);
    });
    return () => {
      ignore = true;
    };
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <ul className="list-disc pl-5">
        {results.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
      },
      note: "Each effect run gets its own <code>ignore</code>. Typing a new letter runs the previous run's cleanup, so its late response is thrown away, no matter when it arrives.",
    },
    {
      label: "compare with the latest query",
      files: {
        "App.jsx": `import { useEffect, useRef, useState } from "react";
import { searchProducts } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const latest = useRef("");

  useEffect(() => {
    latest.current = query;
    if (!query) {
      setResults([]);
      return;
    }
    searchProducts(query).then((items) => {
      if (latest.current === query) setResults(items);
    });
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <ul className="list-disc pl-5">{results.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </div>
  );
}
`,
      },
      note: "Preview of World 7: a ref remembers the newest query across renders, and a response is only used if it belongs to that query. The cleanup version is shorter and also covers unmounting.",
    },
  ],
  explain:
    'In the test, the request for "n" takes 200 ms while the requests for "no", "nov" and "nova" take 10 ms. Without a guard, the slow "n" results arrive last and replace the correct two Nova products with every product containing an n.',
};
