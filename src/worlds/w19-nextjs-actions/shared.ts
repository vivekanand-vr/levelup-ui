/** Code shared by the World 19 challenges. */

export const layout = `import Link from "next/link";

export const metadata = { title: { template: "%s | ShopVerse", default: "ShopVerse" } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">
        <header className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
          <Link href="/" className="font-bold">ShopVerse</Link>
          <Link href="/orders" className="text-sm">Orders</Link>
        </header>
        <main className="p-6">{children}</main>
      </body>
    </html>
  );
}
`;

/** The reviews of product 1, as a Server Component list. */
export const reviewList = `import { fetchReviews } from "shopverse";

export default async function ReviewList() {
  const reviews = await fetchReviews(1);
  return (
    <ul aria-label="Reviews" className="space-y-2">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-lg bg-slate-50 p-3">
          <p className="text-sm font-medium">{r.author} · {r.rating}/5</p>
          <p>{r.text}</p>
        </li>
      ))}
    </ul>
  );
}
`;

/** The review form's fields (uncontrolled: a Server Action reads them from FormData). */
export const reviewFields = `<label className="block text-sm">
          Your name
          <input name="author" className="block w-full rounded border border-slate-300 px-2 py-1" />
        </label>
        <label className="block text-sm">
          Review
          <textarea name="text" className="block w-full rounded border border-slate-300 px-2 py-1" />
        </label>`;

export const testHelpers = `
const listed = (text) => screen.findByText(text, { selector: "li p" });
async function fill(author, text) {
  await user.type(screen.getByRole("textbox", { name: "Your name" }), author);
  await user.type(screen.getByRole("textbox", { name: "Review" }), text);
}`;
