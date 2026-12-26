import type { Challenge } from "../../types";
import { reviewsApp, reviewsFile, reviewsTestHelpers } from "../shared";

const starter = `mutationFn: (review) => addReview(productId, review),
    // TODO: when the post succeeds, the cached review list is out of date`;

const options = (onSuccess: string) => `    mutationFn: (review) => addReview(productId, review),
    onSuccess: ${onSuccess},`;

const good = reviewsFile(options(`() => queryClient.invalidateQueries({ queryKey: ["reviews", productId] })`));

export const challenge: Challenge = {
  id: "w22-06",
  title: "Post and refresh",
  difficulty: 3,
  prompt: `<p><code>Reviews.jsx</code> has a review list (a query) and a form (a mutation with <code>useMutation</code>). Posting works, but the list never shows the new review: the cache still holds the old list. Reload the page and it appears.</p>
<p>In <code>ReviewForm</code>, add an <code>onSuccess</code> option to <code>useMutation</code> that <b>invalidates</b> the product's review query with <code>queryClient.invalidateQueries({ queryKey: ["reviews", productId] })</code> (the client is already read with <code>useQueryClient()</code>). An invalidated query that is on screen refetches.</p>
<ul>
<li>After a successful post, the list shows the new review (as <code>li</code> with the author and rating, e.g. <b>Mia · 5/5</b>, and the text).</li>
<li>The button says <b>Posting…</b> and is disabled while the post <b>and the refresh</b> are running. <b>Return</b> the promise of <code>invalidateQueries</code> from <code>onSuccess</code>: TanStack Query waits for it, so the button comes back only when the list is up to date.</li>
<li>A failed post shows an <code>alert</code> with the error, keeps the text in the box and leaves the list as it is.</li>
</ul>`,
  hint: [
    "<code>useMutation({ mutationFn, onSuccess: () =&gt; queryClient.invalidateQueries({ queryKey: [\"reviews\", productId] }) })</code>. The key must match the one the list uses.",
    "An arrow function without braces returns the promise. With braces (<code>onSuccess: () =&gt; { queryClient.invalidateQueries(…); }</code>) nothing is returned, and the mutation finishes before the list does.",
    "A key is matched by prefix: <code>invalidateQueries({ queryKey: [\"reviews\"] })</code> would refresh the reviews of every product.",
  ],
  files: { "Reviews.jsx": reviewsFile("    " + starter), "App.jsx": reviewsApp },
  entry: "App.jsx",
  tests: `${reviewsTestHelpers}
test("lists the existing reviews", async () => {
  render(<App />);
  expect(await screen.findByText("Best phone I have owned.")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});
test("a posted review shows up in the list", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  await post("Mia", "Love it");
  expect(await listed("Love it")).toBeInTheDocument();
  expect(screen.getByText("Mia · 5/5")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  await screen.findByRole("button", { name: "Post review" });
  expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue("");
  expect(api.calls("addReview")).toHaveLength(1);
  expect(api.calls("fetchReviews")).toHaveLength(2);
});
test("the button waits for the refreshed list", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  api.setDelay(300);
  await post("Mia", "Keeper");
  expect(await screen.findByRole("button", { name: "Posting…" })).toBeDisabled();
  await screen.findByRole("button", { name: "Post review" });
  // when the button is back, the list is up to date: a browser draws it a few milliseconds later, not a whole request later
  expect(await listed("Keeper", 100)).toBeInTheDocument();
});
test("a failed post changes nothing", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  api.failNext("Server busy");
  await post("Mia", "Oops");
  expect(await screen.findByRole("alert")).toHaveTextContent("Server busy");
  expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue("Oops");
  expect(screen.queryByText("Oops", { selector: "li p" })).toBeNull();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  await sleep(100);
});`,
  solutions: [
    {
      label: "invalidate in onSuccess",
      files: { "Reviews.jsx": good },
      ts: {
        "Reviews.tsx": good
          .replace("export function ReviewList({ productId })", "export function ReviewList({ productId }: { productId: number })")
          .replace("export function ReviewForm({ productId })", "export function ReviewForm({ productId }: { productId: number })")
          .replace("mutationFn: (review) =>", "mutationFn: (review: { author: string; rating: number; text: string }) =>")
          .replace("useState(\"\")", "useState<string>(\"\")")
          .replace("function handleSubmit(e)", "function handleSubmit(e: React.FormEvent)"),
      },
      note: "A mutation changes the server; it does not touch the cache. <b>Invalidating</b> marks the matching queries stale and refetches the ones that are being used. The promise returned from <code>onSuccess</code> is awaited, so <code>isPending</code> covers the refresh too.",
    },
    {
      label: "invalidate in onSettled",
      files: { "Reviews.jsx": reviewsFile(`    mutationFn: (review) => addReview(productId, review),
    // onSettled runs after success and after failure
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["reviews", productId] }),`) },
      note: "<code>onSettled</code> refreshes even after an error, which is a good habit when the failure may have changed something on the server. Here it costs one extra request.",
    },
  ],
  traps: [
    {
      label: "the promise is not returned",
      files: { "Reviews.jsx": reviewsFile(options(`() => {
      queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
    }`)) },
    },
    {
      label: "invalidating a key that nobody uses",
      files: { "Reviews.jsx": reviewsFile(options(`() => queryClient.invalidateQueries({ queryKey: ["review", productId] })`)) },
    },
  ],
  explain:
    "<p>This is the core loop of server state: <b>queries</b> read, <b>mutations</b> write, and a mutation ends by telling the cache what it made stale. Keys are the language between them: a good key hierarchy (<code>[\"reviews\", productId]</code>) lets you invalidate one product's reviews or all of them. Compare with RTK Query's tags (World 15): the same idea, but with keys instead of tag names.</p>",
};
