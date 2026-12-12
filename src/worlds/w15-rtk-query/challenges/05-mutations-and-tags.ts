import type { Challenge } from "../../types";
import { apiStore, fromShop, withStore } from "../shared";

const api = (tagTypes: string, reviewTags: string, mutation: string) => `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { addReview, fetchReviews } from "shopverse";

${fromShop}

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery(),${tagTypes}
  endpoints: (build) => ({
    getReviews: build.query({
      queryFn: fromShop(fetchReviews), // argument: the product id${reviewTags}
    }),
${mutation}
  }),
});

export const { useGetReviewsQuery, useAddReviewMutation } = shopApi;
`;

const mutation = (tags: string) => `    addReview: build.mutation({
      // argument: { productId, author, rating, text }
      queryFn: fromShop(({ productId, ...review }) => addReview(productId, review)),${tags}
    }),`;

const goodApi = api(
  `
  tagTypes: ["Review"],`,
  `
      // This cache entry holds the reviews of ONE product
      providesTags: (result, error, productId) => [{ type: "Review", id: productId }],`,
  mutation(`
      // After a new review, that product's reviews are out of date: refetch them
      invalidatesTags: (result, error, { productId }) => [{ type: "Review", id: productId }],`),
);

export const reviewsFile = `import { useState } from "react";
import { useAddReviewMutation, useGetReviewsQuery } from "./api";

export function ReviewList({ productId }) {
  const { data, isLoading } = useGetReviewsQuery(productId);
  if (isLoading) return <p className="text-slate-500">Loading reviews…</p>;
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
  // A mutation hook returns [trigger, state]
  const [addReview, { isLoading, error }] = useAddReviewMutation();
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      // unwrap() gives the result, or throws the error
      await addReview({ productId, author, rating: 5, text }).unwrap();
      setText("");
    } catch {
      // shown below, from the hook's error
    }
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
      <button disabled={isLoading} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50">
        {isLoading ? "Posting…" : "Post review"}
      </button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
`;

export const reviewsApp = withStore(
  `import { ReviewForm, ReviewList } from "./Reviews";`,
  `const PRODUCTS = [
  { id: 1, name: "Nova X1 Smartphone" },
  { id: 7, name: "BassPro Headphones" },
];

function ProductReviews() {
  const [productId, setProductId] = useState(1);
  return (
    <div className="space-y-4 p-6">
      <div className="flex gap-2">
        {PRODUCTS.map((p) => (
          <button
            key={p.id}
            aria-pressed={p.id === productId}
            onClick={() => setProductId(p.id)}
            className="rounded-full border border-slate-300 px-3 py-1 text-sm aria-pressed:bg-blue-600 aria-pressed:text-white"
          >
            {p.name}
          </button>
        ))}
      </div>
      <ReviewList productId={productId} />
      <ReviewForm productId={productId} />
    </div>
  );
}`,
  `      <ProductReviews />`,
);

