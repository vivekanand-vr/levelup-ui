import type { Challenge } from "../../types";
import { layout, productLinks } from "../shared";

const page = (extra: string) => `import { notFound } from "next/navigation";
import { formatPrice, products } from "shopverse";

const findProduct = (id) => products.find((p) => p.id === Number(id));

${extra}

export default async function ProductPage({ params }) {
  const product = findProduct((await params).id);
  if (!product) notFound();
  return (
    <article className="space-y-2">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
    </article>
  );
}
`;

const good = `// At build time, Next.js renders one page per returned params object (ids are strings, like in the URL)
export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }) {
  const product = findProduct((await params).id);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description,
  };
}`;

export const challenge: Challenge = {
  id: "w18-06",
  title: "Static params and metadata",
  difficulty: 2,
  prompt: `<p>The catalogue is known in advance, so on a real server Next.js can render every product page at <b>build time</b>. Tell it which pages exist, and give each one a title, in <code>app/products/[id]/page.jsx</code>:</p>
<ul>
<li><code>generateStaticParams()</code> returns one params object per product: <code>[{ id: "1" }, { id: "2" }, …]</code>, with the ids as <b>strings</b>.</li>
<li><code>generateMetadata({ params })</code> returns the product's <code>name</code> as the <code>title</code> and its <code>description</code> as the <code>description</code>; for an unknown id, the title <b>Product not found</b>.</li>
</ul>
<p>The layout's template adds <b> | ShopVerse</b> to the title.</p>`,
  hint: [
    "<code>export function generateStaticParams() { return products.map((p) =&gt; ({ id: String(p.id) })); }</code>",
    "<code>generateMetadata</code> receives the same <code>params</code> promise as the page.",
  ],
  files: {
    "app/products/[id]/page.jsx": page("// TODO: generateStaticParams and generateMetadata"),
    "app/products/page.jsx": productLinks,
    "app/layout.jsx": layout,
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products");\n}\n`,
  },
  entry: "app/products/[id]/page.jsx",
  tests: `
import { generateMetadata, generateStaticParams } from "./app/products/[id]/page";
test("generateStaticParams lists every product, with string ids", () => {
  const all = generateStaticParams();
  expect(all).toHaveLength(24);
  expect(all[0]).toEqual({ id: "1" });
  expect(all[23]).toEqual({ id: "24" });
});
test("generateMetadata gives the name and description", async () => {
  const meta = await generateMetadata({ params: Promise.resolve({ id: "7" }) });
  expect(meta.title).toBe("BassPro Headphones");
  expect(meta.description).toBe("SoundWave basspro headphones from our audio range.");
  expect((await generateMetadata({ params: Promise.resolve({ id: "99" }) })).title).toBe("Product not found");
});
test("the tab title follows the product", async () => {
  document.title = "";
  await renderRoute("/products/3");
  await waitFor(() => expect(document.title).toBe("Pixelite 8 | ShopVerse"));
});`,
  solutions: [
    {
      label: "both functions",
      files: { "app/products/[id]/page.jsx": page(good) },
      note: "In this sandbox every page renders on demand, so <code>generateStaticParams</code> is only checked by the tests. In a real build, it decides which pages become static HTML; others render on their first request (or 404, with <code>export const dynamicParams = false</code>).",
    },
  ],
  traps: [
    {
      label: "numeric ids",
      files: { "app/products/[id]/page.jsx": page(good.replace("({ id: String(p.id) })", "({ id: p.id })")) },
    },
    {
      label: "the same title on every page",
      files: {
        "app/products/[id]/page.jsx": page(`export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }));
}

export const metadata = { title: "Product", description: "A ShopVerse product" };`),
      },
    },
  ],
};
