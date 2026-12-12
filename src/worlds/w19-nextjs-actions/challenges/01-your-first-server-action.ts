import type { Challenge } from "../../types";
import { layout, reviewFields, reviewList, testHelpers } from "../shared";

const actions = (head: string) => `${head}import { revalidatePath } from "next/cache";
import { addReview } from "shopverse";

export async function postReview(formData) {
  await addReview(1, {
    author: formData.get("author"),
    rating: 5,
    text: formData.get("text"),
  });
  revalidatePath("/"); // the page's review list is out of date: render it again
}
`;

const page = (formOpen: string) => `import { postReview } from "./actions";
import ReviewList from "./ReviewList";

export default function ProductPage() {
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">Nova X1 Smartphone</h1>
      <ReviewList />
      ${formOpen}
        ${reviewFields}
        <button className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Post review</button>
      </form>
    </article>
  );
}
`;

export const challenge: Challenge = {
  id: "w19-01",
  title: "Your first Server Action",
  difficulty: 1,
  prompt: `<p>A <b>Server Action</b> is an async function that runs on the server, called straight from a form: no API route, no <code>fetch</code>, no <code>onSubmit</code>. The review form on this page is not connected yet.</p>
<ol>
<li>In <code>app/actions.js</code>, mark the file's functions as Server Actions: <code>"use server"</code> as its first line. <code>postReview(formData)</code> is written; it adds the review and revalidates the page.</li>
<li>In <code>app/page.jsx</code>, pass <code>postReview</code> as the form's <code>action</code>.</li>
</ol>
<p>Posting a review then shows it in the list, and the form clears.</p>`,
  hint: [
    "<code>\"use server\";</code> at the top of <code>actions.js</code> turns every exported function into a Server Action.",
    "<code>&lt;form action={postReview}&gt;</code>: React calls it with the form's <code>FormData</code> when the form is submitted.",
    "Without <code>\"use server\"</code>, <code>postReview</code> is an ordinary server function, and functions cannot be handed to the browser.",
  ],
  files: {
    "app/actions.js": actions("// TODO: make these Server Actions\n"),
    "app/page.jsx": page(`{/* TODO: submit the form with the postReview action */}
      <form className="space-y-2">`),
    "app/ReviewList.jsx": reviewList,
    "app/layout.jsx": layout,
  },
  entry: "app/page.jsx",
  tests: `${testHelpers}
test("posting a review shows it in the list", async () => {
  await renderRoute("/");
  await fill("Mia", "Love the screen");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  expect(await listed("Love the screen")).toBeInTheDocument();
  expect(screen.getByText("Mia · 5/5")).toBeInTheDocument();
  expect(api.calls("addReview")[0].args).toEqual([1, { author: "Mia", rating: 5, text: "Love the screen" }]);
});
test("the form is cleared after posting", async () => {
  await renderRoute("/");
  await fill("Liam", "Solid phone");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  await listed("Solid phone");
  expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue("");
});`,
  solutions: [
    {
      label: '"use server" and <form action>',
      files: { "app/actions.js": actions(`"use server";\n\n`), "app/page.jsx": page(`<form action={postReview} className="space-y-2">`) },
      note: "The page is still a Server Component with no client code at all: React submits the form, Next.js calls the action on the server, re-renders the page and sends the new HTML. It even works before any JavaScript has loaded.",
    },
  ],
  traps: [
    {
      label: 'no "use server"',
      files: { "app/page.jsx": page(`<form action={postReview} className="space-y-2">`) },
    },
  ],
};
