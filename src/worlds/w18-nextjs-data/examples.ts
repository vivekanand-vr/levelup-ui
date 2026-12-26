import type { Examples } from "../types";

export const examples: Examples = {
  asyncPage: {
    code: `// app/page.jsx: a Server Component can be async and load its data directly
import { fetchProducts, formatPrice } from "shopverse";

export default async function AudioPage() {
  const { items } = await fetchProducts({ category: "Audio" });
  return (
    <ul className="space-y-1 p-6">
      {items.map((p) => (
        <li key={p.id}>{p.name} · {formatPrice(p.price)}</li>
      ))}
    </ul>
  );
}`,
    file: "app/page.jsx",
  },
  island: {
    code: `// components/LikeButton.jsx: the interactive part, and only that, is a Client Component
"use client";
import { useState } from "react";

export default function LikeButton({ name }) {
  const [liked, setLiked] = useState(false);
  return <button aria-pressed={liked} onClick={() => setLiked(!liked)}>{liked ? "♥" : "♡"} {name}</button>;
}

// app/page.jsx: stays a Server Component, renders the island with plain-data props
import { fetchProducts } from "shopverse";
import LikeButton from "@/components/LikeButton";

export default async function Page() {
  const { items } = await fetchProducts({ category: "Phones" });
  return items.map((p) => <LikeButton key={p.id} name={p.name} />);
}`,
    norun: true,
  },
  hookError: {
    code: `// ✗ A Server Component with a hook
import { useState } from "react";

export default function Page() {
  const [count, setCount] = useState(0);
  // → useState only works in Client Components. "Page" in app/page.jsx is a Server Component…
}

// ✗ A function passed from a Server Component to a Client Component (or a DOM element)
export default function Page() {
  return <QuantityPicker onChange={(q) => console.log(q)} />;
  // → Functions cannot be passed to Client Components unless they are Server Actions…
}`,
    norun: true,
  },
  suspense: {
    code: `import { Suspense } from "react";

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await fetchProduct(id);        // the page waits for this…
  return (
    <>
      <h1>{product.name}</h1>
      <Suspense fallback={<p>Loading reviews…</p>}>
        <Reviews productId={id} />               {/* …but not for this: it streams in later */}
      </Suspense>
    </>
  );
}

async function Reviews({ productId }) {
  const reviews = await fetchReviews(productId);
  return <ul>{reviews.map((r) => <li key={r.id}>{r.text}</li>)}</ul>;
}`,
    norun: true,
  },
  parallel: {
    code: `// ✗ A waterfall: each request waits for the previous one
const product = await fetchProduct(id);
const reviews = await fetchReviews(id);

// ✓ In parallel: start both, then wait for both
const [product, reviews] = await Promise.all([fetchProduct(id), fetchReviews(id)]);`,
    norun: true,
  },
  cached: {
    code: `// lib/products.js: the result is shared by every visitor for about an hour
import { cacheLife, cacheTag } from "next/cache";

export async function getProducts(category) {
  "use cache";                 // the arguments are part of the cache key
  cacheLife("hours");
  cacheTag("products");        // a Server Action can call updateTag("products") after a change
  return db.products.findMany({ where: { category } });
}`,
    norun: true,
  },
  staticParams: {
    code: `// app/products/[id]/page.jsx
// Which [id] pages exist: Next.js renders them to static HTML at build time
export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }));
}

// The page's <title> and <meta name="description">, from its own data
export async function generateMetadata({ params }) {
  const product = await fetchProduct((await params).id);
  return { title: product.name, description: product.description };
}`,
    norun: true,
  },
};
