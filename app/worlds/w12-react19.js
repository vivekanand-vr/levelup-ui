RQ.world({
  id: 12,
  title: "Modern React 19",
  icon: "zap",
  tagline: "Transitions, use(), Actions, useActionState, useFormStatus, useOptimistic, ref as a prop and metadata.",
  keywords: ["useTransition", "useDeferredValue", "use", "<form action>", "useActionState", "useFormStatus", "useOptimistic", "ref prop", "<title>"],
  lesson: `
<p>React 19 changed how everyday things are written: submitting forms, showing pending states, reading async data and passing refs. ShopVerse is upgrading, and this world teaches the new APIs and the problems they solve.</p>

<h2>1. What's new at a glance</h2>
<table>
<tr><th>Need</th><th>Before</th><th>React 19</th></tr>
<tr><td>Keep the UI responsive during a slow update</td><td>Manual loading flags</td><td><code>useTransition</code> (now with async functions)</td></tr>
<tr><td>Read a promise while rendering</td><td><code>useEffect</code> + state</td><td><code>use(promise)</code> + <code>&lt;Suspense&gt;</code></td></tr>
<tr><td>Submit a form</td><td><code>onSubmit</code> + <code>preventDefault</code> + pending/error state</td><td><code>&lt;form action={fn}&gt;</code> + <code>useActionState</code></td></tr>
<tr><td>Pending state in a submit button</td><td>Prop drilling</td><td><code>useFormStatus</code></td></tr>
<tr><td>Show a change before the server confirms</td><td>Hand-written rollback</td><td><code>useOptimistic</code></td></tr>
<tr><td>Pass a ref to your component</td><td><code>forwardRef</code></td><td><code>ref</code> is a normal prop</td></tr>
<tr><td>Provide context</td><td><code>&lt;Ctx.Provider value&gt;</code></td><td><code>&lt;Ctx value&gt;</code></td></tr>
<tr><td>Set the page title</td><td><code>document.title</code> in an effect</td><td>Render <code>&lt;title&gt;</code> anywhere</td></tr>
</table>

<h2>2. Transitions: urgent vs non-urgent updates</h2>
<p>Typing must feel instant, but replacing a long product list can wait a moment. <code>useTransition</code> marks an update as <b>non-urgent</b>: React keeps showing the current screen, stays responsive to clicks and typing, and tells you it's working with <code>isPending</code>.</p>
<div data-example="transition"></div>
<ul>
<li><code>const [isPending, startTransition] = useTransition();</code></li>
<li>In React 19 the function can be <b>async</b>: <code>isPending</code> stays true until the promise settles. That's an <b>Action</b>.</li>
<li>State updates <i>after</i> an <code>await</code> should be wrapped in <code>startTransition</code> again, so they're also treated as part of the transition.</li>
<li>The old list stays on screen while the new one loads, so the layout doesn't jump to an empty state.</li>
</ul>
<div class="warn">Transitions are for state updates. Don't use them for controlled inputs: the text field itself must always update urgently, otherwise typing lags.</div>

<h2>3. useDeferredValue: let part of the screen lag behind</h2>
<p>When you can't wrap the update yourself (the value comes from a prop or an input), <code>useDeferredValue(value)</code> gives you a copy that may lag behind during heavy renders. The input stays fast; the expensive list catches up.</p>
<div data-example="deferred"></div>
<p><code>query !== deferredQuery</code> tells you the list is out of date, which is a good moment to dim it.</p>

<h2>4. use(): read a promise while rendering</h2>
<p><code>use(promise)</code> reads the value of a promise during render. While it's pending, the component <b>suspends</b> and the nearest <code>&lt;Suspense fallback&gt;</code> is shown. If it rejects, the nearest error boundary catches it.</p>
<div data-example="usePromise"></div>
<div class="warn">Never create the promise during render (<code>use(fetchProduct(1))</code> inside the component): every render would start a new request and suspend again, forever. Create it once (module level, <code>useState(() =&gt; …)</code>, an event handler, or a framework's cache) and pass it down.</div>
<p>Unlike every other hook, <code>use</code> can be called inside conditions and loops.</p>

<h2>5. use() with context, and &lt;Context value&gt;</h2>
<p><code>use(SomeContext)</code> works like <code>useContext</code>, but it can sit after an early <code>return</code> or inside an <code>if</code>. And the provider no longer needs <code>.Provider</code>:</p>
<div data-example="context"></div>

<h2>6. Actions: forms that call functions</h2>
<p>In React 19, a <code>&lt;form&gt;</code>'s <code>action</code> can be a <b>function</b>. React calls it with the form's <code>FormData</code> when the form is submitted, runs it as a transition, and resets uncontrolled fields afterwards. No <code>preventDefault</code>, no <code>onChange</code> for every field.</p>
<p><code>useActionState</code> adds the state that usually goes with it (result, error) plus a pending flag:</p>
<div data-example="actionState"></div>
<ul>
<li><code>const [state, formAction, isPending] = useActionState(fn, initialState);</code></li>
<li>Your function receives <code>(previousState, formData)</code> and <b>returns the next state</b>, for example <code>{ error }</code> or <code>{ user }</code>.</li>
<li>Read fields with <code>formData.get("email")</code>. Inputs need a <code>name</code>.</li>
<li>Return errors as state instead of throwing them: a thrown error goes to the nearest error boundary.</li>
</ul>
<div class="ts-note"><p>Type the state: <code>useActionState&lt;State, FormData&gt;(async (prev, formData) =&gt; { … }, {})</code>, and read fields with <code>String(formData.get("email"))</code>, because <code>get</code> returns <code>FormDataEntryValue | null</code>.</p></div>

<h2>7. useFormStatus: a submit button that knows</h2>
<p><code>useFormStatus()</code> (from <code>react-dom</code>) gives a component the status of the <b>form it's inside</b>: <code>{ pending, data, method, action }</code>. It's made for reusable submit buttons.</p>
<div data-example="formStatus"></div>
<div class="warn">It only reads a <i>parent</i> form. Calling it in the same component that renders the <code>&lt;form&gt;</code> always returns <code>pending: false</code>. Put it in a child component, such as <code>SubmitButton</code>.</div>

<h2>8. useOptimistic: show the result before the server answers</h2>
<p>A "like" or "add to wishlist" should feel instant. <code>useOptimistic</code> shows a temporary value while an action runs, then automatically switches back to the real state when it finishes. If the request failed and the real state didn't change, the optimistic value simply disappears: that's your rollback.</p>
<div data-example="optimistic"></div>
<ul>
<li><code>const [optimisticCount, addOptimistic] = useOptimistic(count, (current, change) =&gt; current + change);</code></li>
<li>Call <code>addOptimistic</code> inside a transition or form action, before the <code>await</code>.</li>
</ul>

<h2>9. ref is just a prop</h2>
<p>Function components now receive <code>ref</code> like any other prop, so the old <code>forwardRef</code> wrapper is no longer needed:</p>
<div data-example="refProp"></div>
<div class="ts-note"><p><code>function TextField({ label, ref, ...props }: { label: string; ref?: React.Ref&lt;HTMLInputElement&gt; } &amp; React.InputHTMLAttributes&lt;HTMLInputElement&gt;)</code>.</p></div>

<h2>10. Document metadata</h2>
<p>Render <code>&lt;title&gt;</code>, <code>&lt;meta&gt;</code> and <code>&lt;link&gt;</code> anywhere in your components. React moves them into the document's <code>&lt;head&gt;</code> and removes them when the component unmounts.</p>
<div data-example="metadata"></div>

<h2>11. Server Components and Server Actions (concepts)</h2>
<p>Frameworks such as Next.js add two features that need a server, so they can't run in this playground:</p>
<ul>
<li><b>Server Components</b> run only on the server. They can read the database directly and send finished UI to the browser with no JavaScript for themselves. Files are server components by default; <code>"use client"</code> at the top of a file marks interactive components (state, effects, event handlers).</li>
<li><b>Server Actions</b> are async functions marked <code>"use server"</code>. You pass them to <code>&lt;form action&gt;</code> or call them from client components, and the framework turns the call into a network request. Everything you learned about Actions above applies to them.</li>
</ul>
<div data-example="server"></div>

<h2>12. Upgrading older code</h2>
<table>
<tr><th>You see</th><th>Write instead</th></tr>
<tr><td><code>forwardRef((props, ref) =&gt; …)</code></td><td><code>function C({ ref, ...props })</code></td></tr>
<tr><td><code>&lt;ThemeContext.Provider value&gt;</code></td><td><code>&lt;ThemeContext value&gt;</code></td></tr>
<tr><td><code>onSubmit</code> + <code>e.preventDefault()</code> + <code>isLoading</code> state</td><td><code>&lt;form action&gt;</code> + <code>useActionState</code></td></tr>
<tr><td><code>useEffect(() =&gt; { document.title = … })</code></td><td><code>&lt;title&gt;…&lt;/title&gt;</code></td></tr>
<tr><td>Fetch in <code>useEffect</code> + <code>loading</code> state</td><td>A framework loader, a data library, or <code>use(promise)</code> with Suspense</td></tr>
</table>
`,
  examples: {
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
    usePromise: { warns: true, code: `import { Suspense, use } from "react";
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
}` },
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
  },
  challenges: [
    {
      id: "w12-01",
      title: "Async transitions",
      difficulty: 2,
      prompt: `<p>Make the category buttons <b>Phones</b>, <b>Audio</b> and <b>Books</b> load products with <code>fetchProducts({ category })</code> from <code>shopverse</code>.</p>
<ul>
<li>Run the loading inside <code>startTransition</code> from <code>useTransition</code> (an async function is fine).</li>
<li>While it's pending, show <code>&lt;p role="status"&gt;Updating...&lt;/p&gt;</code>.</li>
<li>Show the loaded products' names as <code>&lt;li&gt;</code> items inside <code>&lt;ul aria-label="Products"&gt;</code>.</li>
</ul>`,
      hint: [
        "<code>const [isPending, startTransition] = useTransition();</code>",
        "<code>startTransition(async () =&gt; { const r = await fetchProducts({ category }); startTransition(() =&gt; setItems(r.items)); });</code>",
      ],
      files: {
        "App.jsx": `import { useState, useTransition } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState([]);

  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        {["Phones", "Audio", "Books"].map((c) => (
          <button key={c} className="rounded-lg border px-3 py-1.5">{c}</button>
        ))}
      </div>
      <ul aria-label="Products">
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
      },
      tests: `
test("shows Updating... while loading, then the products", async () => {
  api.setDelay(200);
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Audio" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Updating...");
  expect(await screen.findByText("BassPro Headphones")).toBeInTheDocument();
  expect(within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem")).toHaveLength(4);
  expect(screen.queryByRole("status")).toBeNull();
});
test("asks the API for the clicked category", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Books" }));
  await screen.findByText("SQL for Beginners");
  expect(api.calls("fetchProducts")[0].args).toEqual({ category: "Books" });
});
test("switching category replaces the list", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Audio" }));
  await screen.findByText("BassPro Headphones");
  await user.click(screen.getByRole("button", { name: "Phones" }));
  expect(await screen.findByText("Pixelite 8")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByText("BassPro Headphones")).toBeNull());
  expect(within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem")).toHaveLength(3);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState, useTransition } from "react";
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
          <button key={c} onClick={() => load(c)} className="rounded-lg border px-3 py-1.5 hover:bg-slate-50">{c}</button>
        ))}
      </div>
      {isPending && <p role="status" className="text-sm text-blue-600">Updating...</p>}
      <ul aria-label="Products" className={isPending ? "opacity-50" : ""}>
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState, useTransition } from "react";
import { fetchProducts } from "shopverse";

type Product = { id: number; name: string };

export default function App() {
  const [items, setItems] = useState<Product[]>([]);
  const [isPending, startTransition] = useTransition();

  function load(category: string) {
    startTransition(async () => {
      const result = await fetchProducts({ category });
      startTransition(() => setItems(result.items));
    });
  }

  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        {["Phones", "Audio", "Books"].map((c) => (
          <button key={c} onClick={() => load(c)} className="rounded-lg border px-3 py-1.5 hover:bg-slate-50">{c}</button>
        ))}
      </div>
      {isPending && <p role="status" className="text-sm text-blue-600">Updating...</p>}
      <ul aria-label="Products" className={isPending ? "opacity-50" : ""}>
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
          },
          note: "The old list stays visible (dimmed) while the new one loads, instead of flashing empty. <code>isPending</code> covers the whole async function.",
        },
        {
          label: "the pre-19 way: a loading flag",
          files: {
            "App.jsx": `import { useState } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  async function load(category) {
    setLoading(true);
    try {
      const result = await fetchProducts({ category });
      setItems(result.items);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 p-6">
      {["Phones", "Audio", "Books"].map((c) => (
        <button key={c} onClick={() => load(c)}>{c}</button>
      ))}
      {loading && <p role="status">Updating...</p>}
      <ul aria-label="Products">
        {items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
          },
          note: "This works too, but you manage the flag yourself (and must remember <code>finally</code>). The transition version also lets React interrupt the work if a more urgent update arrives.",
        },
      ],
    },
    {
      id: "w12-02",
      title: "Deferred search",
      difficulty: 2,
      prompt: `<p>Build a product search:</p>
<ul>
<li>A controlled input labelled <b>Search products</b>.</li>
<li>Below it, <code>&lt;ul aria-label="Results"&gt;</code> listing the names of all <code>products</code> (from <code>shopverse</code>) whose name contains the text, ignoring case. An empty search shows all 24.</li>
<li>When nothing matches, show <b>No matches</b> instead of the list.</li>
<li>Filter with a <b>deferred</b> copy of the query (<code>useDeferredValue</code>), and give the list the class <code>opacity-50</code> while it's stale.</li>
</ul>`,
      hint: [
        "<code>const deferredQuery = useDeferredValue(query);</code> and filter with <code>deferredQuery</code>.",
        "<code>const stale = query !== deferredQuery;</code>",
      ],
      files: {
        "App.jsx": `import { useDeferredValue, useMemo, useState } from "react";
import { products } from "shopverse";

export default function App() {
  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="block text-sm font-medium">
        Search products
        <input className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <ul aria-label="Results">
        {products.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
      },
      tests: `
test("shows every product with an empty search", () => {
  render(<App />);
  expect(within(screen.getByRole("list", { name: "Results" })).getAllByRole("listitem")).toHaveLength(24);
});
test("filters by name, ignoring case", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search products"), "AIR");
  await waitFor(() => expect(within(screen.getByRole("list", { name: "Results" })).getAllByRole("listitem")).toHaveLength(3));
  expect(screen.getByText("AirBuds Wireless")).toBeInTheDocument();
  expect(screen.getByText("Air Fryer 5L")).toBeInTheDocument();
  expect(screen.getByText("Ergo Office Chair")).toBeInTheDocument();
  expect(screen.getByLabelText("Search products")).toHaveValue("AIR");
});
test("shows No matches when nothing matches", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search products"), "zzz");
  expect(await screen.findByText("No matches")).toBeInTheDocument();
  expect(screen.queryByRole("list", { name: "Results" })).toBeNull();
});
test("clearing the search shows everything again", async () => {
  render(<App />);
  const input = screen.getByLabelText("Search products");
  await user.type(input, "yoga");
  await waitFor(() => expect(within(screen.getByRole("list", { name: "Results" })).getAllByRole("listitem")).toHaveLength(1));
  await user.clear(input);
  await waitFor(() => expect(within(screen.getByRole("list", { name: "Results" })).getAllByRole("listitem")).toHaveLength(24));
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useDeferredValue, useMemo, useState } from "react";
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
    <div className="max-w-sm space-y-3 p-6">
      <label className="block text-sm font-medium">
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      {results.length === 0 ? (
        <p className="text-slate-500">No matches</p>
      ) : (
        <ul aria-label="Results" className={stale ? "opacity-50" : ""}>
          {results.map((p) => <li key={p.id}>{p.name}</li>)}
        </ul>
      )}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useDeferredValue, useMemo, useState } from "react";
import { products } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const results = useMemo(
    () => products.filter((p: { name: string }) => p.name.toLowerCase().includes(deferredQuery.toLowerCase())),
    [deferredQuery]
  );
  const stale = query !== deferredQuery;

  return (
    <div className="max-w-sm space-y-3 p-6">
      <label className="block text-sm font-medium">
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      {results.length === 0 ? (
        <p className="text-slate-500">No matches</p>
      ) : (
        <ul aria-label="Results" className={stale ? "opacity-50" : ""}>
          {results.map((p: { id: number; name: string }) => <li key={p.id}>{p.name}</li>)}
        </ul>
      )}
    </div>
  );
}
`,
          },
          note: "The input always uses the latest <code>query</code>, so typing never lags; the list uses <code>deferredQuery</code>, which React may hold back while it's busy.",
        },
        {
          label: "without deferring",
          files: {
            "App.jsx": `import { useState } from "react";
import { products } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const results = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="p-6">
      <label>
        Search products
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {results.length ? (
        <ul aria-label="Results">{results.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      ) : (
        <p>No matches</p>
      )}
    </div>
  );
}
`,
          },
          note: "With 24 products this is just as fast. <code>useDeferredValue</code> pays off when the filtered list is large or each row is expensive to render; with a short list, keep it simple.",
        },
      ],
    },
    {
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
    },
    {
      id: "w12-04",
      title: "Context with use() and <Context value>",
      difficulty: 2,
      prompt: `<p>ShopVerse sells in several currencies.</p>
<ul>
<li>Export <code>CurrencyContext</code>, created with the default <code>"USD"</code>.</li>
<li>Export <code>Price({ amount, plain = false })</code>. With <code>plain</code>, render <code>&lt;span&gt;</code> with just <code>amount.toFixed(2)</code>, for example <b>29.00</b>. Otherwise read the currency with <code>use(CurrencyContext)</code> and render <b>29.00 EUR</b>.</li>
<li><code>App</code> provides <code>"EUR"</code> with the React 19 syntax <code>&lt;CurrencyContext value="EUR"&gt;</code> and shows <code>&lt;Price amount={699} /&gt;</code>.</li>
</ul>`,
      hint: ["<code>export const CurrencyContext = createContext(\"USD\");</code>", "<code>if (plain) return …;</code> first, then <code>const currency = use(CurrencyContext);</code>"],
      files: {
        "App.jsx": `import { createContext, use } from "react";

export function Price({ amount, plain = false }) {
  return <span>{amount.toFixed(2)} USD</span>;
}

export default function App() {
  return (
    <p className="p-6">
      Nova X1 Smartphone: <Price amount={699} />
    </p>
  );
}
`,
      },
      tests: `
test("defaults to USD", () => {
  render(<mod.Price amount={10} />);
  expect(screen.getByText("10.00 USD")).toBeInTheDocument();
});
test("reads the currency from the nearest provider", () => {
  const { CurrencyContext, Price } = mod;
  render(<CurrencyContext value="SEK"><Price amount={10} /></CurrencyContext>);
  expect(screen.getByText("10.00 SEK")).toBeInTheDocument();
});
test("plain shows only the number", () => {
  const { container } = render(<mod.Price amount={29} plain />);
  expect(container.textContent).toBe("29.00");
});
test("App shows the price in EUR", () => {
  render(<App />);
  expect(screen.getByText("699.00 EUR")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { createContext, use } from "react";

export const CurrencyContext = createContext("USD");

export function Price({ amount, plain = false }) {
  if (plain) return <span>{amount.toFixed(2)}</span>;
  const currency = use(CurrencyContext);
  return <span>{amount.toFixed(2)} {currency}</span>;
}

export default function App() {
  return (
    <CurrencyContext value="EUR">
      <p className="p-6">
        Nova X1 Smartphone: <Price amount={699} />
      </p>
    </CurrencyContext>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { createContext, use } from "react";

type Currency = "USD" | "EUR" | "SEK" | "INR";
export const CurrencyContext = createContext<Currency>("USD");

export function Price({ amount, plain = false }: { amount: number; plain?: boolean }) {
  if (plain) return <span>{amount.toFixed(2)}</span>;
  const currency = use(CurrencyContext);
  return <span>{amount.toFixed(2)} {currency}</span>;
}

export default function App() {
  return (
    <CurrencyContext value="EUR">
      <p className="p-6">
        Nova X1 Smartphone: <Price amount={699} />
      </p>
    </CurrencyContext>
  );
}
`,
          },
          note: "<code>use()</code> may come after the early return; <code>useContext</code> may not, because of the rules of hooks.",
        },
        {
          label: "useContext and .Provider (still valid)",
          files: {
            "App.jsx": `import { createContext, useContext } from "react";

export const CurrencyContext = createContext("USD");

export function Price({ amount, plain = false }) {
  const currency = useContext(CurrencyContext);
  return <span>{plain ? amount.toFixed(2) : amount.toFixed(2) + " " + currency}</span>;
}

export default function App() {
  return (
    <CurrencyContext.Provider value="EUR">
      <p className="p-6">Nova X1 Smartphone: <Price amount={699} /></p>
    </CurrencyContext.Provider>
  );
}
`,
          },
          note: "Pre-19 code looks like this and still works. Note the hook has to run before the condition, every render.",
        },
      ],
    },
    {
      id: "w12-05",
      title: "Sign in with useActionState",
      difficulty: 3,
      prompt: `<p>Build the sign-in form with a form <b>Action</b>:</p>
<ul>
<li>Inputs labelled <b>Email</b> (<code>name="email"</code>) and <b>Password</b> (<code>name="password"</code>, <code>type="password"</code>).</li>
<li>Use <code>useActionState</code>: the action calls <code>login(email, password)</code> from <code>shopverse</code> (the password is <code>secret</code>).</li>
<li>While pending, the submit button reads <b>Signing in...</b> and is disabled; otherwise it reads <b>Sign in</b>.</li>
<li>On failure, show the error message in <code>&lt;p role="alert"&gt;</code>. On success, show <b>Welcome, </b> and the user's name (for example <b>Welcome, Aarav Sharma</b>).</li>
</ul>`,
      hint: [
        "<code>const [state, formAction, isPending] = useActionState(signIn, {});</code> and <code>&lt;form action={formAction}&gt;</code>.",
        "In <code>signIn(prev, formData)</code>: <code>try { return { user: await login(formData.get(\"email\"), formData.get(\"password\")) }; } catch (e) { return { error: e.message }; }</code>",
      ],
      files: {
        "App.jsx": `import { useActionState } from "react";
import { login } from "shopverse";

export default function App() {
  return (
    <form onSubmit={(e) => e.preventDefault()} className="max-w-xs space-y-3 p-6">
      <label className="block text-sm font-medium">
        Email
        <input name="email" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <button className="w-full rounded-lg bg-blue-600 py-2 text-white">Sign in</button>
    </form>
  );
}
`,
      },
      tests: `
async function fill(email, password) {
  await user.clear(screen.getByLabelText("Email"));
  await user.type(screen.getByLabelText("Email"), email);
  await user.clear(screen.getByLabelText("Password"));
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}
test("shows the error for a wrong password", async () => {
  render(<App />);
  await fill("aarav@example.com", "nope");
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password");
});
test("welcomes the user on success", async () => {
  render(<App />);
  await fill("aarav@example.com", "secret");
  expect(await screen.findByText("Welcome, Aarav Sharma")).toBeInTheDocument();
  expect(api.calls("login")[0].args).toEqual(["aarav@example.com"]);
});
test("the button shows Signing in... and is disabled while pending", async () => {
  api.setDelay(250);
  render(<App />);
  await fill("emma@example.com", "secret");
  const btn = await screen.findByRole("button", { name: "Signing in..." });
  expect(btn).toBeDisabled();
  expect(await screen.findByText("Welcome, Emma Johansson")).toBeInTheDocument();
});
test("the error goes away after a successful retry", async () => {
  render(<App />);
  await fill("liam@example.com", "x");
  await screen.findByRole("alert");
  await fill("liam@example.com", "secret");
  expect(await screen.findByText("Welcome, Liam Smith")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useActionState } from "react";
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

  return (
    <form action={formAction} className="max-w-xs space-y-3 p-6">
      <label className="block text-sm font-medium">
        Email
        <input name="email" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <button disabled={isPending} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
        {isPending ? "Signing in..." : "Sign in"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state.user && <p className="text-green-700">Welcome, {state.user.name}</p>}
    </form>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useActionState } from "react";
import { login } from "shopverse";

type User = { id: number; name: string; email: string };
type State = { user?: User; error?: string };

async function signIn(prev: State, formData: FormData): Promise<State> {
  try {
    const user = await login(String(formData.get("email")), String(formData.get("password")));
    return { user };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export default function App() {
  const [state, formAction, isPending] = useActionState<State, FormData>(signIn, {});

  return (
    <form action={formAction} className="max-w-xs space-y-3 p-6">
      <label className="block text-sm font-medium">
        Email
        <input name="email" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <button disabled={isPending} className="w-full rounded-lg bg-blue-600 py-2 text-white disabled:opacity-50">
        {isPending ? "Signing in..." : "Sign in"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state.user && <p className="text-green-700">Welcome, {state.user.name}</p>}
    </form>
  );
}
`,
          },
          note: "No <code>useState</code> for the fields, no <code>preventDefault</code>, no manual pending flag. Each submission returns a fresh state, so an old error disappears automatically.",
        },
        {
          label: "onSubmit + useTransition",
          files: {
            "App.jsx": `import { useState, useTransition } from "react";
import { login } from "shopverse";

export default function App() {
  const [state, setState] = useState({});
  const [isPending, startTransition] = useTransition();

  function onSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        const user = await login(formData.get("email"), formData.get("password"));
        startTransition(() => setState({ user }));
      } catch (err) {
        startTransition(() => setState({ error: err.message }));
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="p-6">
      <label>Email <input name="email" /></label>
      <label>Password <input name="password" type="password" /></label>
      <button disabled={isPending}>{isPending ? "Signing in..." : "Sign in"}</button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.user && <p>Welcome, {state.user.name}</p>}
    </form>
  );
}
`,
          },
          note: "This is what <code>useActionState</code> does for you behind the scenes. You'll still see this shape in codebases written before React 19.",
        },
      ],
    },
    {
      id: "w12-06",
      title: "A SubmitButton with useFormStatus",
      difficulty: 3,
      prompt: `<p>Export a reusable <code>SubmitButton({ children, pendingText })</code> that uses <code>useFormStatus</code> (from <code>react-dom</code>): while the form around it is submitting it is disabled and shows <code>pendingText</code>; otherwise it shows <code>children</code>.</p>
<p>Use it in <code>App</code>'s quick-order form for <b>AirBuds Wireless</b> (product id <b>8</b>):</p>
<ul>
<li>A select labelled <b>Quantity</b> (<code>name="qty"</code>) with options 1, 2 and 3.</li>
<li><code>&lt;SubmitButton pendingText="Placing order..."&gt;Place order&lt;/SubmitButton&gt;</code></li>
<li>The form's action calls <code>placeOrder([{ id: 8, qty }])</code> with <code>qty</code> as a number, then shows <code>&lt;p role="status"&gt;Order #<i>orderId</i> placed&lt;/p&gt;</code>.</li>
</ul>`,
      hint: [
        "<code>const { pending } = useFormStatus();</code> must be inside the button component, not in App.",
        "In the action: <code>const qty = Number(formData.get(\"qty\"));</code>",
      ],
      files: {
        "App.jsx": `import { useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder } from "shopverse";

export function SubmitButton({ children, pendingText }) {
  return <button className="rounded-lg bg-blue-600 px-4 py-2 text-white">{children}</button>;
}

export default function App() {
  return (
    <form className="max-w-xs space-y-3 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <SubmitButton pendingText="Placing order...">Place order</SubmitButton>
    </form>
  );
}
`,
      },
      tests: `
test("SubmitButton shows pendingText and is disabled while its form submits", async () => {
  render(
    <form action={async () => { await sleep(250); }}>
      <mod.SubmitButton pendingText="Saving...">Save</mod.SubmitButton>
    </form>
  );
  await user.click(screen.getByRole("button", { name: "Save" }));
  const btn = await screen.findByRole("button", { name: "Saving..." });
  expect(btn).toBeDisabled();
  expect(await screen.findByRole("button", { name: "Save" })).toBeEnabled();
});
test("App places the order with the chosen quantity", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Quantity"), "2");
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(await screen.findByRole("status")).toHaveTextContent(/^Order #\\d+ placed$/);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 8, qty: 2 }]);
});
test("App shows Placing order... while pending", async () => {
  api.setDelay(250);
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(await screen.findByRole("button", { name: "Placing order..." })).toBeDisabled();
  await screen.findByRole("status");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder } from "shopverse";

export function SubmitButton({ children, pendingText }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
      {pending ? pendingText : children}
    </button>
  );
}

export default function App() {
  const [order, setOrder] = useState(null);

  async function quickOrder(formData) {
    const qty = Number(formData.get("qty"));
    const result = await placeOrder([{ id: 8, qty }]);
    setOrder(result);
  }

  return (
    <form action={quickOrder} className="max-w-xs space-y-3 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <label className="block text-sm font-medium">
        Quantity
        <select name="qty" className="mt-1 block rounded-lg border px-3 py-2">
          <option>1</option>
          <option>2</option>
          <option>3</option>
        </select>
      </label>
      <SubmitButton pendingText="Placing order...">Place order</SubmitButton>
      {order && <p role="status" className="text-green-700">Order #{order.orderId} placed</p>}
    </form>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder } from "shopverse";

type SubmitButtonProps = { children: React.ReactNode; pendingText: string };

export function SubmitButton({ children, pendingText }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
      {pending ? pendingText : children}
    </button>
  );
}

export default function App() {
  const [order, setOrder] = useState<{ orderId: number; total: number } | null>(null);

  async function quickOrder(formData: FormData) {
    const qty = Number(formData.get("qty"));
    const result = await placeOrder([{ id: 8, qty }]);
    setOrder(result);
  }

  return (
    <form action={quickOrder} className="max-w-xs space-y-3 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <label className="block text-sm font-medium">
        Quantity
        <select name="qty" className="mt-1 block rounded-lg border px-3 py-2">
          <option>1</option>
          <option>2</option>
          <option>3</option>
        </select>
      </label>
      <SubmitButton pendingText="Placing order...">Place order</SubmitButton>
      {order && <p role="status" className="text-green-700">Order #{order.orderId} placed</p>}
    </form>
  );
}
`,
          },
          note: "<code>SubmitButton</code> needs no props about loading: it asks the form it sits in. Drop it into any form with an action and it just works. Form values are always strings, hence <code>Number(…)</code>.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder } from "shopverse";
