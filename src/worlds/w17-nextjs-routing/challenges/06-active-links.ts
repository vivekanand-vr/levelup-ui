import type { Challenge } from "../../types";
import { aboutPage, fetchedProductPage, homePage, productsPage, rootLayout } from "../shared";

const navLinks = (head: string, isActive: string) => `${head}import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
];

export default function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-4 text-sm">
      {LINKS.map(({ href, label }) => {
        const active = ${isActive};
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={active ? "font-semibold text-blue-600" : "text-slate-600 hover:text-slate-900"}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
`;

const goodActive = `href === "/" ? pathname === "/" : pathname.startsWith(href)`;

export const challenge: Challenge = {
  id: "w17-06",
  title: "Active links with usePathname",
  difficulty: 2,
  prompt: `<p>The header should show where you are. <code>components/NavLinks.jsx</code> reads the current path with <code>usePathname()</code> and marks the active link with <code>aria-current="page"</code> (and a bold blue style).</p>
<p>Open the preview: it fails with an error. <code>usePathname</code> is a hook, and hooks only work in <b>Client Components</b>. Fix the component:</p>
<ul>
<li>Make <code>NavLinks</code> a Client Component.</li>
<li><b>Home</b> is active only on <code>/</code>. <b>Products</b> is active on <code>/products</code> <i>and</i> on every product page (<code>/products/7</code>). <b>About</b> on <code>/about</code>.</li>
</ul>
<p>The layout stays a Server Component: it just renders <code>&lt;NavLinks /&gt;</code>.</p>`,
  hint: [
    "Add <code>\"use client\";</code> as the very first line of <code>components/NavLinks.jsx</code>.",
    "<code>pathname.startsWith(\"/products\")</code> covers the product pages too.",
    "Every path starts with <code>/</code>, so <b>Home</b> needs an exact comparison.",
  ],
  files: {
    "components/NavLinks.jsx": navLinks("", "pathname === href // TODO: product pages count as Products"),
    "app/layout.jsx": rootLayout("<NavLinks />").replace(`import Link from "next/link";`, `import Link from "next/link";\nimport NavLinks from "@/components/NavLinks";`),
    "app/page.jsx": homePage,
    "app/products/page.jsx": productsPage,
    "app/products/[id]/page.jsx": fetchedProductPage,
    "app/about/page.jsx": aboutPage,
  },
  entry: "app/page.jsx",
  tests: `
const current = () => within(screen.getByRole("navigation")).getAllByRole("link").filter((l) => l.getAttribute("aria-current") === "page").map((l) => l.textContent);
test("Home is active on /", async () => {
  await renderRoute("/");
  expect(current()).toEqual(["Home"]);
  expect(within(screen.getByRole("navigation")).getByRole("link", { name: "Home" })).toHaveClass("font-semibold");
});
test("Products is active on the list and on product pages", async () => {
  const view = await renderRoute("/products");
  expect(current()).toEqual(["Products"]);
  view.unmount();
  await renderRoute("/products/7");
  expect(current()).toEqual(["Products"]);
});
test("the active link follows navigation", async () => {
  await renderRoute("/");
  await user.click(within(screen.getByRole("navigation")).getByRole("link", { name: "About" }));
  await screen.findByRole("heading", { name: "About ShopVerse" });
  expect(current()).toEqual(["About"]);
});`,
  solutions: [
    {
      label: '"use client" and startsWith',
      files: { "components/NavLinks.jsx": navLinks(`"use client";\n\n`, goodActive) },
      note: "Only the part that needs the browser (the current path) is a Client Component; the layout around it stays on the server. Keep client components small and push them down to the leaves.",
    },
  ],
  traps: [
    {
      label: "exact matches only",
      files: { "components/NavLinks.jsx": navLinks(`"use client";\n\n`, "pathname === href") },
    },
    {
      label: "startsWith for Home too",
      files: { "components/NavLinks.jsx": navLinks(`"use client";\n\n`, "pathname.startsWith(href)") },
    },
  ],
};
