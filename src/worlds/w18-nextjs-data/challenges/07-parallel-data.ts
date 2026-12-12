import type { Challenge } from "../../types";
import { layout, productLinks } from "../shared";

const page = (loads: string) => `import { fetchProduct, fetchProducts, fetchReviews, formatPrice } from "shopverse";

export default async function ProductPage({ params }) {
  const { id } = await params;
${loads}
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <p>{reviews.length} reviews</p>
      <h2 className="font-semibold">More from ShopVerse</h2>
      <ul aria-label="More products">
        {more.items.filter((p) => p.id !== Number(id)).slice(0, 3).map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </article>
  );
}
`;

const sequential = `  // TODO: these three requests do not depend on each other, but each one waits for the previous
  const product = await fetchProduct(id);
  const reviews = await fetchReviews(id);
  const more = await fetchProducts({ sort: "rating", pageSize: 4 });`;

const parallel = `  // Start all three at once, then wait for them together
  const [product, reviews, more] = await Promise.all([
    fetchProduct(id),
    fetchReviews(id),
    fetchProducts({ sort: "rating", pageSize: 4 }),
  ]);`;

export const challenge: Challenge = {
  id: "w18-07",
  title: "Parallel, not waterfall",
  difficulty: 2,
  prompt: `<p>The product page needs three things: the product, its reviews and the top-rated products. Its code <code>await</code>s them one after another, a <b>waterfall</b>: three round trips in a row, although no request needs another's result.</p>
<p>Start all three at once and wait for them together with <code>Promise.all</code>. With a 300 ms API the page should then take about 300 ms, not 900.</p>`,
  hint: [
    "Calling an async function starts it; <code>await</code> only waits. Call all three first, then wait.",
    "<code>const [product, reviews, more] = await Promise.all([fetchProduct(id), fetchReviews(id), fetchProducts({ sort: \"rating\", pageSize: 4 })]);</code>",
  ],
  files: {
    "app/products/[id]/page.jsx": page(sequential),
    "app/products/page.jsx": productLinks,
    "app/layout.jsx": layout,
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products/1");\n}\n`,
  },
  entry: "app/products/[id]/page.jsx",
  tests: `
test("the page shows the three pieces of data", async () => {
  await renderRoute("/products/1");
  expect(screen.getByRole("heading", { name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByText("2 reviews")).toBeInTheDocument();
  expect(within(screen.getByRole("list", { name: "More products" })).getAllByRole("listitem").length).toBe(3);
});
test("the three requests run at the same time", async () => {
  api.setDelay(300);
  const started = Date.now();
  await renderRoute("/products/7");
  const took = Date.now() - started;
  expect(screen.getByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(api.calls()).toHaveLength(3);
  expect(took).toBeLessThan(650);
});`,
  solutions: [
    {
      label: "Promise.all",
      files: { "app/products/[id]/page.jsx": page(parallel) },
      note: "The page is as slow as its slowest request instead of the sum of all three. When one piece is much slower than the others, combine this with Suspense (the previous challenge) so the fast parts show first.",
    },
    {
      label: "start early, await late",
      files: {
        "app/products/[id]/page.jsx": page(`  const productP = fetchProduct(id); // started, not awaited
  const reviewsP = fetchReviews(id);
  const moreP = fetchProducts({ sort: "rating", pageSize: 4 });
  const product = await productP;
  const reviews = await reviewsP;
  const more = await moreP;`),
      },
      note: "The same idea without <code>Promise.all</code>: keep the promises, await them afterwards. (<code>Promise.all</code> also rejects as soon as one fails, which is usually what you want.)",
    },
  ],
  traps: [
    {
      label: "a waterfall of awaits",
      files: { "app/products/[id]/page.jsx": page(sequential.replace("  // TODO: these three requests do not depend on each other, but each one waits for the previous\n", "")) },
    },
  ],
};
