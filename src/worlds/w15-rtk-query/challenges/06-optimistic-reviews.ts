import type { Challenge } from "../../types";
import { apiStore, fromShop } from "../shared";
import { reviewsApp, reviewsFile } from "./05-mutations-and-tags";

const api = (lifecycle: string) => `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { addReview, fetchReviews } from "shopverse";

${fromShop}

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Review"],
  endpoints: (build) => ({
    getReviews: build.query({
      queryFn: fromShop(fetchReviews),
      providesTags: (result, error, productId) => [{ type: "Review", id: productId }],
    }),
    addReview: build.mutation({
      queryFn: fromShop(({ productId, ...review }) => addReview(productId, review)),
      // only a successful post changed the server
      invalidatesTags: (result, error, { productId }) => (error ? [] : [{ type: "Review", id: productId }]),${lifecycle}
    }),
  }),
});

export const { useGetReviewsQuery, useAddReviewMutation } = shopApi;
`;

const lifecycle = (key: string, onError: string) => `
      // Runs when the mutation starts: write the review into the cached list right away
      async onQueryStarted({ productId, ...review }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          shopApi.util.updateQueryData("getReviews", ${key}, (draft) => {
            draft.push({ id: "pending-" + Date.now(), productId, ...review });
          }),
        );
        try {
          await queryFulfilled;
        } catch {
${onError}
        }
      },`;

const good = api(lifecycle("productId", "          patch.undo(); // the server said no: take the review back out"));

export const challenge: Challenge = {
  id: "w15-06",
  title: "Optimistic reviews",
  difficulty: 3,
  prompt: `<p>Posting a review now takes a round trip plus a refetch before it shows up. Make it <b>optimistic</b>: show the review in the list the moment <b>Post review</b> is clicked, and take it back out if the server rejects it.</p>
<p>In <code>api.js</code>, give the <code>addReview</code> mutation an <code>onQueryStarted</code> that:</p>
<ol>
<li>adds the review (<code>author</code>, <code>rating</code>, <code>text</code>, and any temporary <code>id</code>) to the cached <code>getReviews</code> list of that product with <code>shopApi.util.updateQueryData</code>;</li>
<li>waits for <code>queryFulfilled</code>, and on failure calls <code>undo()</code> on the patch it dispatched.</li>
</ol>
<p>The existing tags still replace the temporary review with the server's copy after a successful post.</p>`,
  hint: [
    "<code>async onQueryStarted(arg, { dispatch, queryFulfilled }) { … }</code>: the first parameter is the mutation's argument, <code>{ productId, author, rating, text }</code>.",
    "<code>updateQueryData(\"getReviews\", productId, (draft) =&gt; { draft.push(…); })</code>. The second argument must be exactly the argument the list was fetched with: the product id.",
    "<code>const patch = dispatch(…); try { await queryFulfilled; } catch { patch.undo(); }</code>",
  ],
  files: {
    "api.js": api(`
      // TODO: onQueryStarted: update the cached list at once, undo on failure`),
    "Reviews.jsx": reviewsFile,
    "App.jsx": reviewsApp,
    "store.js": apiStore,
  },
  entry: "App.jsx",
  tests: `
const listed = (text, timeout = 3000) => screen.findByText(text, { selector: "li p" }, { timeout });
async function post(author, text) {
  await user.type(screen.getByRole("textbox", { name: "Your name" }), author);
  await user.type(screen.getByRole("textbox", { name: "Review" }), text);
  await user.click(screen.getByRole("button", { name: "Post review" }));
}
test("the review shows at once, before the server answers", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  api.setDelay(500);
  await post("Mia", "Instant!");
  expect(await listed("Instant!", 250)).toBeInTheDocument();
  expect(screen.getByText("Mia · 5/5")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Posting…" })).toBeInTheDocument();
  // let the post and the refetch after it finish, so nothing is still running when the next test starts
  await screen.findByRole("button", { name: "Post review" }, { timeout: 3000 });
  await waitFor(() => expect(api.calls("fetchReviews")).toHaveLength(2));
  await sleep(600);
});
test("after the server answers, its copy replaces the temporary one", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  await post("Mia", "Keeper");
  await waitFor(() => expect(api.calls("fetchReviews")).toHaveLength(2));
  await sleep(100);
  expect(screen.getAllByText("Keeper", { selector: "li p" })).toHaveLength(1);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
});
test("a rejected review is taken back out", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  api.setDelay(300);
  api.failNext("Server busy");
  await post("Mia", "Oops");
  expect(await listed("Oops", 250)).toBeInTheDocument();
  expect(await screen.findByRole("alert")).toHaveTextContent("Server busy");
  expect(screen.queryByText("Oops", { selector: "li p" })).toBeNull();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});`,
  solutions: [
    {
      label: "updateQueryData and undo",
      files: { "api.js": good },
      note: "<code>updateQueryData</code> takes an Immer recipe, like a slice reducer, and returns a patch that remembers how to reverse itself. Because a successful post still invalidates the tag, the server's version (with its real id) replaces the temporary one moments later.",
    },
    {
      label: "the server's review instead of a refetch",
      files: {
        "api.js": api(`
      async onQueryStarted({ productId, ...review }, { dispatch, queryFulfilled }) {
        const tempId = "pending-" + Date.now();
        const patch = dispatch(
          shopApi.util.updateQueryData("getReviews", productId, (draft) => {
            draft.push({ id: tempId, productId, ...review });
          }),
        );
        try {
          const { data: saved } = await queryFulfilled;
          // swap the temporary review for the saved one, so the refetch has nothing new to show
          dispatch(
            shopApi.util.updateQueryData("getReviews", productId, (draft) => {
              const index = draft.findIndex((r) => r.id === tempId);
              if (index !== -1) draft[index] = saved;
            }),
          );
        } catch {
          patch.undo();
        }
      },`),
      },
      note: "<code>queryFulfilled</code> resolves with the mutation's result, so the saved review can replace the temporary one directly. With the tag still invalidated this is belt and braces; without it, it saves the refetch entirely (a <i>pessimistic</i> update would do only this part).",
    },
  ],
  traps: [
    {
      label: "no undo on failure",
      files: { "api.js": api(lifecycle("productId", "          // nothing to do")) },
    },
    {
      label: "the wrong cache key",
      files: { "api.js": api(lifecycle("{ productId }", "          patch.undo();")) },
    },
  ],
  explain:
    "An optimistic update bets that the server will agree, and makes the app feel instant. It needs three parts: change the cache now, keep the patch, and undo it if the bet was wrong. Use it for actions that almost always succeed, like posting, liking or reordering.",
};
