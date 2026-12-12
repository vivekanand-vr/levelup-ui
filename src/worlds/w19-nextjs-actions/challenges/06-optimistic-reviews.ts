import type { Challenge } from "../../types";
import { layout, reviewFields } from "../shared";

const actions = `"use server";
import { revalidatePath } from "next/cache";
import { addReview } from "shopverse";

export async function postReview(formData) {
  await addReview(1, { author: formData.get("author"), rating: 5, text: formData.get("text") });
  revalidatePath("/");
}
`;

const page = `import { fetchReviews } from "shopverse";
import Reviews from "./Reviews";

export default async function ProductPage() {
  const reviews = await fetchReviews(1); // plain data: it can be passed to a client component
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      <Reviews reviews={reviews} />
    </article>
  );
}
`;

const reviews = (body: string) => `"use client";
import { useOptimistic, useState } from "react";
import { postReview } from "./actions";

export default function Reviews({ reviews }) {
${body}
}
`;

const list = `      <ul aria-label="Reviews" className="space-y-2">
        {shown.map((r) => (
          <li key={r.id} className="rounded-lg bg-slate-50 p-3">
            <p className="text-sm font-medium">{r.author}{r.sending ? " (sending…)" : ""}</p>
            <p>{r.text}</p>
          </li>
        ))}
      </ul>`;

const form = `      <form action={submit} className="space-y-2">
        ${reviewFields}
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Post review</button>
      </form>`;

const good = reviews(`  const [error, setError] = useState(null);
  // Shows the server's reviews plus, while an action runs, the ones being sent
  const [shown, addOptimistic] = useOptimistic(reviews, (current, review) => [...current, review]);

  async function submit(formData) {
    setError(null);
    addOptimistic({ id: "sending", author: formData.get("author"), text: formData.get("text"), sending: true });
    try {
      await postReview(formData);
    } catch {
      setError("Could not post your review. Try again.");
    }
  }

  return (
    <>
${list}
${form}
    </>
  );`);

export const challenge: Challenge = {
  id: "w19-06",
  title: "Optimistic reviews",
  difficulty: 3,
  prompt: `<p>Make posting a review feel instant. In <code>app/Reviews.jsx</code> (a Client Component that receives the server's <code>reviews</code>), use <code>useOptimistic</code>:</p>
<ul>
<li>When the form is submitted, add the review to the list <b>at once</b>, marked <code>sending: true</code> so its author line reads <b>Mia (sending…)</b>; then call the <code>postReview</code> action.</li>
<li>When the action finishes, the server's fresh list (it revalidates the page) replaces the optimistic one, without the <b>(sending…)</b>.</li>
<li>If the action fails, the optimistic review disappears on its own; show <b>Could not post your review. Try again.</b> in a <code>role="alert"</code>.</li>
</ul>`,
  hint: [
    "<code>const [shown, addOptimistic] = useOptimistic(reviews, (current, review) =&gt; [...current, review]);</code> and render <code>shown</code>.",
    "Call <code>addOptimistic(…)</code> <b>before</b> <code>await postReview(formData)</code>, inside the form's action function.",
    "Optimistic values only live while the action runs: when it ends, <code>shown</code> goes back to the <code>reviews</code> prop, which by then holds the server's new list.",
  ],
  files: {
    "app/Reviews.jsx": reviews(`  const [error, setError] = useState(null);
  const shown = reviews; // TODO: add the review being sent, at once, with useOptimistic

  async function submit(formData) {
    setError(null);
    try {
      await postReview(formData);
    } catch {
      setError("Could not post your review. Try again.");
    }
  }

  return (
    <>
${list}
${form}
    </>
  );`),
    "app/page.jsx": page,
    "app/actions.js": actions,
    "app/layout.jsx": layout,
  },
  entry: "app/Reviews.jsx",
  tests: `
const listed = (text, timeout = 3000) => screen.findByText(text, { selector: "li p" }, { timeout });
async function post(author, text) {
  await user.type(screen.getByRole("textbox", { name: "Your name" }), author);
  await user.type(screen.getByRole("textbox", { name: "Review" }), text);
  await user.click(screen.getByRole("button", { name: "Post review" }));
}
test("the review shows at once, marked as sending", async () => {
  await renderRoute("/");
  api.setDelay(300);
  await post("Mia", "Instant!");
  expect(await listed("Instant!", 200)).toBeInTheDocument();
  expect(screen.getByText("Mia (sending…)")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText(/sending…/)).toBeNull(), { timeout: 3000 });
  expect(screen.getByText("Instant!", { selector: "li p" })).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
});
test("a failed post disappears and shows an error", async () => {
  await renderRoute("/");
  api.setDelay(200);
  api.failNext("Server busy");
  await post("Mia", "Oops");
  expect(await listed("Oops", 150)).toBeInTheDocument();
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not post your review. Try again.");
  await waitFor(() => expect(screen.queryByText("Oops", { selector: "li p" })).toBeNull());
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});`,
  solutions: [
    {
      label: "useOptimistic",
      files: { "app/Reviews.jsx": good },
      note: "<code>useOptimistic</code> needs no undo code: the optimistic state exists only while the action runs, then React falls back to the real prop. Compare with RTK Query's <code>updateQueryData</code> + <code>undo()</code> in World 15.",
    },
  ],
  traps: [
    {
      label: "the optimistic update after the request",
      files: {
        "app/Reviews.jsx": good.replace(
          `    addOptimistic({ id: "sending", author: formData.get("author"), text: formData.get("text"), sending: true });
    try {
      await postReview(formData);`,
          `    try {
      await postReview(formData);
      addOptimistic({ id: "sending", author: formData.get("author"), text: formData.get("text"), sending: true });`,
        ),
      },
    },
    {
      label: "plain state: the copy never goes away",
      files: {
        "app/Reviews.jsx": good.replace(
          "const [shown, addOptimistic] = useOptimistic(reviews, (current, review) => [...current, review]);",
          `const [extra, setExtra] = useState([]);
  const shown = [...reviews, ...extra];
  const addOptimistic = (review) => setExtra((e) => [...e, review]);`,
        ),
      },
    },
  ],
};
