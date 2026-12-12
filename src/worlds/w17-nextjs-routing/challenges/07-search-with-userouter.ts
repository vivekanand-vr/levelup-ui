import type { Challenge } from "../../types";
import { homePage, rootLayout } from "../shared";

const searchBox = (submit: string) => `"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    ${submit}
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="ml-auto">
      <input
        aria-label="Search products"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search…"
        className="rounded-lg border border-slate-300 px-3 py-1 text-sm"
      />
    </form>
  );
}
`;
const goodSubmit = `const query = q.trim();
    router.push(query ? "/products?q=" + encodeURIComponent(query) : "/products");`;

const productsPage = (filter: string) => `import Link from "next/link";
import { products } from "shopverse";

export default async function ProductsPage({ searchParams }) {
  ${filter}
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Products</h1>
      {q && <p className="text-slate-600">{list.length} results for "{q}"</p>}
      <ul className="divide-y divide-slate-200">
        {list.map((p) => (
          <li key={p.id} className="py-2">
            <Link href={"/products/" + p.id} className="text-blue-600 hover:underline">{p.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
`;
const goodFilter = `const { q = "" } = await searchParams;
  const list = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));`;

export const challenge: Challenge = {
  id: "w17-07",
  title: "Search with the URL",
  difficulty: 2,
  prompt: `<p>Put the search in the URL (<b>/products?q=nova</b>), so a search can be shared, bookmarked and opened from the back button.</p>
<ol>
<li><code>components/SearchBox.jsx</code> (a Client Component in the header): on submit, navigate with <code>useRouter().push</code> to <code>/products?q=<i>text</i></code> (trimmed and URL-encoded), or to <code>/products</code> when the box is empty.</li>
<li><code>app/products/page.jsx</code>: read <code>q</code> from the <code>searchParams</code> prop (a promise, like <code>params</code>), and list only the products whose name contains it, ignoring case. With a <code>q</code>, show <b>2 results for "nova"</b> above the list.</li>
</ol>`,
  hint: [
    "<code>router.push(\"/products?q=\" + encodeURIComponent(query))</code>",
    "<code>const { q = \"\" } = await searchParams;</code> gives an empty string when there is no <code>?q=</code>.",
    "<code>p.name.toLowerCase().includes(q.toLowerCase())</code>",
  ],
  files: {
    "components/SearchBox.jsx": searchBox("// TODO: go to /products?q=… with useRouter"),
    "app/products/page.jsx": productsPage(`// TODO: read q from searchParams and filter the products
  const q = "";
  const list = products;`),
    "app/layout.jsx": rootLayout(`<nav className="flex gap-4 text-sm">
            <Link href="/products">Products</Link>
          </nav>
          <SearchBox />`).replace(`import Link from "next/link";`, `import Link from "next/link";\nimport SearchBox from "@/components/SearchBox";`),
    "app/page.jsx": homePage,
  },
  entry: "app/products/page.jsx",
  tests: `
const items = () => screen.queryAllByRole("listitem").map((li) => li.textContent);
test("the page filters by ?q=", async () => {
  await renderRoute("/products?q=AIR");
  expect(items()).toEqual(["AirBuds Wireless", "Air Fryer 5L", "Ergo Office Chair"]);
  expect(screen.getByText('3 results for "AIR"')).toBeInTheDocument();
});
test("without ?q= every product is listed", async () => {
  await renderRoute("/products");
  expect(items()).toHaveLength(24);
  expect(screen.queryByText(/results for/)).toBeNull();
});
test("the search box navigates to the results", async () => {
  const { router } = await renderRoute("/");
  await user.type(screen.getByRole("textbox", { name: "Search products" }), "  nova {Enter}");
  expect(await screen.findByText('2 results for "nova"')).toBeInTheDocument();
  expect(router.pathname).toBe("/products");
  expect(router.search).toBe("?q=nova");
  expect(items()).toEqual(["Nova X1 Smartphone", "Nova X1 Pro"]);
});
test("an empty search shows every product", async () => {
  const { router } = await renderRoute("/products?q=nova");
  await user.type(screen.getByRole("textbox", { name: "Search products" }), "{Enter}");
  await waitFor(() => expect(items()).toHaveLength(24));
  expect(router.search).toBe("");
});`,
  solutions: [
    {
      label: "router.push and searchParams",
      files: { "components/SearchBox.jsx": searchBox(goodSubmit), "app/products/page.jsx": productsPage(goodFilter) },
      note: "State in the URL is shareable and survives a reload, and the page that reads it can stay a Server Component. Only the input that changes the URL needs to be a client component.",
    },
    {
      label: "a plain GET form",
      files: {
        "components/SearchBox.jsx": `import Form from "./Form";

// No client code needed at all: a form whose action is a URL navigates to it with the fields as the query
export default function SearchBox() {
  return (
    <Form className="ml-auto">
      <input name="q" aria-label="Search products" placeholder="Search…" className="rounded-lg border border-slate-300 px-3 py-1 text-sm" />
    </Form>
  );
}
`,
        "components/Form.jsx": `"use client";
import { useRouter } from "next/navigation";

// A tiny stand-in for next/form's <Form action="/products">: submits as a client navigation
export default function Form({ children, ...props }) {
  const router = useRouter();
  return (
    <form
      role="search"
      {...props}
      onSubmit={(e) => {
        e.preventDefault();
        const q = String(new FormData(e.currentTarget).get("q") || "").trim();
        router.push(q ? "/products?" + new URLSearchParams({ q }) : "/products");
      }}
    >
      {children}
    </form>
  );
}
`,
        "app/products/page.jsx": productsPage(goodFilter),
      },
      note: "Next.js has a <code>&lt;Form action=\"/products\"&gt;</code> component (<code>next/form</code>) for exactly this. The sandbox does not include it, so this solution writes a small one; the search box itself stays a Server Component.",
    },
  ],
  traps: [
    {
      label: "the page ignores the query",
      files: { "components/SearchBox.jsx": searchBox(goodSubmit) },
    },
    {
      label: "a case-sensitive filter",
      files: {
        "components/SearchBox.jsx": searchBox(goodSubmit),
        "app/products/page.jsx": productsPage(`const { q = "" } = await searchParams;
  const list = products.filter((p) => p.name.includes(q));`),
      },
    },
  ],
};
