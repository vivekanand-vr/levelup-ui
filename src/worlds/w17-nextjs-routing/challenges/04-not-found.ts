import type { Challenge } from "../../types";
import { productsPage, rootLayout } from "../shared";

const page = (missing: string) => `import { notFound } from "next/navigation";
import { formatPrice, products } from "shopverse";

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = products.find((p) => p.id === Number(id));
  ${missing}
  return (
    <article className="space-y-2">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
    </article>
  );
}
`;

const notFoundPage = `import Link from "next/link";

export default function ProductNotFound() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold">Product not found</h1>
      <p className="text-slate-600">It may have been removed from the catalogue.</p>
      <Link href="/products" className="text-blue-600 underline">Back to products</Link>
    </section>
  );
}
`;

export const challenge: Challenge = {
  id: "w17-04",
  title: "Not found",
  difficulty: 2,
  prompt: `<p>Visit <b>/products/99</b>: the page crashes, because there is no product 99. Show a proper "not found" screen instead:</p>
<ol>
<li>In the product page, call <code>notFound()</code> from <code>next/navigation</code> when the product does not exist.</li>
<li>Write <code>app/products/[id]/not-found.jsx</code>: a heading <b>Product not found</b> and a link <b>Back to products</b> to <code>/products</code>.</li>
</ol>
<p>Addresses that match no route at all (<b>/nowhere</b>) already show the root <code>app/not-found.jsx</code>, <b>Page not found</b>. Both appear inside the root layout.</p>`,
  hint: [
    "<code>if (!product) notFound();</code>: it throws, so nothing after it runs.",
    "<code>notFound()</code> renders the nearest <code>not-found.jsx</code> above the page, so a file in <code>app/products/[id]/</code> wins over <code>app/not-found.jsx</code>.",
  ],
  files: {
    "app/products/[id]/page.jsx": page("// TODO: notFound() when there is no such product"),
    "app/products/[id]/not-found.jsx": `// TODO: a "Product not found" screen with a link back to /products
export default function ProductNotFound() {
  return null;
}
`,
    "app/not-found.jsx": `export default function NotFound() {
  return <h1 className="text-2xl font-bold">Page not found</h1>;
}
`,
    "app/products/page.jsx": productsPage,
    "app/layout.jsx": rootLayout(),
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products");\n}\n`,
  },
  entry: "app/products/[id]/page.jsx",
  tests: `
test("an unknown product shows the product not-found screen, inside the layout", async () => {
  await renderRoute("/products/99");
  expect(screen.getByRole("heading", { name: "Product not found" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "About" })).toBeInTheDocument();
});
test("Back to products works", async () => {
  const { router } = await renderRoute("/products/abc");
  await user.click(screen.getByRole("link", { name: "Back to products" }));
  expect(await screen.findByRole("heading", { name: "Products" })).toBeInTheDocument();
  expect(router.pathname).toBe("/products");
});
test("real products still show", async () => {
  await renderRoute("/products/2");
  expect(screen.getByRole("heading", { name: "Nova X1 Pro" })).toBeInTheDocument();
});
test("an unknown URL shows the root not-found page", async () => {
  await renderRoute("/nowhere");
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Product not found" })).toBeNull();
});`,
  solutions: [
    {
      label: "notFound() and a not-found.jsx",
      files: {
        "app/products/[id]/page.jsx": page("if (!product) notFound();"),
        "app/products/[id]/not-found.jsx": notFoundPage,
      },
      note: "<code>notFound()</code> works like <code>throw</code>: it stops the page and Next.js renders the closest <code>not-found.jsx</code>. That is better for users and search engines than an empty page: the response carries a <code>noindex</code> tag, and a 404 status unless a <code>loading.jsx</code> has already started streaming the response (then the status line is already sent as 200).",
    },
  ],
  traps: [
    {
      label: "returning nothing instead",
      files: { "app/products/[id]/page.jsx": page("if (!product) return null;"), "app/products/[id]/not-found.jsx": notFoundPage },
    },
    {
      label: "notFound without calling it",
      files: { "app/products/[id]/page.jsx": page("if (!product) notFound;"), "app/products/[id]/not-found.jsx": notFoundPage },
    },
  ],
};