export function SubmitButton({ children, pendingText, pending }) {
  return <button disabled={pending}>{pending ? pendingText : children}</button>;
}
export default function App() {
  const [order, setOrder] = useState(null);
  const { pending } = useFormStatus();
  async function quickOrder(formData) {
    setOrder(await placeOrder([{ id: 8, qty: Number(formData.get("qty")) }]));
  }
  return (
    <form action={quickOrder}>
      <label>Quantity<select name="qty"><option>1</option><option>2</option><option>3</option></select></label>
      <SubmitButton pending={pending} pendingText="Placing order...">Place order</SubmitButton>
      {order && <p role="status">Order #{order.orderId} placed</p>}
    </form>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w12-07",
      title: "An optimistic wishlist",
      difficulty: 3,
      prompt: `<p>Make the <b>Wishlist (N)</b> button feel instant:</p>
<ul>
<li>It starts at <b>Wishlist (0)</b>.</li>
<li>On click, the count goes up <b>immediately</b> (use <code>useOptimistic</code>), while the save request <code>placeOrder([{ id: 1, qty: 1 }])</code> runs.</li>
<li>When the request succeeds, the real count goes up by one.</li>
<li>If it fails, the count goes back and <code>&lt;p role="alert"&gt;Could not save&lt;/p&gt;</code> appears.</li>
</ul>`,
      hint: [
        "<code>const [optimisticCount, addOptimistic] = useOptimistic(count, (current, n) =&gt; current + n);</code>",
        "Inside <code>startTransition(async () =&gt; { addOptimistic(1); … await placeOrder(…) … })</code>.",
        "Wrap the state updates after the <code>await</code> in <code>startTransition(() =&gt; …)</code> too.",
      ],
      files: {
        "App.jsx": `import { useOptimistic, useState, useTransition } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState(null);

  async function add() {
    try {
      await placeOrder([{ id: 1, qty: 1 }]);
      setCount((c) => c + 1);
    } catch {
      setError("Could not save");
    }
  }

  return (
    <div className="space-y-2 p-6">
      <button onClick={add} className="rounded-full border px-4 py-2">Wishlist ({count})</button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
`,
      },
      tests: `
test("starts at Wishlist (0)", () => {
  render(<App />);
  expect(screen.getByRole("button")).toHaveTextContent("Wishlist (0)");
});
test("updates immediately, before the server answers", async () => {
  api.setDelay(300);
  render(<App />);
  await user.click(screen.getByRole("button", { name: /Wishlist/ }));
  expect(screen.getByRole("button", { name: /Wishlist/ })).toHaveTextContent("Wishlist (1)");
  expect(api.calls("placeOrder")).toHaveLength(1);
});
test("keeps the new count once saved", async () => {
  api.setDelay(100);
  render(<App />);
  await user.click(screen.getByRole("button", { name: /Wishlist/ }));
  await sleep(300);
  expect(screen.getByRole("button", { name: /Wishlist/ })).toHaveTextContent("Wishlist (1)");
  expect(screen.queryByRole("alert")).toBeNull();
});
test("rolls back and shows an error when saving fails", async () => {
  api.setDelay(200);
  api.failNext("Network error");
  render(<App />);
  await user.click(screen.getByRole("button", { name: /Wishlist/ }));
  expect(screen.getByRole("button", { name: /Wishlist/ })).toHaveTextContent("Wishlist (1)");
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not save");
  expect(screen.getByRole("button", { name: /Wishlist/ })).toHaveTextContent("Wishlist (0)");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useOptimistic, useState, useTransition } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState(null);
  const [optimisticCount, addOptimistic] = useOptimistic(count, (current, n) => current + n);
  const [, startTransition] = useTransition();

  function add() {
    startTransition(async () => {
      addOptimistic(1);
      setError(null);
      try {
        await placeOrder([{ id: 1, qty: 1 }]);
        startTransition(() => setCount((c) => c + 1));
      } catch {
        startTransition(() => setError("Could not save"));
      }
    });
  }

  return (
    <div className="space-y-2 p-6">
      <button onClick={add} className="rounded-full border px-4 py-2 hover:bg-slate-50">Wishlist ({optimisticCount})</button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useOptimistic, useState, useTransition } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [optimisticCount, addOptimistic] = useOptimistic(count, (current: number, n: number) => current + n);
  const [, startTransition] = useTransition();

  function add() {
    startTransition(async () => {
      addOptimistic(1);
      setError(null);
      try {
        await placeOrder([{ id: 1, qty: 1 }]);
        startTransition(() => setCount((c) => c + 1));
      } catch {
        startTransition(() => setError("Could not save"));
      }
    });
  }

  return (
    <div className="space-y-2 p-6">
      <button onClick={add} className="rounded-full border px-4 py-2 hover:bg-slate-50">Wishlist ({optimisticCount})</button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
`,
          },
          note: "There's no rollback code: when the transition ends, <code>optimisticCount</code> falls back to the real <code>count</code>, which only changed if the save worked.",
        },
        {
          label: "as a form action",
          files: {
            "App.jsx": `import { useOptimistic, useState } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState(null);
  const [optimisticCount, addOptimistic] = useOptimistic(count, (current, n) => current + n);

  async function addAction() {
    addOptimistic(1);
    setError(null);
    try {
      await placeOrder([{ id: 1, qty: 1 }]);
      setCount((c) => c + 1);
    } catch {
      setError("Could not save");
    }
  }

  return (
    <form action={addAction} className="p-6">
      <button className="rounded-full border px-4 py-2">Wishlist ({optimisticCount})</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
`,
          },
          note: "A form action already runs inside a transition, so no <code>useTransition</code> is needed. Good when the button is a real submit button anyway.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { placeOrder } from "shopverse";
export default function App() {
  const [count, setCount] = useState(0);
  const [error, setError] = useState(null);
  async function add() {
    setError(null);
    try { await placeOrder([{ id: 1, qty: 1 }]); setCount((c) => c + 1); }
    catch { setError("Could not save"); }
  }
  return <div><button onClick={add}>Wishlist ({count})</button>{error && <p role="alert">{error}</p>}</div>;
}
`,
          },
        },
      ],
    },
    {
      id: "w12-08",
      title: "ref is just a prop",
      difficulty: 2,
      prompt: `<p>Finish the exported <code>TextField({ label, ref, ...props })</code> so that a <code>ref</code> passed to it reaches the real <code>&lt;input&gt;</code> (React 19: no <code>forwardRef</code> needed). The input must be labelled by <code>label</code>.</p>
<p>In <code>App</code>, render <code>&lt;TextField label="Search" ref={searchRef} /&gt;</code> and a button <b>Focus search</b> that focuses it.</p>`,
      hint: ["Put <code>ref={ref}</code> on the <code>&lt;input&gt;</code>.", "App: <code>const searchRef = useRef(null);</code> and <code>onClick={() =&gt; searchRef.current.focus()}</code>"],
      files: {
        "App.jsx": `import { useRef } from "react";

export function TextField({ label, ...props }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      <input {...props} className="block w-full rounded-lg border px-3 py-2" />
    </label>
  );
}

export default function App() {
  return (
    <div className="max-w-xs space-y-3 p-6">
      <TextField label="Search" />
      <button className="rounded-lg border px-3 py-1.5">Focus search</button>
    </div>
  );
}
`,
      },
      tests: `
test("a ref passed to TextField points at the input", () => {
  const ref = React.createRef();
  render(<mod.TextField label="Email" ref={ref} />);
  expect(ref.current).toBeTruthy();
  expect(ref.current.tagName).toBe("INPUT");
  expect(ref.current).toBe(screen.getByLabelText("Email"));
});
test("other props reach the input", () => {
  render(<mod.TextField label="Email" placeholder="you@example.com" type="email" />);
  expect(screen.getByLabelText("Email")).toHaveAttribute("placeholder", "you@example.com");
  expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
});
test("Focus search focuses the Search field", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Focus search" }));
  expect(screen.getByLabelText("Search")).toHaveFocus();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useRef } from "react";

export function TextField({ label, ref, ...props }) {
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
}
`,
          },
          ts: {
            "App.tsx": `import { useRef } from "react";

type TextFieldProps = { label: string; ref?: React.Ref<HTMLInputElement> } & React.InputHTMLAttributes<HTMLInputElement>;

export function TextField({ label, ref, ...props }: TextFieldProps) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      <input ref={ref} {...props} className="block w-full rounded-lg border px-3 py-2" />
    </label>
  );
}

