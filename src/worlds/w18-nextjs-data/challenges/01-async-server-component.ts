import type { Challenge } from "../../types";
import { layout } from "../shared";

const goodPage = `import { fetchProducts, formatPrice } from "shopverse";

// A Server Component can be async: it waits for its data, then renders once, with the data
export default async function AudioPage() {
  const { items } = await fetchProducts({ category: "Audio" });
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Audio</h1>
      <ul className="divide-y divide-slate-200">
        {items.map((p) => (
          <li key={p.id} className="flex justify-between py-2">
            <span>{p.name}</span>
            <span className="text-slate-500">{formatPrice(p.price)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
`;

export const challenge: Challenge = {
  id: "w18-01",
  title: "An async Server Component",
  difficulty: 1,
  prompt: `<p>This page was copied from a React app: it loads the Audio products with <code>useState</code> and <code>useEffect</code>. The preview shows an error: in the App Router, pages are <b>Server Components</b> unless their file says <code>"use client"</code>, and Server Components cannot use hooks.</p>
<p>They don't need to. Rewrite <code>app/page.jsx</code> as an <code>async</code> component that <code>await</code>s <code>fetchProducts({ category: "Audio" })</code> and renders the heading <b>Audio</b> and a list with each product's name and price.</p>`,
  hint: [
    "Delete the state and the effect, and the <code>react</code> import.",
    "<code>export default async function AudioPage() { const { items } = await fetchProducts({ category: \"Audio\" }); … }</code>",
  ],
  files: {
    "app/page.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";

// TODO: Server Components cannot use hooks. Make this an async component that awaits its data.
export default function AudioPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    fetchProducts({ category: "Audio" }).then((r) => setItems(r.items));
  }, []);

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Audio</h1>
      <ul className="divide-y divide-slate-200">
        {items.map((p) => (
          <li key={p.id} className="flex justify-between py-2">
            <span>{p.name}</span>
            <span className="text-slate-500">{formatPrice(p.price)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
`,
    "app/layout.jsx": layout,
  },
  entry: "app/page.jsx",
  tests: `
test("the page arrives with the Audio products", async () => {
  await renderRoute("/");
  expect(screen.getByRole("heading", { name: "Audio" })).toBeInTheDocument();
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
    "BassPro Headphones$149.00",
    "AirBuds Wireless$99.00",
    "StudioMax Speakers$329.00",
    "Pocket Speaker$39.00",
  ]);
});
test("it asks the API once, for Audio", async () => {
  await renderRoute("/");
  expect(api.calls("fetchProducts")).toHaveLength(1);
  expect(api.calls("fetchProducts")[0].args).toEqual({ category: "Audio" });
});`,
  solutions: [
    {
      label: "async and await",
      files: { "app/page.jsx": goodPage },
      ts: {
        "app/page.tsx": goodPage
          .replace(`import { fetchProducts, formatPrice } from "shopverse";\n`, `import { fetchProducts, formatPrice } from "shopverse";\n\ntype Product = { id: number; name: string; price: number };\n`)
          .replace("const { items } = await fetchProducts", "const { items }: { items: Product[] } = await fetchProducts"),
      },
      note: "No loading state, no effect, no empty first render: on a real server this component runs once, and the HTML that reaches the browser already contains the list. Its code (and the code it imports) is never sent to the browser.",
    },
  ],
  traps: [
    {
      label: 'keeping the hooks with "use client"',
      files: {
        "app/page.jsx": `"use client";
import { useEffect, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";

export default function AudioPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    fetchProducts({ category: "Audio" }).then((r) => setItems(r.items));
  }, []);
  return (
    <section>
      <h1 className="text-2xl font-bold">Audio</h1>
      <ul>{items.map((p) => <li key={p.id}>{p.name}{formatPrice(p.price)}</li>)}</ul>
    </section>
  );
}
`,
      },
    },
    {
      label: "forgetting await",
      files: { "app/page.jsx": goodPage.replace("= await fetchProducts", "= fetchProducts") },
    },
  ],
};
