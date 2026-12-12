import type { Challenge } from "../../types";
import { fetchedProductPage, productsPage, rootLayout } from "../shared";

const clientPage = `"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchProduct, formatPrice } from "shopverse";

// The World 6 way: render empty, then fetch in the browser
export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  useEffect(() => {
    fetchProduct(id).then(setProduct);
  }, [id]);

  if (!product) return <p>Loading…</p>;
  return (
    <article className="space-y-2">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <p className="text-slate-600">{product.description}</p>
    </article>
  );
}
`;

const loading = `export default function Loading() {
  return (
    <div role="status" className="space-y-2">
      <span className="sr-only">Loading product…</span>
      <div className="h-7 w-64 animate-pulse rounded bg-slate-200" />
      <div className="h-6 w-24 animate-pulse rounded bg-slate-200" />
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w17-05",
  title: "Loading UI",
  difficulty: 2,
  prompt: `<p>The product page fetches in the browser after it appears (a client component with an effect), so the HTML a server sends would contain only <b>Loading…</b>. Make it a Server Component that arrives <b>with</b> its data, and give the wait a proper skeleton:</p>
<ol>
<li>Rewrite <code>app/products/[id]/page.jsx</code> as an <code>async</code> Server Component: remove <code>"use client"</code>, <code>await params</code>, <code>await fetchProduct(id)</code> and render the name (<code>&lt;h1&gt;</code>), price and description.</li>
<li>Write <code>app/products/[id]/loading.jsx</code>: an element with <code>role="status"</code> containing the text <b>Loading product…</b> (a skeleton is welcome).</li>
</ol>
<p>While a product loads after clicking it, the header stays and the skeleton shows in place of the page.</p>`,
  hint: [
    "A Server Component can be <code>async</code>: <code>const product = await fetchProduct(id);</code>, no state or effect needed.",
    "<code>loading.jsx</code> is shown automatically (it becomes a Suspense boundary) while the page in the same folder is loading.",
    "Visually hidden text works too: <code>&lt;span className=\"sr-only\"&gt;Loading product…&lt;/span&gt;</code> next to grey placeholder blocks.",
  ],
  files: {
    "app/products/[id]/page.jsx": clientPage,
    "app/products/[id]/loading.jsx": `// TODO: a skeleton with role="status" and the text "Loading product…"
export default function Loading() {
  return null;
}
`,
    "app/products/page.jsx": productsPage,
    "app/layout.jsx": rootLayout(),
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products");\n}\n`,
  },
  entry: "app/products/[id]/page.jsx",
  tests: `
test("the page arrives with its data", async () => {
  await renderRoute("/products/7");
  expect(screen.getByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(screen.getByText("$149.00")).toBeInTheDocument();
  expect(api.calls("fetchProduct")).toHaveLength(1);
});
test("navigating shows the skeleton, and keeps the header", async () => {
  await renderRoute("/products");
  api.setDelay(300);
  await user.click(screen.getByRole("link", { name: "AirBuds Wireless" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Loading product…");
  expect(screen.getByRole("link", { name: "About" })).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "AirBuds Wireless" })).toBeInTheDocument();
  expect(screen.queryByRole("status")).toBeNull();
});`,
  solutions: [
    {
      label: "async page + loading.jsx",
      files: { "app/products/[id]/page.jsx": fetchedProductPage, "app/products/[id]/loading.jsx": loading },
      note: "The data is fetched where the page is rendered (on the server, in real Next.js), so it arrives in the first HTML: no empty state, no effect, no request waterfall from the browser. <code>loading.jsx</code> is shown instantly on navigation and replaced when the page is ready.",
    },
  ],
  traps: [
    {
      label: "an async page without a loading screen",
      files: { "app/products/[id]/page.jsx": fetchedProductPage },
    },
    {
      label: "a loading screen for a page that still fetches in the browser",
      files: { "app/products/[id]/loading.jsx": loading },
    },
  ],
};