export default function App() {
  const searchRef = useRef<HTMLInputElement>(null);
  return (
    <div className="max-w-xs space-y-3 p-6">
      <TextField label="Search" ref={searchRef} />
      <button onClick={() => searchRef.current?.focus()} className="rounded-lg border px-3 py-1.5">Focus search</button>
    </div>
  );
}
`,
          },
          note: "In React 19, <code>ref</code> arrives in props like anything else. TypeScript: <code>React.Ref&lt;HTMLInputElement&gt;</code> for the prop, <code>useRef&lt;HTMLInputElement&gt;(null)</code> for the ref.",
        },
        {
          label: "forwardRef (older code)",
          files: {
            "App.jsx": `import { forwardRef, useRef } from "react";

export const TextField = forwardRef(function TextField({ label, ...props }, ref) {
  return (
    <label className="block">
      {label}
      <input ref={ref} {...props} />
    </label>
  );
});

export default function App() {
  const searchRef = useRef(null);
  return (
    <div className="p-6">
      <TextField label="Search" ref={searchRef} />
      <button onClick={() => searchRef.current.focus()}>Focus search</button>
    </div>
  );
}
`,
          },
          note: "<code>forwardRef</code> still works, and you'll see it in many libraries, but it's no longer needed in new code.",
        },
      ],
    },
    {
      id: "w12-09",
      title: "Page title and meta tags",
      difficulty: 2,
      prompt: `<p>Finish the exported <code>ProductPage({ product })</code>: besides the <code>&lt;h1&gt;</code> with the product name, render</p>
