/** Code reused by several World 22 challenges. */

/** App.jsx: one QueryClient per mounted app (so every test and every Run starts with an empty cache). `body` goes inside the provider. */
export const appWith = (imports: string, body: string, components = "") => `import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
${imports}
${components}
export default function App() {
  // Created inside the component, once: each mounted App gets its own cache.
  // retry: false shows a failed request's error at once (the default is 3 retries with growing delays).
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <QueryClientProvider client={client}>
${body}
    </QueryClientProvider>
  );
}
`;

/** Reviews.jsx of challenges 6 and 7: the list and the form; `options` are the useMutation options. */
export const reviewsFile = (options: string) => `import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addReview, fetchReviews } from "shopverse";

export function ReviewList({ productId }) {
  const { data, isPending } = useQuery({
    queryKey: ["reviews", productId],
    queryFn: () => fetchReviews(productId),
  });
  if (isPending) return <p className="text-slate-500">Loading reviews…</p>;
  return (
    <ul aria-label="Reviews" className="space-y-2">
      {data.map((r) => (
        <li key={r.id} className="rounded-lg bg-slate-50 p-3">
          <p className="text-sm font-medium">{r.author} · {r.rating}/5</p>
          <p>{r.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function ReviewForm({ productId }) {
  const queryClient = useQueryClient();
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");

  const mutation = useMutation({
${options}
  });

  function handleSubmit(e) {
    e.preventDefault();
    mutation.mutate({ author, rating: 5, text }, { onSuccess: () => setText("") });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label className="block text-sm">
        Your name
        <input value={author} onChange={(e) => setAuthor(e.target.value)} className="block w-full rounded border border-slate-300 px-2 py-1" />
      </label>
      <label className="block text-sm">
        Review
        <textarea value={text} onChange={(e) => setText(e.target.value)} className="block w-full rounded border border-slate-300 px-2 py-1" />
      </label>
      <button disabled={mutation.isPending} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50">
        {mutation.isPending ? "Posting…" : "Post review"}
      </button>
      {mutation.isError && <p role="alert" className="text-sm text-red-600">{mutation.error.message}</p>}
    </form>
  );
}
`;

export const reviewsApp = appWith(
  `import { ReviewForm, ReviewList } from "./Reviews";`,
  `      <div className="space-y-4 p-6">
        <h2 className="font-bold">Reviews of Nova X1 Smartphone</h2>
        <ReviewList productId={1} />
        <ReviewForm productId={1} />
      </div>`,
);

/** Shared test helpers of challenges 6 and 7. */
export const reviewsTestHelpers = `
const listed = (text, timeout = 3000) => screen.findByText(text, { selector: "li p" }, { timeout });
async function post(author, text) {
  await user.type(screen.getByRole("textbox", { name: "Your name" }), author);
  await user.type(screen.getByRole("textbox", { name: "Review" }), text);
  await user.click(screen.getByRole("button", { name: "Post review" }));
}`;
