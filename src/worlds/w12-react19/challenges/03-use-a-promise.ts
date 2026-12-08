import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-03",
  title: "use() a promise",
  difficulty: 3,
  prompt: `<p>Show a product with <code>use()</code> and <code>Suspense</code>.</p>
<ul>
<li>Export <code>ProductDetails({ productPromise })</code>: read the product with <code>use(productPromise)</code> and render an <code>&lt;h2&gt;</code> with its name and a <code>&lt;p&gt;</code> with <code>formatPrice(price)</code> (for example <b>$699.00</b>).</li>
<li><code>App</code> starts with the promise <code>fetchProduct(1)</code>, created <b>once</b> (not on every render), and shows <code>ProductDetails</code> inside <code>&lt;Suspense fallback={&lt;p&gt;Loading product...&lt;/p&gt;}&gt;</code>.</li>
<li>A <b>Next product</b> button switches to the next id (2, 3, …) by creating a new promise in the click handler.</li>
</ul>`,
  hint: [
    "<code>const [promise, setPromise] = useState(() =&gt; fetchProduct(1));</code>: the function form runs only once.",
    "Next: keep the id in state too, and <code>setPromise(fetchProduct(next))</code> inside the click handler.",
  ],
  files: {
    "App.jsx": `import { Suspense, use, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

export function ProductDetails({ productPromise }) {
  return <h2>Product goes here</h2>;
}

export default function App() {
  return (
    <div className="space-y-3 p-6">
      <ProductDetails />
      <button className="rounded-lg border px-3 py-1.5">Next product</button>
    </div>
  );
}
`,
  },
  tests: `
test("shows the fallback, then the first product", async () => {
  api.setDelay(300);
  await act(async () => { render(<App />); });
  expect(screen.getByText("Loading product...")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { level: 2, name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByText("$699.00")).toBeInTheDocument();
  await sleep(400);
  expect(api.calls("fetchProduct")).toHaveLength(1);
});
test("ProductDetails reads any promise", async () => {
  await act(async () => {
    render(
      <React.Suspense fallback="...">
        <mod.ProductDetails productPromise={Promise.resolve({ id: 9, name: "Yoga Mat", price: 29 })} />
      </React.Suspense>
    );
  });
  expect(await screen.findByRole("heading", { name: "Yoga Mat" })).toBeInTheDocument();
  expect(screen.getByText("$29.00")).toBeInTheDocument();
});
test("creates the request once, not on every render", async () => {
  await act(async () => { render(<App />); });
  await screen.findByRole("heading", { name: "Nova X1 Smartphone" });
  await sleep(100);
  expect(api.calls("fetchProduct").length).toBeLessThanOrEqual(1);
});
test("Next product loads the next one", async () => {
  await act(async () => { render(<App />); });
  await screen.findByRole("heading", { name: "Nova X1 Smartphone" });
  await act(async () => { await user.click(screen.getByRole("button", { name: "Next product" })); });
  expect(await screen.findByRole("heading", { name: "Nova X1 Pro" })).toBeInTheDocument();
  expect(api.calls("fetchProduct").some((c) => c.args[0] === 2)).toBe(true);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { Suspense, use, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

export function ProductDetails({ productPromise }) {
  const product = use(productPromise);
  return (
    <div>
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <p className="text-slate-600">{formatPrice(product.price)}</p>
    </div>
  );
}

export default function App() {
  const [id, setId] = useState(1);
  const [promise, setPromise] = useState(() => fetchProduct(1));

  function next() {
    const nextId = id + 1;
    setId(nextId);
    setPromise(fetchProduct(nextId));
  }

  return (
    <div className="space-y-3 p-6">
      <Suspense fallback={<p className="text-slate-400">Loading product...</p>}>
        <ProductDetails productPromise={promise} />
      </Suspense>
      <button onClick={next} className="rounded-lg border px-3 py-1.5">Next product</button>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { Suspense, use, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

type Product = { id: number; name: string; price: number };

export function ProductDetails({ productPromise }: { productPromise: Promise<Product> }) {
  const product = use(productPromise);
  return (
    <div>
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <p className="text-slate-600">{formatPrice(product.price)}</p>
    </div>
  );
}

export default function App() {
  const [id, setId] = useState(1);
  const [promise, setPromise] = useState<Promise<Product>>(() => fetchProduct(1));

  function next() {
    const nextId = id + 1;
    setId(nextId);
    setPromise(fetchProduct(nextId));
  }

  return (
    <div className="space-y-3 p-6">
      <Suspense fallback={<p className="text-slate-400">Loading product...</p>}>
        <ProductDetails productPromise={promise} />
      </Suspense>
      <button onClick={next} className="rounded-lg border px-3 py-1.5">Next product</button>
    </div>
  );
}
`,
      },
      note: "Promises are created in two safe places: the lazy <code>useState</code> initializer (once) and an event handler. <code>use()</code> only <i>reads</i> them. <code>Promise&lt;Product&gt;</code> lets TypeScript know what <code>use()</code> returns.",
    },
    {
      label: "cache promises by id",
      files: {
        "App.jsx": `import { Suspense, use, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

const cache = new Map();
function getProduct(id) {
  if (!cache.has(id)) cache.set(id, fetchProduct(id));
  return cache.get(id);
}

export function ProductDetails({ productPromise }) {
  const product = use(productPromise);
  return (
    <div>
      <h2>{product.name}</h2>
      <p>{formatPrice(product.price)}</p>
    </div>
  );
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <div className="p-6">
      <Suspense fallback={<p>Loading product...</p>}>
        <ProductDetails productPromise={getProduct(id)} />
      </Suspense>
      <button onClick={() => setId(id + 1)}>Next product</button>
    </div>
  );
}
`,
      },
      note: "Calling <code>getProduct(id)</code> during render is fine here because it returns the <i>same</i> cached promise for the same id. This is roughly what data libraries and frameworks do for you.",
    },
  ],
};
