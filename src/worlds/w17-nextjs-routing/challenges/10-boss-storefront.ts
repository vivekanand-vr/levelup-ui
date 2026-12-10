import type { Challenge } from "../../types";

const rootLayout = `export const metadata = { title: { template: "%s | ShopVerse", default: "ShopVerse" } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">{children}</body>
    </html>
  );
}
`;

const navLinks = `"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLinks() {
  const pathname = usePathname();
  const link = (href, label) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={active ? "font-semibold text-blue-600" : "text-slate-600"}>
        {label}
      </Link>
    );
  };
  return (
    <nav className="flex gap-4 text-sm">
      {link("/", "Home")}
      {link("/products", "Products")}
      {link("/about", "About")}
    </nav>
  );
}
`;

const shopLayout = `import NavLinks from "@/components/NavLinks";

export default function ShopLayout({ children }) {
  return (
    <>
      <header className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
        <b>ShopVerse</b>
        <NavLinks />
      </header>
      <main className="p-6">{children}</main>
    </>
  );
}
`;

const infoLayout = `import Link from "next/link";

// The (info) group has its own, quieter layout: no shop navigation
export default function InfoLayout({ children }) {
  return (
    <div className="mx-auto max-w-xl space-y-4 p-6">
      <Link href="/" className="text-sm text-blue-600 underline">Back to the shop</Link>
      {children}
    </div>
  );
}
`;

const productsList = `import Link from "next/link";
import { categories, formatPrice, products } from "shopverse";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }) {
  const { category } = await searchParams;
  const list = category ? products.filter((p) => p.category === category) : products;
  const filter = (label, value) => (
    <Link
      key={label}
      href={value ? "/products?category=" + encodeURIComponent(value) : "/products"}
      aria-current={category === value ? "page" : undefined}
      className={"rounded-full border px-3 py-1 text-sm " + (category === value ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300")}
    >
      {label}
    </Link>
  );
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">{category || "All products"}</h1>
      <nav aria-label="Categories" className="flex flex-wrap gap-2">
        {filter("All", undefined)}
        {categories.map((c) => filter(c, c))}
      </nav>
      <ul aria-label="Products" className="divide-y divide-slate-200">
        {list.map((p) => (
          <li key={p.id} className="flex justify-between py-2">
            <Link href={"/products/" + p.id} className="text-blue-600 hover:underline">{p.name}</Link>
            <span className="text-slate-500">{formatPrice(p.price)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
`;

const productPage = `import { notFound } from "next/navigation";
import { fetchProduct, formatPrice } from "shopverse";

// fetchProduct rejects for an unknown id: turn that into a 404
async function load(id) {
  try {
    return await fetchProduct(id);
  } catch {
    notFound();
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    return { title: (await fetchProduct(id)).name };
  } catch {
    return { title: "Product not found" };
  }
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await load(id);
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
    </div>
  );
}
`;

const productNotFound = `import Link from "next/link";

export default function ProductNotFound() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold">Product not found</h1>
      <Link href="/products" className="text-blue-600 underline">Back to products</Link>
    </section>
  );
}
`;

const todo = (what: string) => `// TODO: ${what}\nexport default function Todo() {\n  return null;\n}\n`;

