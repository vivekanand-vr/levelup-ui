import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-07",
  title: "Loading, error and Try again",
  difficulty: 3,
  prompt: `<p>Load the Audio products with <code>fetchProducts({ category: "Audio" })</code> (the result's <code>items</code> are the products) and handle every state:</p>
<ul>
<li>loading: <b>Loading products...</b></li>
<li>success: one <code>&lt;li&gt;</code> per product name</li>
<li>failure: an element with <code>role="alert"</code> saying <b>Could not load products: Network error</b> (the error's message after the colon) and a button <b>Try again</b> that loads again</li>
</ul>`,
  hint: [
    "Keep a <code>reloadKey</code> number in state and list it as a dependency; Try again increments it.",
    "At the start of the effect set loading to true and clear the error.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState(null);

  if (!items) return <p className="p-6 text-slate-500">Loading products...</p>;
  return (
    <ul className="p-6 list-disc pl-10">
      {items.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}
`,
  },
  tests: `
test("shows the loading text, then the four Audio products", async () => {
  render(<App />);
  expect(screen.getByText("Loading products...")).toBeInTheDocument();
  expect(await screen.findAllByRole("listitem")).toHaveLength(4);
  expect(screen.getByText("BassPro Headphones")).toBeInTheDocument();
});
test("asks the server for the Audio category", async () => {
  render(<App />);
  await screen.findAllByRole("listitem");
  expect(api.calls("fetchProducts")[0].args.category).toBe("Audio");
});
test("shows an error when the request fails", async () => {
  api.failNext("Network error");
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load products: Network error");
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});
test("Try again loads the products", async () => {
  api.failNext("Network error");
  render(<App />);
  await screen.findByRole("alert");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findAllByRole("listitem")).toHaveLength(4);
  expect(screen.queryByRole("alert")).toBeNull();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProducts({ category: "Audio" })
      .then((res) => { if (!ignore) setItems(res.items); })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [reloadKey]);

  if (loading) return <p className="p-6 text-slate-500">Loading products...</p>;
  if (error) {
    return (
      <div className="p-6 space-y-3">
        <p role="alert" className="text-red-600">Could not load products: {error}</p>
        <button onClick={() => setReloadKey((k) => k + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
          Try again
        </button>
      </div>
    );
  }
  return (
    <ul className="p-6 list-disc pl-10">
      {items.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";

type Product = { id: number; name: string };

export default function App() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProducts({ category: "Audio" })
      .then((res: { items: Product[] }) => { if (!ignore) setItems(res.items); })
      .catch((err: unknown) => { if (!ignore) setError(err instanceof Error ? err.message : String(err)); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [reloadKey]);

  if (loading) return <p className="p-6 text-slate-500">Loading products...</p>;
  if (error) {
    return (
      <div className="p-6 space-y-3">
        <p role="alert" className="text-red-600">Could not load products: {error}</p>
        <button onClick={() => setReloadKey((k) => k + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
          Try again
        </button>
      </div>
    );
  }
  return (
    <ul className="p-6 list-disc pl-10">
      {items.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}
`,
      },
      note: "<code>reloadKey</code> holds no meaningful data: it exists only to change, so that the effect runs again. <code>.finally</code> turns loading off on both success and failure.",
    },
    {
      label: "one status object",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    let ignore = false;
    setState({ status: "loading" });
    fetchProducts({ category: "Audio" }).then(
      (res) => !ignore && setState({ status: "success", items: res.items }),
      (err) => !ignore && setState({ status: "error", message: err.message })
    );
    return () => { ignore = true; };
  }, [attempt]);

  if (state.status === "loading") return <p className="p-6">Loading products...</p>;
  if (state.status === "error") {
    return (
      <div className="p-6 space-y-2">
        <p role="alert" className="text-red-600">Could not load products: {state.message}</p>
        <button onClick={() => setAttempt(attempt + 1)} className="rounded border px-3 py-1">Try again</button>
      </div>
    );
  }
  return <ul className="p-6 list-disc pl-10">{state.items.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;
}
`,
      },
      note: "A single <code>status</code> field (<i>loading / success / error</i>) can't end up in a contradictory state such as loading with an error. TypeScript users model this as a discriminated union.",
    },
  ],
};
