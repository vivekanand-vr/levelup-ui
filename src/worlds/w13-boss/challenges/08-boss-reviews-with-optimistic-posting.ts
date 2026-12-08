import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 8
export const challenge: Challenge = {
  id: "w13-08",
  title: "BOSS: Reviews with optimistic posting",
  difficulty: 4,
  prompt: `<p>Show the reviews for product 1 and let shoppers add one. New reviews should appear <b>instantly</b>, before the server confirms them, and disappear again if the request fails.</p>
<p><code>reviewsApi.js</code> is finished: <code>postReview(review)</code> waits like a real request and resolves with the saved review (with a new <code>id</code>), or rejects when the server is down.</p>
<ul>
<li>While loading, show <b>Loading reviews...</b>; then a <code>&lt;ul aria-label="Reviews"&gt;</code> with one <code>&lt;li&gt;</code> per review containing the author, the text and the rating as <b>(5/5)</b>. Load them with <code>fetchReviews(1)</code>.</li>
<li>A form with a <code>&lt;textarea&gt;</code> labelled <b>Your review</b>, a <code>&lt;select&gt;</code> labelled <b>Rating</b> (options 5 down to 1, default 5) and a <b>Post review</b> button. Empty or blank text is ignored.</li>
<li>On submit: immediately add the review (author <b>You</b>) to the list with the text <b>(sending...)</b> in its item, and clear the textarea.</li>
<li>When <code>postReview</code> succeeds, the item stays and <b>(sending...)</b> disappears.</li>
<li>When it fails, remove the item, show <b>Could not post your review.</b> in a <code>role="alert"</code> element, and put the text back in the textarea so nothing is lost.</li>
</ul>`,
  hint: [
    'Give the optimistic review a temporary id (<code>"temp-" + Date.now()</code>) and <code>pending: true</code>, and add it with a functional update.',
    "On success, replace the item with that temp id by the saved review. On failure, filter it out, set the error and call <code>setText(body)</code>.",
    "Alternative: React 19's <code>useOptimistic</code> shows the pending item while a transition runs, and drops it automatically when the transition ends.",
  ],
  files: {
    "App.jsx": `import { useEffect, useState } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";

export default function App() {
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    fetchReviews(1).then(setReviews);
  }, []);

  // TODO: the list, the form, optimistic add, rollback on failure
  return (
    <main className="mx-auto max-w-lg p-6">
      <h1 className="text-xl font-bold">Reviews</h1>
    </main>
  );
}
`,
    "reviewsApi.js": `import { fetchCategories } from "shopverse";

// A pretend endpoint: it waits like a real request and fails when the server is down.
export async function postReview(review) {
  await fetchCategories();
  return { ...review, id: Math.floor(Math.random() * 1000000000) };
}
`,
  },
  tests: `
const list = () => screen.getByRole("list", { name: "Reviews" });
const entries = () => within(list()).getAllByRole("listitem");
async function ready() {
  render(<App />);
  await waitFor(() => expect(entries()).toHaveLength(2));
}
test("loads the reviews for product 1", async () => {
  render(<App />);
  expect(screen.getByText("Loading reviews...")).toBeInTheDocument();
  await waitFor(() => expect(entries()).toHaveLength(2));
  expect(list()).toHaveTextContent("Best phone I have owned.");
  expect(entries()[0]).toHaveTextContent("Aarav");
  expect(entries()[0]).toHaveTextContent("(5/5)");
});
test("a new review appears immediately, marked as sending", async () => {
  await ready();
  api.setDelay(400);
  await user.type(screen.getByLabelText("Your review"), "Love the camera");
  await user.selectOptions(screen.getByLabelText("Rating"), "4");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  const item = within(list()).getByText(/Love the camera/).closest("li");
  expect(item).toHaveTextContent("(sending...)");
  expect(item).toHaveTextContent("You");
  expect(item).toHaveTextContent("(4/5)");
  expect(screen.getByLabelText("Your review")).toHaveValue("");
  await waitFor(() => expect(within(list()).getByText(/Love the camera/).closest("li")).not.toHaveTextContent("sending"), { timeout: 2500 });
  expect(entries()).toHaveLength(3);
});
test("a failed post is rolled back and the text restored", async () => {
  await ready();
  api.failNext("Server down");
  await user.type(screen.getByLabelText("Your review"), "Not saved");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not post your review.");
  await waitFor(() => expect(entries()).toHaveLength(2));
  expect(within(list()).queryByText(/Not saved/)).toBeNull();
  expect(screen.getByLabelText("Your review")).toHaveValue("Not saved");
});
test("blank reviews are ignored", async () => {
  await ready();
  await user.type(screen.getByLabelText("Your review"), "   ");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  expect(entries()).toHaveLength(2);
  expect(api.calls("fetchCategories")).toHaveLength(0);
});`,
  solutions: [
    {
      label: "manual optimistic update with rollback",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";

const PRODUCT_ID = 1;

export default function App() {
  const [reviews, setReviews] = useState(null);
  const [text, setText] = useState("");
  const [rating, setRating] = useState("5");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    fetchReviews(PRODUCT_ID).then((list) => {
      if (!ignore) setReviews(list);
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    const review = { productId: PRODUCT_ID, author: "You", rating: Number(rating), text: body };
    const tempId = "temp-" + Date.now();

    // 1. show it right away
    setReviews((list) => [...list, { ...review, id: tempId, pending: true }]);
    setText("");
    setError("");
    try {
      // 2. swap in the saved version
      const saved = await postReview(review);
      setReviews((list) => list.map((r) => (r.id === tempId ? saved : r)));
    } catch {
      // 3. roll back and give the text back
      setReviews((list) => list.filter((r) => r.id !== tempId));
      setError("Could not post your review.");
      setText(body);
    }
  }

  return (
    <main className="mx-auto max-w-lg space-y-5 p-6">
      <h1 className="text-xl font-bold">Reviews</h1>
      {reviews === null ? (
        <p className="text-slate-500">Loading reviews...</p>
      ) : (
        <ul aria-label="Reviews" className="space-y-2">
          {reviews.map((r) => (
            <li key={r.id} className={"rounded-lg border p-3 " + (r.pending ? "opacity-60" : "")}>
              <b>{r.author}</b>: {r.text} <span className="text-sm text-slate-500">({r.rating}/5)</span>
              {r.pending && <span className="ml-2 text-xs text-slate-400">(sending...)</span>}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border p-4">
        <div>
          <label htmlFor="review" className="text-sm font-medium">Your review</label>
          <textarea id="review" value={text} onChange={(e) => setText(e.target.value)} rows={3} className="mt-1 block w-full rounded-lg border px-3 py-2" />
        </div>
        <div className="flex items-end justify-between">
          <div>
            <label htmlFor="rating" className="text-sm font-medium">Rating</label>
            <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)} className="mt-1 block rounded-lg border px-2 py-1">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={String(n)}>{n}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white">Post review</button>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      </form>
    </main>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState, type FormEvent } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";

const PRODUCT_ID = 1;

type Review = { id: number | string; productId: number; author: string; rating: number; text: string; pending?: boolean };

export default function App() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [text, setText] = useState<string>("");
  const [rating, setRating] = useState<string>("5");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let ignore = false;
    fetchReviews(PRODUCT_ID).then((list: Review[]) => {
      if (!ignore) setReviews(list);
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    const review = { productId: PRODUCT_ID, author: "You", rating: Number(rating), text: body };
    const tempId = "temp-" + Date.now();
    setReviews((list) => [...(list ?? []), { ...review, id: tempId, pending: true }]);
    setText("");
    setError("");
    try {
      const saved: Review = await postReview(review);
      setReviews((list) => (list ?? []).map((r) => (r.id === tempId ? saved : r)));
    } catch {
      setReviews((list) => (list ?? []).filter((r) => r.id !== tempId));
      setError("Could not post your review.");
      setText(body);
    }
  }

  return (
    <main className="mx-auto max-w-lg space-y-5 p-6">
      <h1 className="text-xl font-bold">Reviews</h1>
      {reviews === null ? (
        <p>Loading reviews...</p>
      ) : (
        <ul aria-label="Reviews" className="space-y-2">
          {reviews.map((r) => (
            <li key={r.id} className={"rounded-lg border p-3 " + (r.pending ? "opacity-60" : "")}>
              <b>{r.author}</b>: {r.text} ({r.rating}/5)
              {r.pending && <span className="ml-2 text-xs"> (sending...)</span>}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <label htmlFor="review" className="block text-sm font-medium">Your review</label>
        <textarea id="review" value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-lg border px-3 py-2" />
        <label htmlFor="rating" className="block text-sm font-medium">Rating</label>
        <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={String(n)}>{n}</option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-white">Post review</button>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      </form>
    </main>
  );
}
`,
      },
      note: "Three steps: show, confirm, or roll back. Every update is functional (<code>setReviews(list =&gt; …)</code>) because other changes can happen while the request is in flight.",
    },
    {
      label: "React 19 useOptimistic",
      files: {
        "App.jsx": `import { startTransition, useEffect, useOptimistic, useState } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";

export default function App() {
  const [reviews, setReviews] = useState(null);
  const [optimistic, addOptimistic] = useOptimistic(reviews || [], (list, draft) => [...list, draft]);
  const [text, setText] = useState("");
  const [rating, setRating] = useState("5");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReviews(1).then(setReviews);
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    const review = { productId: 1, author: "You", rating: Number(rating), text: body };
    setText("");
    setError("");
    startTransition(async () => {
      // shown only while this transition is running
      addOptimistic({ ...review, id: "temp", pending: true });
      try {
        const saved = await postReview(review);
        startTransition(() => setReviews((list) => [...list, saved]));
      } catch {
        startTransition(() => {
          setError("Could not post your review.");
          setText(body);
        });
      }
    });
  }

  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <h1 className="text-xl font-bold">Reviews</h1>
      {reviews === null ? (
        <p>Loading reviews...</p>
      ) : (
        <ul aria-label="Reviews">
          {optimistic.map((r) => (
            <li key={r.id}>
              {r.author}: {r.text} ({r.rating}/5){r.pending ? " (sending...)" : ""}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit}>
        <label htmlFor="review">Your review</label>
        <textarea id="review" value={text} onChange={(e) => setText(e.target.value)} />
        <label htmlFor="rating">Rating</label>
        <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)}>
          {["5", "4", "3", "2", "1"].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        <button type="submit">Post review</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </main>
  );
}
`,
      },
      note: "<code>useOptimistic</code> overlays the draft on the real list only while the transition is pending. When it ends, React shows the real state again: with the saved review on success, or without the draft on failure. No manual rollback needed.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchReviews } from "shopverse";
import { postReview } from "./reviewsApi";
export default function App() {
  const [reviews, setReviews] = useState(null);
  const [text, setText] = useState("");
  const [rating, setRating] = useState("5");
  const [error, setError] = useState("");
  useEffect(() => { fetchReviews(1).then(setReviews); }, []);
  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setReviews([...reviews, { id: "temp", author: "You", text, rating: Number(rating), pending: true }]);
    setText("");
    try {
      const saved = await postReview({ author: "You", text, rating: Number(rating) });
      setReviews([...reviews, saved]);
    } catch {
      setError("Could not post your review.");
    }
  }
  return (
    <main>
      {reviews === null ? <p>Loading reviews...</p> : <ul aria-label="Reviews">{reviews.map((r) => <li key={r.id}>{r.author}: {r.text} ({r.rating}/5){r.pending && " (sending...)"}</li>)}</ul>}
      <form onSubmit={handleSubmit}>
        <label htmlFor="r">Your review</label><textarea id="r" value={text} onChange={(e) => setText(e.target.value)} />
        <label htmlFor="s">Rating</label><select id="s" value={rating} onChange={(e) => setRating(e.target.value)}>{["5", "4", "3", "2", "1"].map((n) => <option key={n}>{n}</option>)}</select>
        <button type="submit">Post review</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </main>
  );
}
`,
      },
    },
  ],
  explain:
    'The trap forgets the rollback: when the post fails, the "(sending...)" review stays on screen forever and the shopper\'s text is gone. Optimistic UI is only honest if it can undo itself.',
};
