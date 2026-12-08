import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-09",
  title: "Page title and meta tags",
  difficulty: 2,
  prompt: `<p>Finish the exported <code>ProductPage({ product })</code>: besides the <code>&lt;h1&gt;</code> with the product name, render</p>
<ul>
<li><code>&lt;title&gt;</code> with <b><i>name</i> | ShopVerse</b>, for example <b>Nova X1 Smartphone | ShopVerse</b></li>
<li><code>&lt;meta name="description"&gt;</code> whose <code>content</code> is the product's <code>description</code></li>
</ul>
<p><code>App</code> shows the first product from <code>shopverse</code>'s <code>products</code>, and a button <b>Show AeroBook 14</b> switches to the product with id 4.</p>`,
  hint: [
    "React moves <code>&lt;title&gt;</code> into the page's head for you, wherever you render it.",
    '<code>&lt;title&gt;{product.name + " | ShopVerse"}&lt;/title&gt;</code>: give <code>&lt;title&gt;</code> a single string.',
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function ProductPage({ product }) {
  return (
    <article className="space-y-2 p-6">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-slate-600">{product.description}</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(1);
  const product = products.find((p) => p.id === id);
  return (
    <>
      <button onClick={() => setId(4)} className="m-6 rounded-lg border px-3 py-1.5">Show AeroBook 14</button>
      <ProductPage product={product} />
    </>
  );
}
`,
  },
  tests: `
import { products } from "shopverse";
test("sets the document title", async () => {
  render(<App />);
  await waitFor(() => expect(document.title).toBe("Nova X1 Smartphone | ShopVerse"));
});
test("adds a meta description", async () => {
  render(<App />);
  await waitFor(() => expect(document.head.querySelector('meta[name="description"]')).toBeTruthy());
  expect(document.head.querySelector('meta[name="description"]').getAttribute("content")).toBe(products[0].description);
});
test("updates when the product changes", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Show AeroBook 14" }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("AeroBook 14");
  await waitFor(() => expect(document.title).toBe("AeroBook 14 | ShopVerse"));
});
test("ProductPage works with any product", async () => {
  render(<mod.ProductPage product={{ id: 99, name: "Test Kettle", description: "Boils water." }} />);
  await waitFor(() => expect(document.title).toBe("Test Kettle | ShopVerse"));
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export function ProductPage({ product }) {
  return (
    <article className="space-y-2 p-6">
      <title>{product.name + " | ShopVerse"}</title>
      <meta name="description" content={product.description} />
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-slate-600">{product.description}</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(1);
  const product = products.find((p) => p.id === id);
  return (
    <>
      <button onClick={() => setId(4)} className="m-6 rounded-lg border px-3 py-1.5">Show AeroBook 14</button>
      <ProductPage product={product} />
    </>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";
import { products } from "shopverse";

type Product = { id: number; name: string; description: string };

export function ProductPage({ product }: { product: Product }) {
  return (
    <article className="space-y-2 p-6">
      <title>{product.name + " | ShopVerse"}</title>
      <meta name="description" content={product.description} />
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-slate-600">{product.description}</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(1);
  const product = products.find((p: Product) => p.id === id) as Product;
  return (
    <>
      <button onClick={() => setId(4)} className="m-6 rounded-lg border px-3 py-1.5">Show AeroBook 14</button>
      <ProductPage product={product} />
    </>
  );
}
`,
      },
      note: "The metadata lives next to the content it describes, and React keeps the head in sync and cleans up on unmount. Use a single string inside <code>&lt;title&gt;</code>: mixing text and <code>{}</code> creates several text nodes, which titles don't support.",
    },
    {
      label: "the pre-19 way: an effect",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { products } from "shopverse";

export function ProductPage({ product }) {
  useEffect(() => {
    const previous = document.title;
    document.title = product.name + " | ShopVerse";
    let meta = document.head.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = product.description;
    return () => {
      document.title = previous;
      meta.remove();
    };
  }, [product]);

  return (
    <article className="p-6">
      <h1>{product.name}</h1>
      <p>{product.description}</p>
    </article>
  );
}

export default function App() {
  const [id, setId] = useState(1);
  const product = products.find((p) => p.id === id);
  return (
    <>
      <button onClick={() => setId(4)}>Show AeroBook 14</button>
      <ProductPage product={product} />
    </>
  );
}
`,
      },
      note: "Fifteen lines of manual DOM work, including cleanup, to do what two JSX tags do in React 19. Libraries such as react-helmet existed to hide this.",
    },
  ],
};
