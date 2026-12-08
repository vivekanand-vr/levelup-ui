import type { Examples } from "../types";

export const examples: Examples = {
  transition: `import { useState, useTransition } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState([]);
  const [isPending, startTransition] = useTransition();

  function load(category) {
    startTransition(async () => {
      const result = await fetchProducts({ category });
      startTransition(() => setItems(result.items));
    });
  }

  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        {["Phones", "Audio", "Books"].map((c) => (
          <button key={c} onClick={() => load(c)} className="rounded-lg border px-3 py-1.5">{c}</button>
        ))}
      </div>
      {isPending && <p className="text-sm text-blue-600">Updating...</p>}
      <ul className={isPending ? "opacity-50" : ""}>
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}`,
  deferred: `import { useDeferredValue, useMemo, useState } from "react";
import { products } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const results = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(deferredQuery.toLowerCase())),
    [deferredQuery]
  );
  const stale = query !== deferredQuery;

  return (
    <div className="space-y-3 p-6">
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="rounded-lg border px-3 py-2" />
      <ul className={stale ? "opacity-50" : ""}>
        {results.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}`,
  usePromise: {
    warns: true,
    code: `import { Suspense, use } from "react";
import { fetchProduct, formatPrice } from "shopverse";

const productPromise = fetchProduct(1); // created once, outside render

function ProductDetails({ productPromise }) {
  const product = use(productPromise);
  return (
    <div>
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <p>{formatPrice(product.price)}</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Suspense fallback={<p className="text-slate-400">Loading product...</p>}>
        <ProductDetails productPromise={productPromise} />
      </Suspense>
    </div>
  );
}`,
  },
  context: `import { createContext, use } from "react";

const CurrencyContext = createContext("USD");

function Price({ amount, plain = false }) {
  if (plain) return <span>{amount.toFixed(2)}</span>;
  const currency = use(CurrencyContext); // allowed after an early return
  return <span>{amount.toFixed(2)} {currency}</span>;
}

export default function App() {
  return (
    <div className="space-y-1 p-6">
      <p>Default: <Price amount={29} /></p>
      <CurrencyContext value="EUR">
        <p>In Europe: <Price amount={29} /></p>
      </CurrencyContext>
      <p>Plain: <Price amount={29} plain /></p>
    </div>
  );
}`,
  actionState: `import { useActionState } from "react";
import { login } from "shopverse";

async function signIn(prev, formData) {
  try {
    const user = await login(formData.get("email"), formData.get("password"));
    return { user };
  } catch (e) {
    return { error: e.message };
  }
}

export default function App() {
  const [state, formAction, isPending] = useActionState(signIn, {});
  if (state.user) return <p className="p-6">Welcome, {state.user.name}</p>;
  return (
    <form action={formAction} className="max-w-xs space-y-3 p-6">
      <input name="email" defaultValue="aarav@example.com" className="w-full rounded-lg border px-3 py-2" />
      <input name="password" type="password" placeholder="Try: secret" className="w-full rounded-lg border px-3 py-2" />
      <button disabled={isPending} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
        {isPending ? "Signing in..." : "Sign in"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
    </form>
  );
}`,
  formStatus: `import { useState } from "react";
import { useFormStatus } from "react-dom";

function SubmitButton({ children }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
      {pending ? "Saving..." : children}
    </button>
  );
}

export default function App() {
  const [saved, setSaved] = useState(null);
  async function save(formData) {
    await new Promise((r) => setTimeout(r, 1000));
    setSaved(formData.get("note"));
  }
  return (
    <form action={save} className="space-y-3 p-6">
      <input name="note" placeholder="A note for the courier" className="w-full rounded-lg border px-3 py-2" />
      <SubmitButton>Save note</SubmitButton>
      {saved && <p className="text-green-700">Saved: {saved}</p>}
    </form>
  );
}`,
  optimistic: `import { useOptimistic, useState, useTransition } from "react";

const save = () => new Promise((r) => setTimeout(r, 1000));

export default function App() {
  const [likes, setLikes] = useState(41);
  const [optimisticLikes, addOptimistic] = useOptimistic(likes, (current, change) => current + change);
  const [, startTransition] = useTransition();

  function like() {
    startTransition(async () => {
      addOptimistic(1);
      await save();
      startTransition(() => setLikes((n) => n + 1));
    });
  }

  return (
    <div className="p-6">
      <button onClick={like} className="rounded-full border px-4 py-2">Like ({optimisticLikes})</button>
      <p className="mt-2 text-sm text-slate-500">Server count: {likes}</p>
    </div>
  );
}`,
  refProp: `import { useRef } from "react";

function TextField({ label, ref, ...props }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      <input ref={ref} {...props} className="block w-full rounded-lg border px-3 py-2" />
    </label>
  );
}

export default function App() {
  const searchRef = useRef(null);
  return (
    <div className="max-w-xs space-y-3 p-6">
      <TextField label="Search" ref={searchRef} />
      <button onClick={() => searchRef.current.focus()} className="rounded-lg border px-3 py-1.5">Focus search</button>
    </div>
  );
}`,
  metadata: `import { useState } from "react";

function ProductPage({ name }) {
  return (
    <article className="p-6">
      <title>{name + " | ShopVerse"}</title>
      <meta name="description" content={"Buy " + name + " at ShopVerse."} />
      <h1 className="text-xl font-semibold">{name}</h1>
      <p className="text-sm text-slate-500">Look at the browser tab title.</p>
    </article>
  );
}

export default function App() {
  const [name, setName] = useState("Nova X1 Smartphone");
  return (
    <>
      <button onClick={() => setName("AeroBook 14")} className="m-6 rounded-lg border px-3 py-1.5">Show AeroBook 14</button>
      <ProductPage name={name} />
    </>
  );
}`,
  server: {
    norun: true,
    code: `// app/products/[id]/page.jsx  (a Server Component: runs on the server only)
import { db } from "@/lib/db";
import AddToCart from "./AddToCart";

export default async function ProductPage({ params }) {
  const product = await db.product.findUnique({ where: { id: params.id } });
  return (
    <main>
      <h1>{product.name}</h1>
      <AddToCart productId={product.id} />
    </main>
  );
}

// app/actions.js
"use server";
export async function addToCart(formData) {
  await db.cart.add(formData.get("productId"));
}

// app/products/[id]/AddToCart.jsx
"use client";
import { addToCart } from "@/app/actions";

export default function AddToCart({ productId }) {
  return (
    <form action={addToCart}>
      <input type="hidden" name="productId" value={productId} />
      <button>Add to cart</button>
    </form>
  );
}`,
  },
};
