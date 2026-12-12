import type { Examples } from "../types";

export const examples: Examples = {
  basic: {
    code: `// app/actions.js
"use server";                                  // every export here is a Server Action
import { revalidatePath } from "next/cache";

export async function postReview(formData) {
  await db.reviews.insert({
    author: formData.get("author"),
    text: formData.get("text"),
  });
  revalidatePath("/products/1");               // the page that lists reviews is out of date
}

// app/products/[id]/page.jsx (a Server Component)
import { postReview } from "@/app/actions";

export default function Page() {
  return (
    <form action={postReview}>
      <input name="author" />
      <textarea name="text" />
      <button>Post review</button>
    </form>
  );
}`,
    norun: true,
  },
  pending: {
    code: `"use client";
import { useFormStatus } from "react-dom";

// Rendered INSIDE the form: it reads that form's status
export function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "Posting…" : "Post review"}</button>;
}`,
    norun: true,
  },
  actionState: {
    code: `// The action: (previous state, form data) → next state
"use server";
export async function signUp(prevState, formData) {
  const email = String(formData.get("email") || "");
  if (!email.includes("@")) return { error: "Enter a valid email" };
  await db.users.insert({ email });
  return { ok: true };
}

// The form
"use client";
import { useActionState } from "react";

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, {});
  return (
    <form action={formAction}>
      <input name="email" aria-invalid={state.error ? true : undefined} />
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending}>Sign up</button>
    </form>
  );
}`,
    norun: true,
  },
  redirect: {
    code: `"use server";
import { redirect } from "next/navigation";

export async function checkout(formData) {
  let orderId;
  try {
    ({ orderId } = await placeOrder(cartLines()));
  } catch (e) {
    return { error: e.message };
  }
  redirect("/orders/" + orderId);   // throws on purpose: keep it outside try / catch
}`,
    norun: true,
  },
  bind: {
    code: `// Pass extra arguments with bind: the action receives (id, formData)
<form action={removeItem.bind(null, item.id)}>
  <button>Remove</button>
</form>`,
    norun: true,
  },
  optimistic: {
    code: `"use client";
import { useOptimistic } from "react";

export function Reviews({ reviews }) {
  // reviews (from the server) + the ones being sent, while the action runs
  const [shown, addOptimistic] = useOptimistic(reviews, (list, review) => [...list, review]);

  async function submit(formData) {
    addOptimistic({ id: "new", text: formData.get("text"), sending: true });
    await postReview(formData);   // revalidates: the new reviews prop replaces the optimistic list
  }

  return (
    <>
      <ul>{shown.map((r) => <li key={r.id}>{r.text}{r.sending && " (sending…)"}</li>)}</ul>
      <form action={submit}><textarea name="text" /><button>Post</button></form>
    </>
  );
}`,
    norun: true,
  },
};
