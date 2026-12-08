import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 6
export const challenge: Challenge = {
  id: "w9-06",
  title: "useProduct: loading, errors and races",
  difficulty: 3,
  prompt: `<p>Write <code>useProduct(id)</code> in <code>hooks.js</code>. It loads a product with <code>fetchProduct(id)</code> from <code>"shopverse"</code> and returns <code>{ product, loading, error }</code>:</p>
<ul>
<li><code>loading</code> is <code>true</code> while a request is in flight, including after <code>id</code> changes.</li>
<li>If the request fails, <code>error</code> is the error's <code>message</code>.</li>
<li>If <code>id</code> changes before an older request finishes, the older response must be <b>ignored</b>, even if it arrives last.</li>
</ul>
<p>The app (already written) shows <b>Loading...</b>, the product name in an <code>&lt;h2&gt;</code>, or <b>Error: &lt;message&gt;</b>, with buttons <b>Phone</b> (id 1), <b>Laptop</b> (id 4) and <b>Headphones</b> (id 7).</p>`,
  hint: [
    "In an effect on <code>[id]</code>: set loading, call <code>fetchProduct(id)</code>, then store the product or the error.",
    "Declare <code>let ignore = false</code> inside the effect, check it before every <code>set…</code>, and return <code>() =&gt; { ignore = true; }</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { useProduct } from "./hooks";

const CHOICES = [["Phone", 1], ["Laptop", 4], ["Headphones", 7]];

export default function App() {
  const [id, setId] = useState(1);
  const { product, loading, error } = useProduct(id);
  return (
    <div className="space-y-4 p-6">
      <div className="flex gap-2">
        {CHOICES.map(([label, n]) => (
          <button key={n} onClick={() => setId(n)}
            className={"rounded-md px-3 py-1 text-sm " + (n === id ? "bg-blue-600 text-white" : "bg-slate-100")}>
            {label}
          </button>
        ))}
      </div>
      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : error ? (
        <p className="text-red-600">Error: {error}</p>
      ) : product ? (
        <h2 className="text-xl font-semibold">{product.name}</h2>
      ) : null}
    </div>
  );
}
`,
    "hooks.js": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

// Return { product, loading, error } for the product with this id.
export function useProduct(id) {
  const [product, setProduct] = useState(null);
  return { product, loading: true, error: null };
}
`,
  },
  tests: `
import { useProduct } from "./hooks";

function Probe({ id }) {
  const { product, loading, error } = useProduct(id);
  return <p data-testid="p">{loading ? "loading" : error ? "error: " + error : product ? product.name : "none"}</p>;
}

test("shows Loading... and then the product", async () => {
  api.setDelay(80);
  render(<App />);
  expect(screen.getByText("Loading...")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "Nova X1 Smartphone" })).toBeInTheDocument();
});
test("loads another product when you switch", async () => {
  api.setDelay(80);
  render(<App />);
  await screen.findByRole("heading", { name: "Nova X1 Smartphone" });
  await user.click(screen.getByRole("button", { name: "Laptop" }));
  expect(await screen.findByText("Loading...")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "AeroBook 14" })).toBeInTheDocument();
});
test("shows the error message when the request fails", async () => {
  api.failNext("Server down");
  render(<App />);
  expect(await screen.findByText("Error: Server down")).toBeInTheDocument();
});
test("ignores an out-of-date response that arrives last", async () => {
  api.setDelay(250);
  const { rerender } = render(<Probe id={1} />);
  await sleep(20);
  api.setDelay(20);
  rerender(<Probe id={2} />);
  await waitFor(() => expect(screen.getByTestId("p")).toHaveTextContent("Nova X1 Pro"));
  await sleep(400);
  expect(screen.getByTestId("p")).toHaveTextContent("Nova X1 Pro");
});`,
  solutions: [
    {
      label: "ignore flag",
      files: {
        "hooks.js": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

export function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProduct(id)
      .then((p) => { if (!ignore) setProduct(p); })
      .catch((e) => { if (!ignore) setError(e.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [id]);

  return { product, loading, error };
}
`,
      },
      ts: {
        "hooks.ts": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

type Product = { id: number; name: string; price: number; category: string };

export function useProduct(id: number) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProduct(id)
      .then((p: Product) => { if (!ignore) setProduct(p); })
      .catch((e: Error) => { if (!ignore) setError(e.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [id]);

  return { product, loading, error };
}
`,
      },
      note: "Each effect run has its own <code>ignore</code> variable. The cleanup of the old run sets it to <code>true</code> before the new run starts, so the slow response for the old id can't overwrite the new one.",
    },
    {
      label: "async function + one state object",
      files: {
        "hooks.js": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

export function useProduct(id) {
  const [state, setState] = useState({ product: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const product = await fetchProduct(id);
        if (!cancelled) setState({ product, loading: false, error: null });
      } catch (e) {
        if (!cancelled) setState({ product: null, loading: false, error: e.message });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  return state;
}
`,
      },
      note: "Effects can't be <code>async</code> themselves (they must return a cleanup, not a promise), so define an async function inside and call it. Keeping the three values in one object makes impossible combinations harder.",
    },
  ],
  traps: [
    {
      files: {
        "hooks.js": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

export function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchProduct(id)
      .then((p) => setProduct(p))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);
  return { product, loading, error };
}
`,
      },
    },
  ],
};
