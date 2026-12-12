import type { Challenge } from "../../types";
import { productsPage, rootLayout } from "../shared";

const page = (find: string) => `import { formatPrice, products } from "shopverse";

export default async function ProductPage({ params }) {
  const { id } = await params;
  ${find}
  return (
    <article className="space-y-2">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <p className="text-slate-600">Category: {product.category}</p>
    </article>
  );
}
`;

export const challenge: Challenge = {
  id: "w17-03",
  title: "Dynamic product pages",
  difficulty: 2,
  prompt: `<p>One page file can serve every product: a folder named <code>[id]</code> is a <b>dynamic segment</b>, so <code>app/products/[id]/page.jsx</code> handles <b>/products/1</b>, <b>/products/7</b> and so on.</p>
<p>Write that page. It receives <code>params</code>, a <b>promise</b> of <code>{ id }</code>: <code>await</code> it, find the product in <code>products</code> from <code>"shopverse"</code>, and show:</p>
<ul>
<li>the name in an <code>&lt;h1&gt;</code>, the price (<b>$149.00</b>) and <b>Category: Audio</b>.</li>
</ul>
<p>The products list (<code>app/products/page.jsx</code>) already links to each product.</p>`,
  hint: [
    "Make the page <code>async</code>, then <code>const { id } = await params;</code>",
    "URL parts are always <b>strings</b>: <code>\"7\"</code>, not <code>7</code>. Compare with <code>Number(id)</code>.",
    "<code>const product = products.find((p) =&gt; p.id === Number(id));</code>",
  ],
  files: {
    "app/products/[id]/page.jsx": `import { formatPrice, products } from "shopverse";

// TODO: an async page that awaits params, finds the product and shows it
export default function ProductPage() {
  return <h1 className="text-2xl font-bold">A product</h1>;
}
`,
    "app/products/page.jsx": productsPage,
    "app/layout.jsx": rootLayout(),
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products");\n}\n`,
  },
  entry: "app/products/[id]/page.jsx",
  tests: `
test("/products/7 shows that product", async () => {
  await renderRoute("/products/7");
  expect(screen.getByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(screen.getByText("$149.00")).toBeInTheDocument();
  expect(screen.getByText("Category: Audio")).toBeInTheDocument();
});
test("every id gets its own product", async () => {
  await renderRoute("/products/12");
  expect(screen.getByRole("heading", { name: "Wireless Mouse" })).toBeInTheDocument();
  expect(screen.getByText("Category: Accessories")).toBeInTheDocument();
});
test("the list links to the product pages", async () => {
  const { router } = await renderRoute("/products");
  await user.click(screen.getByRole("link", { name: "Pixelite 8" }));
  expect(await screen.findByRole("heading", { name: "Pixelite 8" })).toBeInTheDocument();
  expect(router.pathname).toBe("/products/3");
});`,
  solutions: [
    {
      label: "await params, then find",
      files: { "app/products/[id]/page.jsx": page("const product = products.find((p) => p.id === Number(id));") },
      ts: {
        "app/products/[id]/page.tsx": `import { formatPrice, products } from "shopverse";

type Product = { id: number; name: string; price: number; category: string };

// The type of params follows the folder name: [id] → { id: string }
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = (products as Product[]).find((p) => p.id === Number(id))!;
  return (
    <article className="space-y-2">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <p className="text-slate-600">Category: {product.category}</p>
    </article>
  );
}
`,
      },
      note: "Since Next.js 15, <code>params</code> and <code>searchParams</code> are promises, so a page can start rendering before they are known. Server Components can simply <code>await</code> them; client components use <code>React.use(params)</code> or <code>useParams()</code>.",
    },
  ],
  traps: [
    {
      label: "comparing a string with a number",
      files: { "app/products/[id]/page.jsx": page("const product = products.find((p) => p.id === id);") },
    },
    {
      label: "always the first product",
      files: { "app/products/[id]/page.jsx": page("const product = products[0];") },
    },
  ],
};
