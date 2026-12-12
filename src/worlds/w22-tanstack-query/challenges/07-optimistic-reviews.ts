import type { Challenge } from "../../types";
import { reviewsApp, reviewsFile, reviewsTestHelpers } from "../shared";

const options = (body: string) => `    mutationFn: (review) => addReview(productId, review),
${body}`;

const settled = `    // runs after success AND failure: the server's version replaces the guess
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["reviews", productId] }),`;

const onMutate = `    // 1. Runs before the request: change the cache now
    onMutate: async (review) => {
      const queryKey = ["reviews", productId];
      // a refetch already in flight would overwrite the guess when it lands
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey); // keep a copy for the rollback
      queryClient.setQueryData(queryKey, (old = []) => [...old, { id: "pending-" + Date.now(), productId, ...review }]);
      return { previous }; // becomes "context" below
    },`;

const onError = `    // 2. The server said no: put the old list back
    onError: (error, review, context) => {
      queryClient.setQueryData(["reviews", productId], context.previous);
    },`;

const good = reviewsFile(options([onMutate, onError, settled].join("\n")));

export const challenge: Challenge = {
  id: "w22-07",
  title: "Optimistic reviews",
  difficulty: 3,
  prompt: `<p>Posting a review now waits for the server and then for a refetch before the list changes. Make it <b>optimistic</b>: the review shows in the list the moment <b>Post review</b> is clicked, and disappears again if the server rejects it. The form is in <code>Reviews.jsx</code>; it already invalidates the list after a successful post.</p>
<p>Give <code>useMutation</code> three more callbacks:</p>
<ol>
<li><code>onMutate(review)</code> runs before the request. Cancel the list's running queries (<code>queryClient.cancelQueries</code>), read the current list with <code>getQueryData</code>, add the review with <code>setQueryData</code> (any temporary <code>id</code>), and <b>return the old list</b> in an object (<code>{ previous }</code>).</li>
<li><code>onError(error, review, context)</code> puts <code>context.previous</code> back with <code>setQueryData</code>.</li>
<li><code>onSettled</code> invalidates <code>["reviews", productId]</code> (replace the existing <code>onSuccess</code>), so that after success <i>or</i> failure the list is the server's.</li>
</ol>
<p>The list items, the <b>Posting…</b> button and the <code>alert</code> with the error work as before.</p>`,
  hint: [
    "<code>onMutate: async (review) =&gt; { await queryClient.cancelQueries({ queryKey }); const previous = queryClient.getQueryData(queryKey); queryClient.setQueryData(queryKey, (old = []) =&gt; […old, newReview]); return { previous }; }</code>",
    "<code>onError: (error, review, context) =&gt; queryClient.setQueryData(queryKey, context.previous)</code>",
    "The review must have an <code>id</code> for the list's <code>key</code>: use something like <code>\"pending-\" + Date.now()</code>. The refetch in <code>onSettled</code> replaces it with the real one.",
  ],
  files: {
    "Reviews.jsx": reviewsFile(
      options(`    // TODO: onMutate (change the cache now), onError (roll back), onSettled (refetch)
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reviews", productId] }),`),
    ),
    "App.jsx": reviewsApp,
  },
  entry: "App.jsx",
  tests: `${reviewsTestHelpers}
test("the review shows at once, before the server answers", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  api.setDelay(500);
  await post("Mia", "Instant!");
  expect(await listed("Instant!", 250)).toBeInTheDocument();
  expect(screen.getByText("Mia · 5/5")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getByRole("button", { name: "Posting…" })).toBeDisabled();
  // let the post and the refetch finish, so nothing is still running when the next test starts
  await screen.findByRole("button", { name: "Post review" }, { timeout: 3000 });
  await sleep(100);
});
test("after the server answers, its copy replaces the guess", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  await post("Mia", "Keeper");
  await screen.findByRole("button", { name: "Post review" });
  expect(screen.getAllByText("Keeper", { selector: "li p" })).toHaveLength(1);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(api.calls("fetchReviews")).toHaveLength(2);
  expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue("");
});
test("a rejected review is taken back out as soon as the server says no", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  api.setDelay(600);
  api.failNext("Server busy");
  await post("Mia", "Oops");
  expect(await listed("Oops", 250)).toBeInTheDocument();
  // the rollback happens when the post fails (about 600 ms), not after the refetch that follows (another 600 ms)
  await waitFor(() => expect(screen.queryByText("Oops", { selector: "li p" })).toBeNull(), { timeout: 900 });
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(await screen.findByRole("alert", {}, { timeout: 3000 })).toHaveTextContent("Server busy");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  await sleep(100);
});`,
  solutions: [
    {
      label: "onMutate, onError, onSettled",
      files: { "Reviews.jsx": good },
      note: "This is the recipe from the TanStack Query docs. <code>onMutate</code>'s return value is passed to <code>onError</code> and <code>onSettled</code> as <code>context</code>. <code>cancelQueries</code> stops a refetch that would otherwise land after your guess and wipe it.",
    },
  ],
  traps: [
    {
      label: "no rollback and no refetch",
      files: { "Reviews.jsx": reviewsFile(options(onMutate)) },
    },
    {
      label: "rollback only: the guess is never replaced",
      files: { "Reviews.jsx": reviewsFile(options([onMutate, onError].join("\n"))) },
    },
    {
      label: "no onMutate: the list waits for the server",
      files: { "Reviews.jsx": reviewsFile(options(settled)) },
    },
  ],
  explain:
    "<p>An optimistic update bets that the server will agree. It needs four moves: <b>cancel</b> running fetches of that data, <b>snapshot</b> the cache, <b>write</b> the guess, and on failure <b>restore</b> the snapshot; the final <code>invalidateQueries</code> in <code>onSettled</code> makes the cache match the server again either way. Use it for actions that almost always succeed. (A simpler variant shows the pending value from <code>mutation.variables</code> while <code>isPending</code>, without touching the cache at all.) Compare with <code>onQueryStarted</code> and <code>updateQueryData</code> in RTK Query (World 15).</p>",
};
