import type { Examples } from "../types";

export const examples: Examples = {
  split: {
    file: "app/page.jsx",
    code: `// A Server Component: no JavaScript is sent for it
import { products } from "shopverse";

export default async function Page() {
  return (
    <ul className="p-4">
      {products.slice(0, 3).map((p) => (
        <li key={p.id}>{p.name}</li> // a <LikeButton> with "use client" would go here
      ))}
    </ul>
  );
}`,
  },
  action: {
    code: `"use server";

export async function deleteComment(id) {
  const user = await getUser();                 // from the session cookie, not from an argument
  const comment = await findComment(id);
  if (comment?.authorId !== user?.id) return { error: "Not allowed" };
  await removeComment(id);
  revalidatePath("/");
}`,
    norun: true,
  },
};