<ul>
<li><code>&lt;title&gt;</code> with <b><i>name</i> | ShopVerse</b>, for example <b>Nova X1 Smartphone | ShopVerse</b></li>
<li><code>&lt;meta name="description"&gt;</code> whose <code>content</code> is the product's <code>description</code></li>
</ul>
<p><code>App</code> shows the first product from <code>shopverse</code>'s <code>products</code>, and a button <b>Show AeroBook 14</b> switches to the product with id 4.</p>`,
      hint: ["React moves <code>&lt;title&gt;</code> into the page's head for you, wherever you render it.", "<code>&lt;title&gt;{product.name + \" | ShopVerse\"}&lt;/title&gt;</code>: give <code>&lt;title&gt;</code> a single string."],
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
    },
    {
      id: "w12-10",
      title: "BOSS: One-click checkout",
      difficulty: 4,
      prompt: `<p>Build ShopVerse's checkout for <b>AirBuds Wireless</b> (product id <b>8</b>, price <b>$99</b>) with React 19 APIs. Export <code>SubmitButton</code> and the default <code>App</code>.</p>
<ul>
<li>The page title is <b>Checkout | ShopVerse</b> (render a <code>&lt;title&gt;</code>).</li>
<li>A select labelled <b>Quantity</b> (<code>name="qty"</code>, options 1 to 5) and an input labelled <b>Email</b> (<code>name="email"</code>).</li>
<li>A line <b>Total: $99.00</b> that updates as soon as the quantity changes (for example <b>Total: $198.00</b>). Use <code>formatPrice</code>.</li>
<li><code>SubmitButton({ children, pendingText })</code> uses <code>useFormStatus</code>; the form uses <code>&lt;SubmitButton pendingText="Processing..."&gt;Pay now&lt;/SubmitButton&gt;</code>.</li>
<li>The form's action comes from <code>useActionState</code>:
  <ul>
  <li>If the email has no <code>@</code>, return the error <b>Enter a valid email</b> without calling the API.</li>
  <li>Otherwise call <code>placeOrder([{ id: 8, qty }])</code>. If it rejects, return its error message (for example <b>Payment declined</b>).</li>
  </ul></li>
<li>Errors appear in <code>&lt;p role="alert"&gt;</code> and the form stays.</li>
<li>On success, the form is replaced by <code>&lt;p role="status"&gt;Order #<i>orderId</i> confirmed: <i>formatPrice(total)</i>&lt;/p&gt;</code>, for example <b>Order #2001 confirmed: $297.00</b>.</li>
</ul>`,
      hint: [
        "Keep the quantity in state (a controlled select) for the live total; the action can still read it from <code>formData</code>.",
        "The action returns state objects: <code>{ error }</code> or <code>{ order }</code>. Render the success message instead of the form when <code>state.order</code> exists.",
        "<code>SubmitButton</code> must be a separate component for <code>useFormStatus</code> to see the form.",
      ],
      files: {
        "App.jsx": `import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder, formatPrice } from "shopverse";

export function SubmitButton({ children, pendingText }) {
  return <button className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white">{children}</button>;
}

export default function App() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-bold">Checkout</h1>
      <p>AirBuds Wireless</p>
      <form className="space-y-3">
        <SubmitButton pendingText="Processing...">Pay now</SubmitButton>
      </form>
    </main>
  );
}
`,
      },
      tests: `
async function pay({ qty, email }) {
  if (qty) await user.selectOptions(screen.getByLabelText("Quantity"), String(qty));
  if (email) await user.type(screen.getByLabelText("Email"), email);
  await user.click(screen.getByRole("button", { name: "Pay now" }));
}
test("sets the page title", async () => {
  render(<App />);
  await waitFor(() => expect(document.title).toBe("Checkout | ShopVerse"));
});
test("the total follows the quantity", async () => {
  render(<App />);
  expect(screen.getByText("Total: $99.00")).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText("Quantity"), "2");
  expect(screen.getByText("Total: $198.00")).toBeInTheDocument();
});
test("rejects an email without @ and doesn't call the API", async () => {
  render(<App />);
  await pay({ email: "aarav.example.com" });
  expect(await screen.findByRole("alert")).toHaveTextContent("Enter a valid email");
  expect(api.calls("placeOrder")).toHaveLength(0);
  expect(screen.getByRole("button", { name: "Pay now" })).toBeInTheDocument();
});
test("shows Processing... while paying", async () => {
  api.setDelay(250);
  render(<App />);
  await pay({ email: "aarav@example.com" });
  expect(await screen.findByRole("button", { name: "Processing..." })).toBeDisabled();
  await screen.findByRole("status");
});
test("confirms the order with its total", async () => {
  render(<App />);
  await pay({ qty: 3, email: "aarav@example.com" });
  expect(await screen.findByRole("status")).toHaveTextContent(/^Order #\\d+ confirmed: \\$297\\.00$/);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 8, qty: 3 }]);
  expect(screen.queryByRole("button", { name: "Pay now" })).toBeNull();
});
test("shows the API's error and keeps the form", async () => {
  api.failNext("Payment declined");
  render(<App />);
  await pay({ email: "aarav@example.com" });
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByRole("button", { name: "Pay now" })).toBeInTheDocument();
  expect(screen.queryByRole("status")).toBeNull();
});
test("SubmitButton reflects its form's status", async () => {
  render(<form action={async () => { await sleep(200); }}><mod.SubmitButton pendingText="Wait">Go</mod.SubmitButton></form>);
  await user.click(screen.getByRole("button", { name: "Go" }));
  expect(await screen.findByRole("button", { name: "Wait" })).toBeDisabled();
  expect(await screen.findByRole("button", { name: "Go" })).toBeEnabled();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder, formatPrice } from "shopverse";

const PRICE = 99;

export function SubmitButton({ children, pendingText }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50">
      {pending ? pendingText : children}
    </button>
  );
}

async function checkout(prev, formData) {
  const email = String(formData.get("email") || "");
  const qty = Number(formData.get("qty"));
  if (!email.includes("@")) return { error: "Enter a valid email" };
  try {
    const order = await placeOrder([{ id: 8, qty }]);
    return { order };
  } catch (e) {
    return { error: e.message };
  }
}

export default function App() {
  const [qty, setQty] = useState(1);
  const [state, formAction] = useActionState(checkout, {});

  return (
    <main className="mx-auto max-w-sm space-y-4 p-6">
      <title>Checkout | ShopVerse</title>
      <h1 className="text-xl font-bold">Checkout</h1>
      <p>AirBuds Wireless</p>
      {state.order ? (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">
          Order #{state.order.orderId} confirmed: {formatPrice(state.order.total)}
        </p>
      ) : (
        <form action={formAction} className="space-y-3">
          <label className="block text-sm font-medium">
            Quantity
            <select name="qty" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mt-1 block w-full rounded-lg border px-3 py-2">
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Email
            <input name="email" className="mt-1 block w-full rounded-lg border px-3 py-2" />
          </label>
          <p className="font-semibold">Total: {formatPrice(PRICE * qty)}</p>
          {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
          <SubmitButton pendingText="Processing...">Pay now</SubmitButton>
        </form>
      )}
    </main>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder, formatPrice } from "shopverse";

const PRICE = 99;
type Order = { orderId: number; total: number };
type State = { order?: Order; error?: string };

export function SubmitButton({ children, pendingText }: { children: React.ReactNode; pendingText: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50">
      {pending ? pendingText : children}
    </button>
  );
}

async function checkout(prev: State, formData: FormData): Promise<State> {
  const email = String(formData.get("email") || "");
  const qty = Number(formData.get("qty"));
  if (!email.includes("@")) return { error: "Enter a valid email" };
  try {
    const order: Order = await placeOrder([{ id: 8, qty }]);
    return { order };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export default function App() {
  const [qty, setQty] = useState(1);
  const [state, formAction] = useActionState<State, FormData>(checkout, {});

  return (
    <main className="mx-auto max-w-sm space-y-4 p-6">
      <title>Checkout | ShopVerse</title>
      <h1 className="text-xl font-bold">Checkout</h1>
      <p>AirBuds Wireless</p>
      {state.order ? (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">
          Order #{state.order.orderId} confirmed: {formatPrice(state.order.total)}
        </p>
      ) : (
        <form action={formAction} className="space-y-3">
          <label className="block text-sm font-medium">
            Quantity
            <select name="qty" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mt-1 block w-full rounded-lg border px-3 py-2">
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Email
            <input name="email" className="mt-1 block w-full rounded-lg border px-3 py-2" />
          </label>
          <p className="font-semibold">Total: {formatPrice(PRICE * qty)}</p>
          {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
          <SubmitButton pendingText="Processing...">Pay now</SubmitButton>
        </form>
      )}
    </main>
  );
}
`,
          },
          note: "Validation, the API call and error handling all live in one plain async function that returns state. The component only renders whatever state it gets. That same function could become a Server Action in a framework.",
        },
      ],
      explain: "This is the shape of most forms in modern React: an action that validates and calls the server, <code>useActionState</code> for the result, <code>useFormStatus</code> for buttons, and optimistic updates where waiting would feel slow.",
    },
  ],
});
