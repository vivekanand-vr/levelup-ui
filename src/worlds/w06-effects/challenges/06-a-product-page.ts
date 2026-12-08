import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-06",
  title: "A product page",
  difficulty: 2,
  prompt: `<p>Finish the exported <code>ProductPage</code> component. It takes an <code>id</code> prop and loads that product with <code>fetchProduct(id)</code> from <code>"shopverse"</code>:</p>
<ul>
<li>while loading: <b>Loading...</b></li>
<li>loaded: an <code>&lt;h1&gt;</code> with the product name and its price via <code>formatPrice(price)</code>, e.g. <b>$699.00</b></li>
<li>failed: an element with <code>role="alert"</code> showing the error message (e.g. <b>Product 999 not found</b>)</li>
<li>when the <code>id</code> prop changes, load the new product</li>
</ul>`,
  hint: [
    "Three pieces of state: <code>product</code>, <code>error</code>, and whether it's loading (or treat <code>product === null</code> as loading).",
    "Put <code>id</code> in the dependency array so a new id triggers a new fetch.",
    "Reset the old product/error at the start of the effect so the previous one doesn't linger.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

export function ProductPage({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);

  if (error) return <p role="alert" className="text-red-600">{error}</p>;
  if (!product) return <p className="text-slate-500">Loading...</p>;
  return (
    <article className="space-y-1">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-lg">{formatPrice(product.price)}</p>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductPage id={1} />
    </div>
  );
}
`,
  },
  tests: `
test("shows Loading... first", () => {
  render(<mod.ProductPage id={1} />);
  expect(screen.getByText("Loading...")).toBeInTheDocument();
});
test("shows the product name and price", async () => {
  render(<mod.ProductPage id={1} />);
  expect(await screen.findByRole("heading", { level: 1, name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByText("$699.00")).toBeInTheDocument();
});
test("shows an error for a missing product", async () => {
  render(<mod.ProductPage id={999} />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Product 999 not found");
});
test("loads the new product when the id changes", async () => {
  const { rerender } = render(<mod.ProductPage id={1} />);
  await screen.findByRole("heading", { name: "Nova X1 Smartphone" });
  rerender(<mod.ProductPage id={7} />);
  expect(await screen.findByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(api.calls("fetchProduct")).toHaveLength(2);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

export function ProductPage({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setProduct(null);
    setError(null);
    fetchProduct(id)
      .then((p) => { if (!ignore) setProduct(p); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [id]);

  if (error) return <p role="alert" className="text-red-600">{error}</p>;
  if (!product) return <p className="text-slate-500">Loading...</p>;
  return (
    <article className="space-y-1">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-lg">{formatPrice(product.price)}</p>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductPage id={1} />
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

type Product = { id: number; name: string; price: number };

export function ProductPage({ id }: { id: number }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    setProduct(null);
    setError(null);
    fetchProduct(id)
      .then((p: Product) => { if (!ignore) setProduct(p); })
      .catch((err: unknown) => { if (!ignore) setError(err instanceof Error ? err.message : String(err)); });
    return () => { ignore = true; };
  }, [id]);

  if (error) return <p role="alert" className="text-red-600">{error}</p>;
  if (!product) return <p className="text-slate-500">Loading...</p>;
  return (
    <article className="space-y-1">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-lg">{formatPrice(product.price)}</p>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductPage id={1} />
    </div>
  );
}
`,
      },
      note: '<code>[id]</code> makes a new id trigger a new fetch, and resetting state at the start shows "Loading..." instead of the previous product. The <code>ignore</code> flag protects against an old response arriving late.',
    },
    {
      label: "key resets the component",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

function ProductDetails({ id }) {
  const [state, setState] = useState({ status: "loading" });
  useEffect(() => {
    let ignore = false;
    fetchProduct(id).then(
      (product) => !ignore && setState({ status: "done", product }),
      (err) => !ignore && setState({ status: "error", message: err.message })
    );
    return () => { ignore = true; };
  }, [id]);

  if (state.status === "error") return <p role="alert" className="text-red-600">{state.message}</p>;
  if (state.status === "loading") return <p className="text-slate-500">Loading...</p>;
  return (
    <article>
      <h1 className="text-2xl font-bold">{state.product.name}</h1>
      <p>{formatPrice(state.product.price)}</p>
    </article>
  );
}

export function ProductPage({ id }) {
  return <ProductDetails key={id} id={id} />;
}

export default function App() {
  return <div className="p-6"><ProductPage id={1} /></div>;
}
`,
      },
      note: "Giving the inner component <code>key={id}</code> makes React throw away its state whenever the id changes, so no manual reset is needed. One <code>status</code> field also makes impossible combinations (loading <i>and</i> error) impossible.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

export function ProductPage({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    fetchProduct(id).then(setProduct).catch((e) => setError(e.message));
  }, []);
  if (error) return <p role="alert">{error}</p>;
  if (!product) return <p>Loading...</p>;
  return <article><h1>{product.name}</h1><p>{formatPrice(product.price)}</p></article>;
}

export default function App() {
  return <ProductPage id={1} />;
}
`,
      },
    },
  ],
  explain:
    "The trap uses <code>[]</code> even though the effect reads <code>id</code>, so it never notices a new id: a missing dependency.",
};
