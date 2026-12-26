import type { Challenge } from "../../types";
import { layout } from "../shared";

const data = (head: string, imports = "") => `import { fetchReviews } from "shopverse";
${imports}
export async function getReviews(productId) {
${head}  return fetchReviews(productId);
}
`;
const actions = (update: string, imports: string) => `"use server";
${imports}
import { addReview } from "shopverse";

export async function postReview(productId, formData) {
  await addReview(productId, { author: String(formData.get("author")), text: String(formData.get("text")), rating: 5 });
${update}
}
`;
const cached = (tag: string) => data(
  `  "use cache";
  cacheLife("hours");
  cacheTag(${tag});
`,
  `import { cacheLife, cacheTag } from "next/cache";\n`,
);

export const challenge: Challenge = {
  id: "w28-05",
  title: "Cache the reviews",
  difficulty: 3,
  prompt: `<p>Reviews are read thousands of times and written rarely, yet every visit asks the database. Cache them, without showing old reviews to someone who just posted one.</p>
<ul>
<li>In <code>lib/reviews.js</code>, cache <code>getReviews</code> for <b>hours</b>, with a tag for <b>this product's</b> reviews.</li>
<li>In <code>app/products/[id]/actions.js</code>, after saving a review, refresh <b>only that product's</b> reviews, so the author sees the new review <b>at once</b>.</li>
</ul>`,
  hint: [
    "Inside the function, first the directive, then the settings: <code>\"use cache\"; cacheLife(\"hours\"); cacheTag(\"reviews-\" + productId);</code>",
    "<code>updateTag(\"reviews-\" + productId)</code> makes the next read wait for fresh data. <code>revalidateTag(…, \"max\")</code> would show the old list once more.",
  ],
  files: {
    "lib/reviews.js": data("  // TODO: cache the result\n"),
    "app/products/[id]/actions.js": actions("  // TODO: refresh this product's reviews", ""),
    "app/products/[id]/page.jsx": `import { products } from "shopverse";
import { getReviews } from "@/lib/reviews";
import { postReview } from "./actions";

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = products.find((p) => p.id === Number(id));
  const reviews = await getReviews(product.id);
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <ul aria-label="Reviews" className="space-y-1">
        {reviews.map((r) => <li key={r.id}><b>{r.author}</b>: {r.text}</li>)}
      </ul>
      <form action={postReview.bind(null, product.id)} className="max-w-sm space-y-2">
        <input name="author" aria-label="Name" placeholder="Name" className="w-full rounded border border-slate-300 px-2 py-1" />
        <input name="text" aria-label="Review" placeholder="Review" className="w-full rounded border border-slate-300 px-2 py-1" />
        <button className="rounded bg-blue-600 px-3 py-1 text-white">Post review</button>
      </form>
    </section>
  );
}
`,
    // With Cache Components, a page that reads params needs a loading state (a Suspense boundary) above it
    "app/products/[id]/loading.jsx": `export default function Loading() {\n  return <p>Loading…</p>;\n}\n`,
    "app/page.jsx": `export default function HomePage() {\n  return <h1 className="text-2xl font-bold">Welcome to ShopVerse</h1>;\n}\n`,
    "app/layout.jsx": layout(`
          <Link href="/products/1" className="text-sm">Nova X1</Link>
          <Link href="/products/7" className="text-sm">BassPro</Link>`),
  },
  entry: "lib/reviews.js",
  tests: `
const go = async (link, heading) => {
  await user.click(screen.getByRole("link", { name: link }));
  await screen.findByRole("heading", { name: heading });
};
const reads = (id) => api.calls("fetchReviews").filter((c) => c.args[0] === id).length;
const reviews = () => within(screen.getByRole("list", { name: "Reviews" })).getAllByRole("listitem").map((li) => li.textContent);
test("the second visit does not ask the database", async () => {
  await renderRoute("/products/1");
  await go("ShopVerse", "Welcome to ShopVerse");
  await go("Nova X1", "Nova X1 Smartphone");
  expect(reviews()).toHaveLength(2);
  expect(reads(1)).toBe(1);
});
test("each product has its own cache entry", async () => {
  await renderRoute("/products/1");
  expect(reviews()[0]).toBe("Aarav: Best phone I have owned.");
  await go("BassPro", "BassPro Headphones");
  expect(reviews()[0]).toBe("Liam: Deep bass, comfy fit.");
});
test("your own review is there right after posting", async () => {
  await renderRoute("/products/1");
  await user.type(screen.getByRole("textbox", { name: "Name" }), "Mia");
  await user.type(screen.getByRole("textbox", { name: "Review" }), "Charges fast.");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  expect(await screen.findByText("Charges fast.", { exact: false })).toBeInTheDocument();
  expect(reads(1)).toBe(2);
});
test("posting leaves the other products' cache alone", async () => {
  await renderRoute("/products/7");
  await go("Nova X1", "Nova X1 Smartphone");
  await user.type(screen.getByRole("textbox", { name: "Name" }), "Mia");
  await user.type(screen.getByRole("textbox", { name: "Review" }), "Charges fast.");
  await user.click(screen.getByRole("button", { name: "Post review" }));
  await screen.findByText("Charges fast.", { exact: false });
  await go("BassPro", "BassPro Headphones");
  expect(reads(7)).toBe(1);
});`,
  solutions: [
    {
      label: "a tag per product and updateTag",
      files: {
        "lib/reviews.js": cached(`"reviews-" + productId`),
        "app/products/[id]/actions.js": actions(`  updateTag("reviews-" + productId);`, `import { updateTag } from "next/cache";`),
      },
      note: "Small tags throw away little. The cached function sits next to the data, so every page that calls <code>getReviews</code> profits, and there is one place that knows the tag's name.",
    },
  ],
  traps: [
    {
      label: "revalidateTag: the author does not see the new review",
      files: {
        "lib/reviews.js": cached(`"reviews-" + productId`),
        "app/products/[id]/actions.js": actions(`  revalidateTag("reviews-" + productId, "max");`, `import { revalidateTag } from "next/cache";`),
      },
    },
    {
      label: "one tag for all products",
      files: {
        "lib/reviews.js": cached(`"reviews"`),
        "app/products/[id]/actions.js": actions(`  updateTag("reviews");`, `import { updateTag } from "next/cache";`),
      },
    },
  ],
};