export const challenge: Challenge = {
  id: "w15-05",
  title: "Mutations and tags",
  difficulty: 3,
  prompt: `<p>Let customers post reviews. <code>Reviews.jsx</code> and <code>App.jsx</code> are finished; work in <code>api.js</code>:</p>
<ol>
<li>Add a <b>mutation</b> endpoint <code>addReview</code>. Its argument is <code>{ productId, author, rating, text }</code>; it calls <code>addReview(productId, { author, rating, text })</code> from <code>"shopverse"</code>.</li>
<li>Make the list refresh after a post, with <b>tags</b>: declare <code>tagTypes: ["Review"]</code>, let <code>getReviews</code> <i>provide</i> a <code>Review</code> tag with the product's id, and let <code>addReview</code> <i>invalidate</i> the tag of the product it reviewed.</li>
</ol>
<p>Only the reviewed product's reviews may be refetched: the other product's cached reviews stay valid.</p>`,
  hint: [
    "<code>addReview: build.mutation({ queryFn: fromShop(({ productId, ...review }) =&gt; addReview(productId, review)) })</code>",
    "Tags can be functions of the result, the error and the argument: <code>providesTags: (result, error, productId) =&gt; [{ type: \"Review\", id: productId }]</code>.",
    "The mutation's argument is an object, so its tag function destructures it: <code>invalidatesTags: (result, error, { productId }) =&gt; [{ type: \"Review\", id: productId }]</code>. A bare <code>[\"Review\"]</code> would invalidate every product's reviews.",
  ],
  files: {
    "api.js": api(
      `
  // TODO: tagTypes`,
      `
      // TODO: providesTags`,
      `    // TODO: addReview, a mutation that invalidates the reviewed product's tag`,
    ),
    "Reviews.jsx": reviewsFile,
    "App.jsx": reviewsApp,
    "store.js": apiStore,
  },
  entry: "App.jsx",
  tests: `
const tab = (name) => user.click(screen.getByRole("button", { name }));
// a review in the list (the textarea holds the same text while typing, so match list items only)
const listed = (text) => screen.findByText(text, { selector: "li p" });
const reviewsOf = (id) => api.calls("fetchReviews").filter((c) => Number(c.args[0]) === id).length;
async function post(author, text) {
  await user.type(screen.getByRole("textbox", { name: "Your name" }), author);
  await user.type(screen.getByRole("textbox", { name: "Review" }), text);
  await user.click(screen.getByRole("button", { name: "Post review" }));
}
test("a new review appears in the list", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  await post("Mia", "Love the screen");
  expect(await listed("Love the screen")).toBeInTheDocument();
  expect(screen.getByText("Mia · 5/5")).toBeInTheDocument();
  expect(api.calls("addReview")[0].args).toEqual([1, { author: "Mia", rating: 5, text: "Love the screen" }]);
  expect(reviewsOf(1)).toBe(2);
});
test("only the reviewed product is refetched", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  await tab("BassPro Headphones");
  await screen.findByText("Deep bass, comfy fit.");
  await tab("Nova X1 Smartphone");
  await post("Mia", "Great value");
  await listed("Great value");
  await tab("BassPro Headphones");
  expect(screen.getByText("Deep bass, comfy fit.")).toBeInTheDocument();
  await sleep(100);
  expect(reviewsOf(7)).toBe(1);
});
test("Posting… while it posts, then the box is cleared", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  api.setDelay(300);
  await post("Mia", "Solid");
  expect(screen.getByRole("button", { name: "Posting…" })).toBeDisabled();
  expect(await listed("Solid")).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue("");
});
test("a failed post shows the error and keeps the text", async () => {
  render(<App />);
  await screen.findByText("Best phone I have owned.");
  api.failNext("Server busy");
  await post("Mia", "Hello");
  expect(await screen.findByRole("alert")).toHaveTextContent("Server busy");
  expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue("Hello");
});`,
  solutions: [
    {
      label: "a tag per product",
      files: { "api.js": goodApi },
      ts: {
        "api.ts": `import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { addReview, fetchReviews } from "shopverse";

type Review = { id: number; productId: number; author: string; rating: number; text: string };
type NewReview = { productId: number; author: string; rating: number; text: string };

const fromShop =
  <Arg, Result>(request: (arg: Arg) => Promise<Result>) =>
  async (arg: Arg) => {
    try {
      return { data: await request(arg) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Request failed" };
    }
  };

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fakeBaseQuery<string>(),
  tagTypes: ["Review"],
  endpoints: (build) => ({
    getReviews: build.query<Review[], number>({
      queryFn: fromShop((productId: number): Promise<Review[]> => fetchReviews(productId)),
      providesTags: (result, error, productId) => [{ type: "Review", id: productId }],
    }),
    addReview: build.mutation<Review, NewReview>({
      queryFn: fromShop(({ productId, ...review }: NewReview): Promise<Review> => addReview(productId, review)),
      invalidatesTags: (result, error, { productId }) => [{ type: "Review", id: productId }],
    }),
  }),
});

export const { useGetReviewsQuery, useAddReviewMutation } = shopApi;
`,
      },
      note: "Queries <b>provide</b> tags that describe what they hold; mutations <b>invalidate</b> tags that describe what they changed. Every cached query with a matching tag is refetched (if a component uses it) or dropped (if not).",
    },
    {
      label: "refetch only after a successful post",
      files: {
        "api.js": api(
          `
  tagTypes: ["Review"],`,
          `
      providesTags: (result, error, productId) => [{ type: "Review", id: productId }],`,
          mutation(`
      // a failed post changed nothing on the server: keep the cache
      invalidatesTags: (result, error, { productId }) => (error ? [] : [{ type: "Review", id: productId }]),`),
        ),
      },
      note: "Tag functions receive the error too, so a failed mutation can skip the refetch.",
    },
  ],
  traps: [
    {
      label: "no invalidation: the list stays stale",
      files: {
        "api.js": api(
          `
  tagTypes: ["Review"],`,
          `
      providesTags: (result, error, productId) => [{ type: "Review", id: productId }],`,
          mutation(""),
        ),
      },
    },
    {
      label: "one tag for every product",
      files: {
        "api.js": api(
          `
  tagTypes: ["Review"],`,
          `
      providesTags: ["Review"],`,
          mutation(`
      invalidatesTags: ["Review"],`),
        ),
      },
    },
  ],
  explain:
    "Without tags, the cache has no idea that a mutation changed the server: the list keeps showing old data. Tags are the link: <i>this query holds Review 1</i>, <i>this mutation changed Review 1</i>. The more precise the tags, the fewer requests.",
};
