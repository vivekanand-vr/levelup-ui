import type { Examples } from "../types";

export const examples: Examples = {
  tree: {
    code: `app/
  layout.jsx            ← wraps every page (must render <html> and <body>)
  page.jsx              ← /
  not-found.jsx         ← unknown URLs, and notFound()
  about/
    page.jsx            ← /about
  products/
    page.jsx            ← /products
    [id]/
      page.jsx          ← /products/1, /products/7, …
      loading.jsx       ← shown while that page loads
      error.jsx         ← shown when it throws
  (info)/               ← a route group: not part of the URL
    layout.jsx          ← a layout just for these pages
    help/page.jsx       ← /help
components/
  NavLinks.jsx          ← not a route: any file without a special name`,
    norun: true,
  },
  page: {
    code: `// app/page.jsx: a page is a component, default-exported
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="space-y-3 p-6">
      <h1 className="text-2xl font-bold">Welcome to ShopVerse</h1>
      <Link href="/products" className="text-blue-600 underline">Browse products</Link>
    </main>
  );
}`,
    file: "app/page.jsx",
  },
  layout: {
    code: `// app/layout.jsx: wraps every page; stays mounted while you navigate
import Link from "next/link";

export const metadata = { title: { template: "%s | ShopVerse", default: "ShopVerse" } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">ShopVerse</Link>
          <Link href="/products">Products</Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}`,
    norun: true,
  },
  dynamic: {
    code: `// app/products/[id]/page.jsx
import { notFound } from "next/navigation";
import { products, formatPrice } from "shopverse";

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: products.find((p) => p.id === Number(id))?.name ?? "Not found" };
}

export default async function ProductPage({ params }) {
  const { id } = await params;          // params is a promise; id is a string
  const product = products.find((p) => p.id === Number(id));
  if (!product) notFound();             // renders the nearest not-found.jsx
  return <h1>{product.name} · {formatPrice(product.price)}</h1>;
}`,
    norun: true,
  },
  special: {
    code: `// app/products/[id]/loading.jsx: shown while the page's data loads
export default function Loading() {
  return <p role="status">Loading product…</p>;
}

// app/products/[id]/error.jsx: must be a Client Component
"use client";
export default function Error({ error, reset }) {
  return (
    <div role="alert">
      {error.message} <button onClick={() => reset()}>Try again</button>
    </div>
  );
}`,
    norun: true,
  },
  navigation: {
    code: `"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function Nav() {
  const pathname = usePathname();          // "/products/7"
  const searchParams = useSearchParams();  // ?q=nova → searchParams.get("q")
  const router = useRouter();              // router.push("/cart"), router.back(), router.refresh()
  return <p>You are on {pathname}</p>;
}`,
    norun: true,
  },
  activeLink: {
    code: `"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [{ href: "/", label: "Home" }, { href: "/products", label: "Products" }];

export default function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-4">
      {LINKS.map(({ href, label }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={active ? "font-bold text-blue-600" : ""}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}`,
    norun: true,
  },
};
