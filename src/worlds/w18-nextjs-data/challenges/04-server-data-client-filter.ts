import type { Challenge } from "../../types";
import { layout } from "../shared";

const goodPage = `import { fetchProducts } from "shopverse";
import ProductSearch from "@/components/ProductSearch";

export default async function ProductsPage() {
  // Fetched once, on the server; the array is plain data, so it can be passed to a client component
  const { items } = await fetchProducts();
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Products</h1>
      <ProductSearch products={items} />
    </section>
  );
}
`;

const goodSearch = `"use client";
import { useState } from "react";

export default function ProductSearch({ products }) {
  const [q, setQ] = useState("");
  const shown = products.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="space-y-2">
      <input aria-label="Filter products" value={q} onChange={(e) => setQ(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1" />
      <p className="text-sm text-slate-500">{shown.length} of {products.length} products</p>
      <ul className="divide-y divide-slate-200">
        {shown.map((p) => <li key={p.id} className="py-1.5">{p.name}</li>)}
      </ul>
    </div>
  );
}
`;

const clientFetching = `"use client";
import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";

// The client asks the API on every keystroke
export default function ProductSearch() {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState([]);
  useEffect(() => {
    let ignore = false;
    fetchProducts({ search: q.trim() }).then((r) => { if (!ignore) setShown(r.items); });
    return () => { ignore = true; };
  }, [q]);
  return (
    <div className="space-y-2">
      <input aria-label="Filter products" value={q} onChange={(e) => setQ(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1" />
      <p className="text-sm text-slate-500">{shown.length} of 24 products</p>
      <ul className="divide-y divide-slate-200">
        {shown.map((p) => <li key={p.id} className="py-1.5">{p.name}</li>)}
      </ul>
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w18-04",
  title: "Server data, client filtering",
  difficulty: 3,
  prompt: `<p>The products page lets you filter the 24 products by name. Its <code>ProductSearch</code> client component asks the API again on every keystroke, although the server could send all 24 at once and the browser could filter them instantly.</p>
<ol>
<li><code>app/products/page.jsx</code> (a Server Component): <code>await fetchProducts()</code> once, and pass the items to <code>&lt;ProductSearch products={items} /&gt;</code>.</li>
<li><code>components/ProductSearch.jsx</code>: filter the <code>products</code> prop by the text in <b>Filter products</b> (ignoring case and surrounding spaces), without any request. Show <b>2 of 24 products</b> above the list.</li>
</ol>`,
  hint: [
    "A filtered list is derived data: <code>const shown = products.filter(…)</code> during render, no effect or extra state.",
    "Delete the effect and the <code>fetchProducts</code> import from the client component.",
  ],
  files: {
    "components/ProductSearch.jsx": clientFetching,
    "app/products/page.jsx": `import ProductSearch from "@/components/ProductSearch";

// TODO: fetch the products here, once, and pass them to ProductSearch
export default function ProductsPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Products</h1>
      <ProductSearch />
    </section>
  );
}
`,
    "app/layout.jsx": layout,
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products");\n}\n`,
  },
  entry: "app/products/page.jsx",
  tests: `
const box = () => screen.getByRole("textbox", { name: "Filter products" });
test("all 24 products arrive with the page", async () => {
  await renderRoute("/products");
  expect(screen.getAllByRole("listitem")).toHaveLength(24);
  expect(screen.getByText("24 of 24 products")).toBeInTheDocument();
});
test("typing filters instantly, without requests", async () => {
  await renderRoute("/products");
  await user.type(box(), " NOVA ");
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Nova X1 Smartphone", "Nova X1 Pro"]);
  expect(screen.getByText("2 of 24 products")).toBeInTheDocument();
  await sleep(100);
  expect(api.calls("fetchProducts")).toHaveLength(1);
});
test("clearing the box shows everything again", async () => {
  await renderRoute("/products");
  await user.type(box(), "zzz");
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  await user.clear(box());
  expect(screen.getAllByRole("listitem")).toHaveLength(24);
});`,
  solutions: [
    {
      label: "fetch on the server, filter on the client",
      files: { "app/products/page.jsx": goodPage, "components/ProductSearch.jsx": goodSearch },
      note: "Each side does what it is good at: the server fetches (close to the data, no loading state), the client reacts to typing. For thousands of products you would search on the server instead, with the query in the URL (World 17).",
    },
  ],
  traps: [
    {
      label: "the client still fetches on every keystroke",
      files: { "app/products/page.jsx": goodPage, "components/ProductSearch.jsx": clientFetching },
    },
    {
      label: "a case-sensitive filter",
      files: { "app/products/page.jsx": goodPage, "components/ProductSearch.jsx": goodSearch.replace("p.name.toLowerCase().includes(q.trim().toLowerCase())", "p.name.includes(q.trim())") },
    },
  ],
};
