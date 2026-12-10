import type { Challenge } from "../../types";
import { layout, productLinks } from "../shared";

const reviews = `import { fetchReviews } from "shopverse";

export default async function Reviews({ productId }) {
  const reviews = await fetchReviews(productId);
  if (reviews.length === 0) return <p className="text-slate-500">No reviews yet.</p>;
  return (
    <ul aria-label="Reviews" className="space-y-2">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-lg bg-slate-50 p-3">
          <b>{r.author}</b> · {r.rating}/5 · {r.text}
        </li>
      ))}
    </ul>
  );
}
`;

const page = (head: string, body: string) => `import { fetchProduct, formatPrice } from "shopverse";
import Reviews from "@/components/Reviews";
${head}
export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await fetchProduct(id);
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <h2 className="font-semibold">Reviews</h2>
${body}
    </article>
  );
}
`;

const goodBody = `      {/* The page is sent as soon as the product is ready; the reviews stream in when they are */}
      <Suspense fallback={<p role="status" className="text-slate-500">Loading reviews…</p>}>
        <Reviews productId={product.id} />
      </Suspense>`;

export const challenge: Challenge = {
  id: "w18-05",
  title: "Stream the slow part",
  difficulty: 3,
  prompt: `<p>The product page shows the product and its reviews. Reviews are slower to load, and right now the whole page waits for them: after clicking a product, nothing changes until both are ready.</p>
<p>Wrap <code>&lt;Reviews /&gt;</code> in React's <code>&lt;Suspense&gt;</code> with a fallback <code>&lt;p role="status"&gt;Loading reviews…&lt;/p&gt;</code>. The product's heading and price then appear as soon as the product is loaded, and the reviews stream in after.</p>`,
  hint: [
    "<code>import { Suspense } from \"react\";</code> then <code>&lt;Suspense fallback={…}&gt;&lt;Reviews productId={product.id} /&gt;&lt;/Suspense&gt;</code>",
    "Suspense around an async Server Component lets Next.js send everything else first and fill that slot in later.",
  ],
  files: {
    "app/products/[id]/page.jsx": page("", "      {/* TODO: don't make the whole page wait for the reviews */}\n      <Reviews productId={product.id} />"),
    "components/Reviews.jsx": reviews,
    "app/products/page.jsx": productLinks,
    "app/layout.jsx": layout,
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products");\n}\n`,
  },
  entry: "app/products/[id]/page.jsx",
  tests: `
test("the product shows first, then its reviews", async () => {
  await renderRoute("/products");
  api.setDelay(400);
  await user.click(screen.getByRole("link", { name: "BassPro Headphones" }));
  expect(await screen.findByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Loading reviews…");
  const reviews = await screen.findByRole("list", { name: "Reviews" });
  expect(within(reviews).getAllByRole("listitem")).toHaveLength(2);
  expect(screen.queryByRole("status")).toBeNull();
});
test("a product without reviews", async () => {
  await renderRoute("/products/12");
  expect(screen.getByText("No reviews yet.")).toBeInTheDocument();
});
test("rendered directly, the page has everything", async () => {
  await renderRoute("/products/1");
  expect(screen.getByText(/Best phone I have owned/)).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "a Suspense boundary",
      files: { "app/products/[id]/page.jsx": page(`import { Suspense } from "react";\n`, goodBody) },
      note: "<code>loading.jsx</code> is a Suspense boundary around a whole page; your own <code>&lt;Suspense&gt;</code> works for any part of it. On a real server the HTML streams: the shell and product first, the reviews' HTML later in the same response.",
    },
  ],
  traps: [
    {
      label: "fetching the reviews in the page, then passing them in",
      files: {
        "app/products/[id]/page.jsx": `import { Suspense } from "react";
import { fetchProduct, fetchReviews, formatPrice } from "shopverse";

function ReviewList({ reviews }) {
  if (reviews.length === 0) return <p className="text-slate-500">No reviews yet.</p>;
  return (
    <ul aria-label="Reviews" className="space-y-2">
      {reviews.map((r) => <li key={r.id}><b>{r.author}</b> · {r.rating}/5 · {r.text}</li>)}
    </ul>
  );
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await fetchProduct(id);
  const reviews = await fetchReviews(id); // the page waits for these too, so Suspense has nothing left to wait for
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <h2 className="font-semibold">Reviews</h2>
      <Suspense fallback={<p role="status">Loading reviews…</p>}>
        <ReviewList reviews={reviews} />
      </Suspense>
    </article>
  );
}
`,
      },
    },
    {
      label: "Suspense around the whole page",
      files: {
        "app/products/[id]/page.jsx": `import { Suspense } from "react";
import { fetchProduct, formatPrice } from "shopverse";
import Reviews from "@/components/Reviews";

async function Product({ id }) {
  const product = await fetchProduct(id);
  return (
    <>
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <Reviews productId={product.id} />
    </>
  );
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  return (
    <Suspense fallback={<p role="status">Loading reviews…</p>}>
      <Product id={id} />
    </Suspense>
  );
}
`,
      },
    },
  ],
};
