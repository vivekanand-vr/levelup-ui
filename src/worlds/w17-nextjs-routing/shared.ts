/** Code shared by the World 17 challenges (a small ShopVerse storefront on the App Router). */

export const rootLayout = (nav = `<nav className="flex gap-4 text-sm">
            <Link href="/products">Products</Link>
            <Link href="/about">About</Link>
          </nav>`) => `import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">
        <header className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
          <Link href="/" className="font-bold">ShopVerse</Link>
          ${nav}
        </header>
        <main className="p-6">{children}</main>
      </body>
    </html>
  );
}
`;

export const homePage = `import Link from "next/link";

export default function HomePage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Welcome to ShopVerse</h1>
      <p className="text-slate-600">Phones, laptops, audio and more.</p>
      <Link href="/products" className="text-blue-600 underline">Browse products</Link>
    </section>
  );
}
`;

export const aboutPage = `export default function AboutPage() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold">About ShopVerse</h1>
      <p className="text-slate-600">A fake store for learning React and Next.js.</p>
    </section>
  );
}
`;

export const productsPage = `import Link from "next/link";
import { formatPrice, products } from "shopverse";

export default function ProductsPage() {
  return (
    <section>
      <h1 className="mb-3 text-2xl font-bold">Products</h1>
      <ul className="divide-y divide-slate-200">
        {products.slice(0, 8).map((p) => (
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

/** An async product page that loads the product from the fake API. */
export const fetchedProductPage = `import { fetchProduct, formatPrice } from "shopverse";

export default async function ProductPage({ params }) {
  const { id } = await params; // params is a promise: await it
  const product = await fetchProduct(id);
  return (
    <article className="space-y-2">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <p className="text-slate-600">{product.description}</p>
    </article>
  );
}
`;