export const challenge: Challenge = {
  id: "w17-10",
  title: "BOSS: The storefront",
  difficulty: 4,
  prompt: `<p>Build the ShopVerse storefront from everything in this world. The app uses two <b>route groups</b>: folders in parentheses that organise routes and give them different layouts <b>without</b> appearing in the URL.</p>
<ul>
<li><code>app/(shop)/layout.jsx</code>: a header with <b>ShopVerse</b> and <code>&lt;NavLinks /&gt;</code> (ready in <code>components/</code>), and the page in a <code>&lt;main&gt;</code>. <code>app/(info)/layout.jsx</code> is done: it has no shop navigation.</li>
<li><code>/products</code> (<code>app/(shop)/products/page.jsx</code>): category filter links in a <code>&lt;nav aria-label="Categories"&gt;</code>: <b>All</b> (<code>/products</code>) and one per category (<code>/products?category=Audio</code>), the active one with <code>aria-current="page"</code>. The heading is the category, or <b>All products</b>. The products are links in a <code>&lt;ul aria-label="Products"&gt;</code>. Title: <b>Products | ShopVerse</b>.</li>
<li><code>/products/[id]</code>: an async page with <code>fetchProduct</code>: name (<code>&lt;h1&gt;</code>), price and description; the title is the product name. An unknown id shows <b>Product not found</b> (with a <b>Back to products</b> link) through <code>notFound()</code>. While loading, a <code>role="status"</code> <b>Loading product…</b>.</li>
</ul>`,
  hint: [
    "Route groups: <code>app/(shop)/products/page.jsx</code> is still <b>/products</b>; the group's <code>layout.jsx</code> wraps only its own routes.",
    "Category links: <code>const { category } = await searchParams;</code>, and <code>href={\"/products?category=\" + encodeURIComponent(c)}</code>.",
    "<code>fetchProduct</code> rejects for an unknown id: catch it and call <code>notFound()</code>.",
  ],
  files: {
    "app/(shop)/layout.jsx": todo("the shop layout: header with ShopVerse and <NavLinks />, then the page in <main>"),
    "app/(shop)/products/page.jsx": todo("category filters and the product list"),
    "app/(shop)/products/[id]/page.jsx": todo("the product page, with generateMetadata and notFound()"),
    "app/(shop)/products/[id]/loading.jsx": todo("the loading skeleton"),
    "app/(shop)/products/[id]/not-found.jsx": todo("Product not found, with a link back"),
    "app/(shop)/page.jsx": `import Link from "next/link";

export default function HomePage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Welcome to ShopVerse</h1>
      <Link href="/products" className="text-blue-600 underline">Browse products</Link>
    </section>
  );
}
`,
    "app/(info)/layout.jsx": infoLayout,
    "app/(info)/about/page.jsx": `export const metadata = { title: "About" };

export default function AboutPage() {
  return <h1 className="text-2xl font-bold">About ShopVerse</h1>;
}
`,
    "components/NavLinks.jsx": navLinks,
    "app/layout.jsx": rootLayout,
  },
  entry: "app/(shop)/page.jsx",
  tests: `
const products = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("link").map((l) => l.textContent);
const categories = () => within(screen.getByRole("navigation", { name: "Categories" }));
test("the shop layout wraps the shop pages", async () => {
  await renderRoute("/");
  expect(screen.getByRole("heading", { name: "Welcome to ShopVerse" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  expect(within(screen.getByRole("main")).getByRole("heading", { name: "Welcome to ShopVerse" })).toBeInTheDocument();
});
test("/about uses the info layout", async () => {
  await renderRoute("/about");
  expect(screen.getByRole("heading", { name: "About ShopVerse" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Back to the shop" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Products" })).toBeNull();
  await waitFor(() => expect(document.title).toBe("About | ShopVerse"));
});
test("the product list and its category filters", async () => {
  const { router } = await renderRoute("/products");
  expect(screen.getByRole("heading", { name: "All products" })).toBeInTheDocument();
  expect(products()).toHaveLength(24);
  expect(categories().getByRole("link", { name: "All" })).toHaveAttribute("aria-current", "page");
  await waitFor(() => expect(document.title).toBe("Products | ShopVerse"));
  await user.click(categories().getByRole("link", { name: "Books" }));
  expect(await screen.findByRole("heading", { name: "Books" })).toBeInTheDocument();
  expect(products()).toEqual(["SQL for Beginners", "The Art of Cooking"]);
  expect(router.search).toBe("?category=Books");
  expect(categories().getByRole("link", { name: "Books" })).toHaveAttribute("aria-current", "page");
});
test("a product page, with loading and title", async () => {
  await renderRoute("/products?category=Audio");
  api.setDelay(300);
  await user.click(screen.getByRole("link", { name: "StudioMax Speakers" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Loading product…");
  expect(await screen.findByRole("heading", { name: "StudioMax Speakers" })).toBeInTheDocument();
  expect(screen.getByText("$329.00")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Products" })).toHaveAttribute("aria-current", "page");
  await waitFor(() => expect(document.title).toBe("StudioMax Speakers | ShopVerse"));
});
test("an unknown product", async () => {
  await renderRoute("/products/404");
  expect(screen.getByRole("heading", { name: "Product not found" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Back to products" })).toHaveAttribute("href", "/products");
  expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "the full storefront",
      files: {
        "app/(shop)/layout.jsx": shopLayout,
        "app/(shop)/products/page.jsx": productsList,
        "app/(shop)/products/[id]/page.jsx": productPage,
        "app/(shop)/products/[id]/loading.jsx": loading,
        "app/(shop)/products/[id]/not-found.jsx": productNotFound,
      },
      note: "Count the client code: one small <code>NavLinks</code>. Everything else (the filters, the list, the product page) is Server Components and links. The URL holds the state, the server renders it, and the special files handle the in-between moments.",
    },
  ],
  traps: [
    {
      label: "the shop layout loses the page",
      files: {
        "app/(shop)/layout.jsx": shopLayout.replace(`<main className="p-6">{children}</main>`, `<main className="p-6" />`),
        "app/(shop)/products/page.jsx": productsList,
        "app/(shop)/products/[id]/page.jsx": productPage,
        "app/(shop)/products/[id]/loading.jsx": loading,
        "app/(shop)/products/[id]/not-found.jsx": productNotFound,
      },
    },
    {
      label: "an unknown product crashes instead of showing 404",
      files: {
        "app/(shop)/layout.jsx": shopLayout,
        "app/(shop)/products/page.jsx": productsList,
        "app/(shop)/products/[id]/page.jsx": productPage.replace("const product = await load(id);", "const product = await fetchProduct(id);"),
        "app/(shop)/products/[id]/loading.jsx": loading,
        "app/(shop)/products/[id]/not-found.jsx": productNotFound,
      },
    },
  ],
};
