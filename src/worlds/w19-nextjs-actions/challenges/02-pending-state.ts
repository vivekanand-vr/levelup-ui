import type { Challenge } from "../../types";
import { layout, reviewFields, reviewList, testHelpers } from "../shared";

const actions = `"use server";
import { revalidatePath } from "next/cache";
import { addReview } from "shopverse";

export async function postReview(formData) {
  await addReview(1, { author: formData.get("author"), rating: 5, text: formData.get("text") });
  revalidatePath("/");
}
`;

const page = `import { postReview } from "./actions";
import ReviewList from "./ReviewList";
import SubmitButton from "./SubmitButton";

export default function ProductPage() {
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      <ReviewList />
      <form action={postReview} className="space-y-2">
        ${reviewFields}
        <SubmitButton />
      </form>
    </article>
  );
}
`;

const button = (head: string, body: string) => `${head}export default function SubmitButton() {
${body}
}
`;

const goodBody = `  // The status of the <form> this button is in
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50">
      {pending ? "Posting…" : "Post review"}
    </button>
  );`;

export const challenge: Challenge = {
  id: "w19-02",
  title: "A pending button",
  difficulty: 2,
  prompt: `<p>Posting a review takes a moment, and nothing on screen says so: people click twice. Make <code>app/SubmitButton.jsx</code> show the form's status with <code>useFormStatus</code> from <code>react-dom</code>:</p>
<ul>
<li>While the form's action runs, the button reads <b>Posting…</b> and is disabled.</li>
<li>Otherwise it reads <b>Post review</b>.</li>
</ul>
<p>The page stays a Server Component.</p>`,
  hint: [
    "<code>useFormStatus</code> is a hook, so <code>SubmitButton</code> must be a Client Component: <code>\"use client\"</code>.",
    "<code>const { pending } = useFormStatus();</code> reports the <b>parent</b> form's status. That is why it lives in a separate component <i>inside</i> the form.",
  ],
  files: {
    "app/SubmitButton.jsx": button(
      "",
      `  // TODO: show "Posting…" and disable the button while the form is submitting
  return <button className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Post review</button>;`,
    ),
    "app/page.jsx": page,
    "app/actions.js": actions,
    "app/ReviewList.jsx": reviewList,
    "app/layout.jsx": layout,
  },
  entry: "app/SubmitButton.jsx",
  tests: `${testHelpers}
test("the button shows the pending state", async () => {
  await renderRoute("/");
  await fill("Mia", "Great camera");
  api.setDelay(300);
  await user.click(screen.getByRole("button", { name: "Post review" }));
  expect(await screen.findByRole("button", { name: "Posting…" })).toBeDisabled();
  expect(await listed("Great camera")).toBeInTheDocument();
  expect(await screen.findByRole("button", { name: "Post review" })).toBeEnabled();
});
test("before submitting, it is a normal button", async () => {
  await renderRoute("/");
  expect(screen.getByRole("button", { name: "Post review" })).toBeEnabled();
});`,
  solutions: [
    {
      label: "useFormStatus in a child of the form",
      files: { "app/SubmitButton.jsx": button(`"use client";\nimport { useFormStatus } from "react-dom";\n\n`, goodBody) },
      note: "A reusable <code>SubmitButton</code> works in any form, because it asks the form it is in for its status: no props, no state lifted up.",
    },
  ],
  traps: [
    {
      label: "useFormStatus in the component that renders the form",
      files: {
        "app/SubmitButton.jsx": button(`"use client";\n\n`, `  return <button className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Post review</button>;`),
        "app/page.jsx": `"use client";
import { useFormStatus } from "react-dom";
import { postReview } from "./actions";

export default function ProductPage() {
  const { pending } = useFormStatus(); // not inside a form: always false
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      <form action={postReview} className="space-y-2">
        ${reviewFields}
        <button disabled={pending}>{pending ? "Posting…" : "Post review"}</button>
      </form>
    </article>
  );
}
`,
      },
    },
    {
      label: 'no "use client"',
      files: { "app/SubmitButton.jsx": button(`import { useFormStatus } from "react-dom";\n\n`, goodBody) },
    },
  ],
};
