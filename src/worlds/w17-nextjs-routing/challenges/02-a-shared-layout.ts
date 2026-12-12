import type { Challenge } from "../../types";
import { aboutPage, homePage, productsPage } from "../shared";

const layout = (header: string, main: string) => `import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">
${header}
${main}
        <footer className="border-t border-slate-200 px-6 py-3 text-sm text-slate-500">© ShopVerse</footer>
      </body>
    </html>
  );
}
`;

const goodHeader = `        <header className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
          <Link href="/" className="font-bold">ShopVerse</Link>
          <nav className="flex gap-4 text-sm">
            <Link href="/products">Products</Link>
            <Link href="/about">About</Link>
          </nav>
        </header>`;
const goodMain = `        <main className="p-6">{children}</main>`;

export const challenge: Challenge = {
  id: "w17-02",
  title: "A shared layout",
  difficulty: 1,
  prompt: `<p><code>app/layout.jsx</code> is the <b>root layout</b>: it wraps every page, and stays on screen while you move between them. Right now it shows only a footer, and no page at all.</p>
<p>Finish it:</p>
<ul>
<li>A header with a link <b>ShopVerse</b> to <code>/</code>, and a <code>&lt;nav&gt;</code> with <b>Products</b> (<code>/products</code>) and <b>About</b> (<code>/about</code>). Use <code>Link</code> from <code>next/link</code>.</li>
<li>The current page: render <code>{children}</code> inside a <code>&lt;main&gt;</code>, above the footer.</li>
</ul>`,
  hint: [
    "The layout receives the page as <code>children</code>. A layout without <code>{children}</code> shows no page.",
    "<code>import Link from \"next/link\";</code> then <code>&lt;Link href=\"/products\"&gt;Products&lt;/Link&gt;</code>.",
    "A plain <code>&lt;a href&gt;</code> reloads the whole page (and in this sandbox, goes nowhere); <code>Link</code> navigates on the client.",
  ],
  files: {
    "app/layout.jsx": layout("        {/* TODO: a header with links to /, /products and /about */}", "        {/* TODO: the page */}"),
    "app/page.jsx": homePage,
    "app/products/page.jsx": productsPage,
    "app/about/page.jsx": aboutPage,
  },
  entry: "app/page.jsx",
  tests: `
const nav = () => within(screen.getByRole("navigation"));
test("every page is shown inside the layout", async () => {
  for (const [path, heading] of [["/", "Welcome to ShopVerse"], ["/products", "Products"], ["/about", "About ShopVerse"]]) {
    const view = await renderRoute(path);
    expect(within(screen.getByRole("main")).getByRole("heading", { name: heading })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ShopVerse" })).toHaveAttribute("href", "/");
    expect(screen.getAllByText("© ShopVerse")).toHaveLength(1);
    view.unmount();
  }
});
test("the nav links navigate on the client", async () => {
  const { router } = await renderRoute("/");
  await user.click(nav().getByRole("link", { name: "Products" }));
  expect(await screen.findByRole("heading", { name: "Products" })).toBeInTheDocument();
  expect(router.pathname).toBe("/products");
  await user.click(nav().getByRole("link", { name: "About" }));
  expect(await screen.findByRole("heading", { name: "About ShopVerse" })).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "ShopVerse" }));
  expect(await screen.findByRole("heading", { name: "Welcome to ShopVerse" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "header, main, footer",
      files: { "app/layout.jsx": layout(goodHeader, goodMain) },
      note: "Because the layout stays mounted, the header is not re-rendered or re-created when you navigate: only <code>children</code> changes. Next.js also requires the root layout to render <code>&lt;html&gt;</code> and <code>&lt;body&gt;</code>.",
    },
  ],
  traps: [
    {
      label: "plain <a> links",
      files: { "app/layout.jsx": layout(goodHeader.replace(/<Link /g, "<a ").replace(/<\/Link>/g, "</a>"), goodMain) },
    },
    {
      label: "no {children}",
      files: { "app/layout.jsx": layout(goodHeader, `        <main className="p-6" />`) },
    },
  ],
};
