import type { Challenge } from "../../types";
import { homePage, productsPage, rootLayout } from "../shared";

const layoutWith = (metadata: string) => rootLayout().replace(`import Link from "next/link";\n`, `import Link from "next/link";\n\n${metadata}\n`);

const productPage = (meta: string) => `import { notFound } from "next/navigation";
import { formatPrice, products } from "shopverse";

const findProduct = (id) => products.find((p) => p.id === Number(id));

${meta}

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
const goodGenerate = `export async function generateMetadata({ params }) {
  const product = findProduct((await params).id);
  return { title: product ? product.name : "Product not found" };
}`;

const productsWith = (meta: string) => productsPage.replace(`import { formatPrice, products } from "shopverse";\n`, `import { formatPrice, products } from "shopverse";\n\n${meta}\n`);

export const challenge: Challenge = {
  id: "w17-09",
  title: "Page titles with metadata",
  difficulty: 2,
  prompt: `<p>Every tab says <b>ShopVerse</b>. Give each page its own title with the Metadata API (the preview sets <code>document.title</code>):</p>
<ul>
<li><code>app/layout.jsx</code>: a title <b>template</b> <code>"%s | ShopVerse"</code> for the pages below it, and <b>ShopVerse</b> as the default (the home page has no title of its own).</li>
<li><code>app/products/page.jsx</code>: the static title <b>Products</b>, so the tab reads <b>Products | ShopVerse</b>.</li>
<li><code>app/products/[id]/page.jsx</code>: the product's name, computed by <code>generateMetadata</code> (<b>BassPro Headphones | ShopVerse</b>), and <b>Product not found</b> for an unknown id.</li>
</ul>`,
  hint: [
    "Static metadata is an exported object: <code>export const metadata = { title: \"Products\" };</code>",
    "In the layout: <code>export const metadata = { title: { template: \"%s | ShopVerse\", default: \"ShopVerse\" } };</code>",
    "Dynamic metadata is an exported async function that receives the page's props: <code>export async function generateMetadata({ params }) { … return { title }; }</code>",
  ],
  files: {
    "app/layout.jsx": layoutWith(`export const metadata = { title: "ShopVerse" }; // TODO: a template for the pages below`),
    "app/products/page.jsx": productsWith("// TODO: the title Products"),
    "app/products/[id]/page.jsx": productPage("// TODO: generateMetadata with the product's name"),
    "app/page.jsx": homePage,
  },
  entry: "app/layout.jsx",
  tests: `
const title = (t) => waitFor(() => expect(document.title).toBe(t));
test("the home page uses the default title", async () => {
  document.title = "";
  await renderRoute("/");
  await title("ShopVerse");
});
test("the products page", async () => {
  document.title = "";
  await renderRoute("/products");
  await title("Products | ShopVerse");
});
test("a product page uses the product's name", async () => {
  document.title = "";
  await renderRoute("/products/7");
  await title("BassPro Headphones | ShopVerse");
});
test("the title follows navigation", async () => {
  document.title = "";
  await renderRoute("/products");
  await user.click(screen.getByRole("link", { name: "Pixelite 8" }));
  await title("Pixelite 8 | ShopVerse");
});
test("an unknown product", async () => {
  document.title = "";
  await renderRoute("/products/99");
  await title("Product not found | ShopVerse");
});`,
  solutions: [
    {
      label: "a template, static and generated titles",
      files: {
        "app/layout.jsx": layoutWith(`export const metadata = {
  title: { template: "%s | ShopVerse", default: "ShopVerse" },
  description: "Phones, laptops, audio and more.",
};`),
        "app/products/page.jsx": productsWith(`export const metadata = { title: "Products" };`),
        "app/products/[id]/page.jsx": productPage(goodGenerate),
      },
      note: "Metadata is only read from Server Components (layouts and pages). <code>generateMetadata</code> can fetch the same data as the page; in real Next.js the request is de-duplicated, so the product is loaded once.",
    },
  ],
  traps: [
    {
      label: "no template in the layout",
      files: {
        "app/products/page.jsx": productsWith(`export const metadata = { title: "Products" };`),
        "app/products/[id]/page.jsx": productPage(goodGenerate),
      },
    },
    {
      label: "a fixed title on every product",
      files: {
        "app/layout.jsx": layoutWith(`export const metadata = { title: { template: "%s | ShopVerse", default: "ShopVerse" } };`),
        "app/products/page.jsx": productsWith(`export const metadata = { title: "Products" };`),
        "app/products/[id]/page.jsx": productPage(`export const metadata = { title: "Product" };`),
      },
    },
  ],
};
