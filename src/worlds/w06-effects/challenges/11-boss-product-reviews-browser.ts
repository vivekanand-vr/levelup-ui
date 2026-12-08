import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-11",
  title: "BOSS: Product reviews browser",
  difficulty: 4,
  prompt: `<p>Build a reviews browser.</p>
<ul>
<li>Three buttons named <b>Nova X1 Smartphone</b>, <b>BassPro Headphones</b> and <b>AeroBook 14</b> (product ids 1, 7 and 4) pick a product. The selected one has <code>aria-pressed="true"</code>, the others <code>"false"</code>. Nova is selected at first.</li>
<li>Show the selected product's name in an <code>&lt;h2&gt;</code> (take it from <code>products</code>; no request needed).</li>
<li>Load its reviews with <code>fetchReviews(id)</code>. While loading show <b>Loading reviews...</b> and <b>never</b> the previous product's reviews. When loaded, show each review's <code>text</code> in an <code>&lt;li&gt;</code>.</li>
<li>If loading fails, show <code>role="alert"</code> with <b>Could not load reviews: </b> followed by the error message, and a <b>Try again</b> button.</li>
<li>Switching products quickly must never show reviews of a product that's no longer selected.</li>
</ul>`,
  hint: [
    "App holds <code>selectedId</code>. A <code>Reviews</code> component takes <code>productId</code> and does the fetching.",
    "In the effect: clear the old reviews, set loading, use an <code>ignore</code> flag, and list <code>[productId, attempt]</code> as dependencies.",
    "Alternatively render <code>&lt;Reviews key={selectedId} … /&gt;</code> so switching products starts with fresh state.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { products, fetchReviews } from "shopverse";

const IDS = [1, 7, 4];

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = products.find((p) => p.id === selectedId);

  return (
    <div className="p-6 space-y-4 max-w-lg">
      <div className="flex gap-2">
        {IDS.map((id) => (
          <button key={id} onClick={() => setSelectedId(id)} className="rounded border px-3 py-1 text-sm">
            {products.find((p) => p.id === id).name}
          </button>
        ))}
      </div>
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <p className="text-slate-500">Loading reviews...</p>
    </div>
  );
}
`,
  },
  tests: `
const pick = (name) => user.click(screen.getByRole("button", { name }));
test("Nova is selected and its reviews load", async () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Nova X1 Smartphone" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "BassPro Headphones" })).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Nova X1 Smartphone");
  expect(screen.getByText("Loading reviews...")).toBeInTheDocument();
  expect(await screen.findByText(/Best phone I have owned/)).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});
