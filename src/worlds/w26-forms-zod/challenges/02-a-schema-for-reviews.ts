import type { Challenge } from "../../types";

const file = (schema: string, check: string) => `import { z } from "zod";

export const reviewSchema = z.object({
${schema}
});

/** Returns { ok: true, review } or { ok: false, errors: { field: "first message" } }. */
export function checkReview(input) {
${check}
}
`;
const schema = `  author: z.string().trim().min(1, { error: "Enter your name" }),
  rating: z.coerce.number().int({ error: "Whole stars only" }).min(1, { error: "Choose 1 to 5 stars" }).max(5, { error: "Choose 1 to 5 stars" }),
  text: z.string().trim().min(10, { error: "Write at least 10 characters" }),`;
const check = `  const result = reviewSchema.safeParse(input);
  if (result.success) return { ok: true, review: result.data };
  const errors = {};
  for (const issue of result.error.issues) errors[issue.path[0]] ??= issue.message;
  return { ok: false, errors };`;

export const challenge: Challenge = {
  id: "w26-02",
  title: "A schema for reviews",
  difficulty: 2,
  prompt: `<p>Describe a valid review with Zod in <code>review.js</code>. Form values arrive as strings. <code>reviewSchema</code>:</p>
<ul>
<li><code>author</code>: text, trimmed, not empty: <b>Enter your name</b>.</li>
<li><code>rating</code>: converted to a number, whole (<b>Whole stars only</b>), from 1 to 5 (<b>Choose 1 to 5 stars</b>).</li>
<li><code>text</code>: trimmed, at least 10 characters: <b>Write at least 10 characters</b>.</li>
</ul>
<p>Then write <code>checkReview(input)</code> with <code>safeParse</code>. It returns <code>{ ok: true, review }</code> with the cleaned data, or <code>{ ok: false, errors }</code> with the <b>first</b> message of each wrong field. It never throws.</p>`,
  hint: [
    "Rules are chained: <code>z.string().trim().min(1, { error: \"Enter your name\" })</code>. Trim <i>before</i> checking the length.",
    "<code>z.coerce.number()</code> turns <code>\"4\"</code> into <code>4</code>, then <code>.int(…).min(1, …).max(5, …)</code> check it.",
    "<code>result.error.issues</code> is a list of <code>{ path, message }</code>. Or use <code>z.flattenError(result.error).fieldErrors</code>, which has an array of messages per field.",
  ],
  files: {
    "review.js": file(
      `  // TODO: the three rules, with their messages
  author: z.string(),
  rating: z.any(),
  text: z.string(),`,
      `  // TODO: safeParse, and the first message per field
  return { ok: true, review: reviewSchema.parse(input) };`,
    ),
    "App.jsx": `import { useState } from "react";
import { checkReview } from "./review";

export default function App() {
  const [result, setResult] = useState(null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setResult(checkReview(Object.fromEntries(new FormData(e.currentTarget))));
      }}
      className="max-w-sm space-y-2 p-4"
    >
      <input name="author" aria-label="Name" placeholder="Name" className="w-full rounded border border-slate-300 px-2 py-1" />
      <input name="rating" aria-label="Stars" placeholder="Stars (1 to 5)" className="w-full rounded border border-slate-300 px-2 py-1" />
      <textarea name="text" aria-label="Review" placeholder="Review" className="w-full rounded border border-slate-300 px-2 py-1" />
      <button className="rounded bg-blue-600 px-3 py-1 text-white">Check</button>
      {result && <pre className="rounded bg-slate-100 p-2 text-sm">{JSON.stringify(result, null, 2)}</pre>}
    </form>
  );
}
`,
  },
  entry: "App.jsx",
  tests: `
import { checkReview, reviewSchema } from "./review";
const good = { author: "Emma", rating: "4", text: "Great sound for the price." };
test("a valid review is cleaned and converted", () => {
  expect(checkReview({ ...good, author: "  Emma ", text: "  Great sound for the price.  ", admin: true })).toEqual({
    ok: true,
    review: { author: "Emma", rating: 4, text: "Great sound for the price." },
  });
  expect(reviewSchema.safeParse({ ...good, rating: 5 }).success).toBe(true);
});
test("each field has its own message", () => {
  expect(checkReview({ ...good, author: "   " })).toEqual({ ok: false, errors: { author: "Enter your name" } });
  expect(checkReview({ ...good, text: "   Good     " })).toEqual({ ok: false, errors: { text: "Write at least 10 characters" } });
  expect(checkReview({ ...good, rating: "4.5" })).toEqual({ ok: false, errors: { rating: "Whole stars only" } });
  for (const rating of ["0", "6", ""]) expect(checkReview({ ...good, rating })).toEqual({ ok: false, errors: { rating: "Choose 1 to 5 stars" } });
});
test("several problems at once, one message each", () => {
  expect(checkReview({ author: "", rating: "9", text: "" })).toEqual({
    ok: false,
    errors: { author: "Enter your name", rating: "Choose 1 to 5 stars", text: "Write at least 10 characters" },
  });
});`,
  solutions: [
    {
      label: "issues",
      files: { "review.js": file(schema, check) },
      note: "<code>??=</code> keeps the first message of a field. Unknown keys such as <code>admin</code> are dropped, which also protects a server from fields it did not ask for.",
    },
    {
      label: "flattenError",
      files: {
        "review.js": file(
          schema,
          `  const { success, data, error } = reviewSchema.safeParse(input);
  if (success) return { ok: true, review: data };
  const { fieldErrors } = z.flattenError(error);
  return { ok: false, errors: Object.fromEntries(Object.entries(fieldErrors).map(([field, messages]) => [field, messages[0]])) };`,
        ),
      },
      note: "<code>z.flattenError</code> groups the messages by field, which is the shape most forms want.",
    },
  ],
  traps: [
    {
      label: "checking the length before trimming",
      files: { "review.js": file(schema.replace(`z.string().trim().min(10, { error: "Write at least 10 characters" })`, `z.string().min(10, { error: "Write at least 10 characters" }).trim()`), check) },
    },
  ],
};
