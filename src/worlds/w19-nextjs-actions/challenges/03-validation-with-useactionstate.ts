import type { Challenge } from "../../types";
import { layout, reviewFields, reviewList, testHelpers } from "../shared";

const actions = (body: string) => `"use server";
import { revalidatePath } from "next/cache";
import { addReview } from "shopverse";

// Called by useActionState: (the previous state, the form data) → the next state
export async function postReview(prevState, formData) {
  const author = String(formData.get("author") || "").trim();
  const text = String(formData.get("text") || "").trim();
${body}
  await addReview(1, { author, rating: 5, text });
  revalidatePath("/");
  return { ok: true };
}
`;
const goodChecks = `  if (!author) return { error: "Enter your name" };
  if (text.length < 10) return { error: "Write at least 10 characters" };`;

const form = (body: string) => `"use client";
import { useActionState } from "react";
import { postReview } from "./actions";

export default function ReviewForm() {
${body}
}
`;
const goodForm = form(`  const [state, formAction, pending] = useActionState(postReview, {});
  return (
    <form action={formAction} className="space-y-2">
      ${reviewFields}
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-green-700">Thanks for your review!</p>}
      <button disabled={pending} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">
        {pending ? "Posting…" : "Post review"}
      </button>
    </form>
  );`);

export const challenge: Challenge = {
  id: "w19-03",
  title: "Validation with useActionState",
  difficulty: 3,
  prompt: `<p>Never trust the browser: validation belongs in the action, which runs on the server. And the action's answer should reach the form.</p>
<ol>
<li><code>app/actions.js</code>: <code>postReview(prevState, formData)</code> <b>returns</b> <code>{ error: "Enter your name" }</code> for an empty name and <code>{ error: "Write at least 10 characters" }</code> for a shorter review, without saving. A valid review is saved as before and returns <code>{ ok: true }</code>.</li>
<li><code>app/ReviewForm.jsx</code>: use <code>useActionState(postReview, {})</code>. Show <code>state.error</code> in a <code>role="alert"</code>, <b>Thanks for your review!</b> in a <code>role="status"</code> after success, and <b>Posting…</b> on the disabled button while pending.</li>
</ol>`,
  hint: [
    "Return errors as data. A thrown error would end up in <code>error.jsx</code> instead of next to the field.",
    "<code>const [state, formAction, pending] = useActionState(postReview, {});</code> then <code>&lt;form action={formAction}&gt;</code>.",
    "An action used with <code>useActionState</code> receives the previous state first, then the <code>FormData</code>.",
  ],
  files: {
    "app/actions.js": actions("  // TODO: return { error } for an empty name or a review under 10 characters"),
    "app/ReviewForm.jsx": form(`  // TODO: useActionState, the error and thanks messages, and the pending button
  return (
    <form className="space-y-2">
      ${reviewFields}
      <button className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Post review</button>
    </form>
  );`),
    "app/page.jsx": `import ReviewList from "./ReviewList";
import ReviewForm from "./ReviewForm";

export default function ProductPage() {
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      <ReviewList />
      <ReviewForm />
    </article>
  );
}
`,
    "app/ReviewList.jsx": reviewList,
    "app/layout.jsx": layout,
  },
  entry: "app/actions.js",
  tests: `${testHelpers}
import { postReview } from "./app/actions";
const data = (author, text) => { const fd = new FormData(); fd.set("author", author); fd.set("text", text); return fd; };
const submit = () => user.click(screen.getByRole("button", { name: "Post review" }));
test("the action validates on the server", async () => {
  expect(await postReview({}, data("", "A long enough review"))).toEqual({ error: "Enter your name" });
  expect(await postReview({}, data("Mia", "  short   "))).toEqual({ error: "Write at least 10 characters" });
  expect(api.calls("addReview")).toHaveLength(0);
  expect(await postReview({}, data(" Mia ", "A long enough review"))).toEqual({ ok: true });
  expect(api.calls("addReview")[0].args[1]).toEqual({ author: "Mia", rating: 5, text: "A long enough review" });
});
test("errors show next to the form", async () => {
  await renderRoute("/");
  await fill("Mia", "Meh");
  await submit();
  expect(await screen.findByRole("alert")).toHaveTextContent("Write at least 10 characters");
  expect(api.calls("addReview")).toHaveLength(0);
});
test("a valid review is posted, with a pending state and thanks", async () => {
  await renderRoute("/");
  await fill("Mia", "Brilliant battery life");
  api.setDelay(300);
  await submit();
  expect(await screen.findByRole("button", { name: "Posting…" })).toBeDisabled();
  expect(await screen.findByRole("status")).toHaveTextContent("Thanks for your review!");
  expect(await listed("Brilliant battery life")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
});`,
  solutions: [
    {
      label: "errors as state",
      files: { "app/actions.js": actions(goodChecks), "app/ReviewForm.jsx": goodForm },
      note: "The action is the source of truth for what is valid; the form only shows its answer. You can still add <code>required</code> or <code>minLength</code> to the inputs for instant feedback, as a convenience on top, never instead.",
    },
  ],
  traps: [
    {
      label: "validating only in the browser",
      files: {
        "app/actions.js": actions(""),
        "app/ReviewForm.jsx": goodForm.replace(
          "const [state, formAction, pending] = useActionState(postReview, {});",
          `const [state, formAction, pending] = useActionState(async (prev, fd) => {
    if (String(fd.get("text")).trim().length < 10) return { error: "Write at least 10 characters" };
    return postReview(prev, fd);
  }, {});`,
        ),
      },
    },
    {
      label: "throwing instead of returning",
      files: {
        "app/actions.js": actions(`  if (!author) throw new Error("Enter your name");
  if (text.length < 10) throw new Error("Write at least 10 characters");`),
        "app/ReviewForm.jsx": goodForm,
      },
    },
  ],
};