test("switching product loads its reviews", async () => {
  render(<App />);
  await screen.findByText(/Best phone I have owned/);
  await pick("BassPro Headphones");
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("BassPro Headphones");
  expect(screen.getByRole("button", { name: "BassPro Headphones" })).toHaveAttribute("aria-pressed", "true");
  expect(await screen.findByText(/Deep bass, comfy fit/)).toBeInTheDocument();
  expect(screen.queryByText(/Best phone I have owned/)).toBeNull();
});
test("old reviews disappear while the new ones load", async () => {
  render(<App />);
  await screen.findByText(/Best phone I have owned/);
  api.setDelay(150);
  await pick("BassPro Headphones");
  expect(screen.queryByText(/Best phone I have owned/)).toBeNull();
  expect(screen.getByText("Loading reviews...")).toBeInTheDocument();
  expect(await screen.findByText(/Deep bass, comfy fit/)).toBeInTheDocument();
});
test("quick switching never shows stale reviews", async () => {
  render(<App />);
  await screen.findByText(/Best phone I have owned/);
  api.setDelay(200);
  await pick("BassPro Headphones");
  api.setDelay(10);
  await pick("AeroBook 14");
  await sleep(400);
  expect(screen.getByText(/Fast and light/)).toBeInTheDocument();
  expect(screen.queryByText(/Deep bass, comfy fit/)).toBeNull();
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("AeroBook 14");
});
test("shows an error and retries", async () => {
  render(<App />);
  await screen.findByText(/Best phone I have owned/);
  api.failNext("Server down");
  await pick("BassPro Headphones");
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load reviews: Server down");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText(/Deep bass, comfy fit/)).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { products, fetchReviews } from "shopverse";

const IDS = [1, 7, 4];

function Reviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setReviews([]);
    setError(null);
    setLoading(true);
    fetchReviews(productId)
      .then((list) => { if (!ignore) setReviews(list); })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [productId, attempt]);

  if (loading) return <p className="text-slate-500">Loading reviews...</p>;
  if (error) {
    return (
      <div className="space-y-2">
        <p role="alert" className="text-red-600">Could not load reviews: {error}</p>
        <button onClick={() => setAttempt((a) => a + 1)} className="rounded bg-blue-600 px-3 py-1 text-white">Try again</button>
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-lg border p-3 text-sm">
          <span className="font-medium">{r.author}</span> ({r.rating}/5): {r.text}
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = products.find((p) => p.id === selectedId);

  return (
    <div className="p-6 space-y-4 max-w-lg">
      <div className="flex gap-2">
        {IDS.map((id) => (
          <button
            key={id}
            aria-pressed={id === selectedId}
            onClick={() => setSelectedId(id)}
            className={"rounded border px-3 py-1 text-sm " + (id === selectedId ? "border-blue-600 bg-blue-600 text-white" : "")}
          >
            {products.find((p) => p.id === id).name}
          </button>
        ))}
      </div>
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <Reviews productId={selectedId} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";
import { products, fetchReviews } from "shopverse";

type Product = { id: number; name: string };
type Review = { id: number; productId: number; author: string; rating: number; text: string };

const IDS = [1, 7, 4];

function Reviews({ productId }: { productId: number }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setReviews([]);
    setError(null);
    setLoading(true);
    fetchReviews(productId)
      .then((list: Review[]) => { if (!ignore) setReviews(list); })
      .catch((err: unknown) => { if (!ignore) setError(err instanceof Error ? err.message : String(err)); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [productId, attempt]);

  if (loading) return <p className="text-slate-500">Loading reviews...</p>;
  if (error) {
    return (
      <div className="space-y-2">
        <p role="alert" className="text-red-600">Could not load reviews: {error}</p>
        <button onClick={() => setAttempt((a) => a + 1)} className="rounded bg-blue-600 px-3 py-1 text-white">Try again</button>
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-lg border p-3 text-sm">
          <span className="font-medium">{r.author}</span> ({r.rating}/5): {r.text}
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState<number>(1);
  const product = products.find((p: Product) => p.id === selectedId) as Product;

  return (
    <div className="p-6 space-y-4 max-w-lg">
      <div className="flex gap-2">
        {IDS.map((id) => (
          <button
            key={id}
            aria-pressed={id === selectedId}
            onClick={() => setSelectedId(id)}
            className={"rounded border px-3 py-1 text-sm " + (id === selectedId ? "border-blue-600 bg-blue-600 text-white" : "")}
          >
            {(products.find((p: Product) => p.id === id) as Product).name}
          </button>
        ))}
      </div>
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <Reviews productId={selectedId} />
    </div>
  );
}
`,
      },
      note: "Everything from this world in one place: the effect depends on <code>[productId, attempt]</code>, clears stale data at the start of each run, handles errors, and its cleanup flag throws away answers that arrive after the user moved on. <code>aria-pressed</code> tells assistive tech which toggle button is active.",
    },
    {
      label: "reset with key and a status object",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { products, fetchReviews } from "shopverse";

const IDS = [1, 7, 4];

function Reviews({ productId }) {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setState({ status: "loading" });
    fetchReviews(productId).then(
      (list) => !ignore && setState({ status: "done", list }),
      (err) => !ignore && setState({ status: "error", message: err.message })
    );
    return () => { ignore = true; };
  }, [productId, attempt]);

  if (state.status === "loading") return <p>Loading reviews...</p>;
  if (state.status === "error") {
    return (
      <div>
        <p role="alert" className="text-red-600">Could not load reviews: {state.message}</p>
        <button onClick={() => setAttempt(attempt + 1)} className="rounded border px-3 py-1">Try again</button>
      </div>
    );
  }
  return <ul className="list-disc pl-5">{state.list.map((r) => <li key={r.id}>{r.text}</li>)}</ul>;
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  return (
    <div className="p-6 space-y-4">
      <div className="flex gap-2">
        {IDS.map((id) => (
          <button key={id} aria-pressed={id === selectedId} onClick={() => setSelectedId(id)} className="rounded border px-3 py-1 text-sm aria-pressed:bg-blue-600 aria-pressed:text-white">
            {products.find((p) => p.id === id).name}
          </button>
        ))}
      </div>
      <h2 className="text-xl font-semibold">{products.find((p) => p.id === selectedId).name}</h2>
      <Reviews key={selectedId} productId={selectedId} />
    </div>
  );
}
`,
      },
      note: "<code>key={selectedId}</code> gives each product a brand-new <code>Reviews</code> instance, so old state can't leak across products. Tailwind's <code>aria-pressed:</code> variant styles the selected button straight from the attribute.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { products, fetchReviews } from "shopverse";

const IDS = [1, 7, 4];

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setError(null);
    fetchReviews(selectedId).then(setReviews).catch((e) => setError(e.message));
  }, [selectedId, attempt]);
  return (
    <div>
      {IDS.map((id) => (
        <button key={id} aria-pressed={id === selectedId} onClick={() => setSelectedId(id)}>{products.find((p) => p.id === id).name}</button>
      ))}
      <h2>{products.find((p) => p.id === selectedId).name}</h2>
      {error ? (
        <div><p role="alert">Could not load reviews: {error}</p><button onClick={() => setAttempt(attempt + 1)}>Try again</button></div>
      ) : !reviews ? <p>Loading reviews...</p> : <ul>{reviews.map((r) => <li key={r.id}>{r.text}</li>)}</ul>}
    </div>
  );
}
`,
      },
    },
  ],
  explain:
    "The trap forgets two things: it keeps showing the previous product's reviews while the next ones load, and it has no <code>ignore</code> flag, so a slow response for a product you already left can overwrite the right one.",
};
