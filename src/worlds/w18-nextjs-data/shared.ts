/** Code shared by the World 18 challenges. */

export const layout = `import Link from "next/link";

export const metadata = { title: { template: "%s | ShopVerse", default: "ShopVerse" } };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">
        <header className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
          <Link href="/" className="font-bold">ShopVerse</Link>
          <Link href="/products" className="text-sm">Products</Link>
        </header>
        <main className="p-6">{children}</main>
      </body>
    </html>
  );
}
`;

export const productLinks = `import Link from "next/link";
import { products } from "shopverse";

export default function ProductsPage() {
  return (
    <ul className="divide-y divide-slate-200">
      {products.slice(0, 10).map((p) => (
        <li key={p.id} className="py-2">
          <Link href={"/products/" + p.id} className="text-blue-600 hover:underline">{p.name}</Link>
        </li>
      ))}
    </ul>
  );
}
`;
