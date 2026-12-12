/**
 * The capstone storefront: a Next.js (App Router) app with shadcn/ui components and a Redux Toolkit cart.
 *
 * It is written once, as seven stages. A stage lists the files its challenge asks the learner to write (`SOLUTION`),
 * and the starter of stage k is the project as stage k-1 left it, with stage k's files replaced by TODO stubs. So a
 * learner who is stuck can always continue from a known good state: the previous challenge's solution.
 */
import type { Files } from "../types";
import { badge, button, card, globalsCss, input, label, utils } from "../w16-shadcn-ui/ui";

export type Stage = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const STAGES: Stage[] = [1, 2, 3, 4, 5, 6, 7];

// ------------------------------------------------------------------------------------------------------ the base
/** Given in every starter: the shadcn components, the theme, the layout and the pages that are not part of a ticket. */
export const BASE: Files = {
  "lib/utils.js": utils,
  "app/globals.css": globalsCss,
  "components/ui/button.jsx": button,
  "components/ui/card.jsx": card,
  "components/ui/badge.jsx": badge,
  "components/ui/input.jsx": input,
  "components/ui/label.jsx": label,

  "app/layout.jsx": `import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import StoreProvider from "@/components/StoreProvider";

export const metadata = { title: { template: "%s | ShopVerse", default: "ShopVerse" } };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <StoreProvider>
          <SiteHeader />
          <main className="mx-auto max-w-5xl p-6">{children}</main>
        </StoreProvider>
      </body>
    </html>
  );
}
`,
  "components/SiteHeader.jsx": `import Link from "next/link";
import CartLink from "@/components/CartLink";
import ThemeToggle from "@/components/ThemeToggle";

export default function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-3">
        <Link href="/" className="font-bold">
          ShopVerse
        </Link>
        <nav aria-label="Main" className="flex flex-1 gap-4 text-sm">
          <Link href="/products">Products</Link>
        </nav>
        <ThemeToggle />
        <CartLink />
      </div>
    </header>
  );
}
`,
  "app/page.jsx": `import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <section className="space-y-4 py-10 text-center">
      <h1 className="text-4xl font-bold tracking-tight">Welcome to ShopVerse</h1>
      <p className="text-muted-foreground">Phones, laptops, audio and more.</p>
      <Button asChild size="lg">
        <Link href="/products">Shop all products</Link>
      </Button>
    </section>
  );
}
`,
  "app/orders/[id]/page.jsx": `import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Order confirmed" };

export default async function OrderPage({ params }) {
  const { id } = await params;
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Order #{id} confirmed</h1>
      <p className="text-muted-foreground">Thank you! We will email you when it ships.</p>
      <Button asChild variant="outline">
        <Link href="/products">Continue shopping</Link>
      </Button>
    </section>
  );
}
`,
};

// ------------------------------------------------------------------------------------------------ the stub files
const todo = (path: string, what: string, body: string) => `// TODO (${path}): ${what}\n${body}`;

/** What a file looks like before its ticket: TODO stubs, and for files other code already imports, a working placeholder. */
export const STUB: Files = {
  "app/products/page.jsx": todo("ticket 1", "the catalogue page", `export default function ProductsPage() {\n  return <h1>Products</h1>;\n}\n`),
  "components/ProductCard.jsx": todo("ticket 1", "a card for one product", `export default function ProductCard({ product }) {\n  return <div>{product.name}</div>;\n}\n`),
  "app/products/[id]/page.jsx": todo("ticket 2", "the product page", `export default function ProductPage() {\n  return <h1>Product</h1>;\n}\n`),
  "app/products/[id]/loading.jsx": todo("ticket 2", "the loading skeleton", `export default function Loading() {\n  return null;\n}\n`),
  "app/products/[id]/not-found.jsx": todo("ticket 2", "the product not-found screen", `export default function ProductNotFound() {\n  return null;\n}\n`),
  "lib/cartSlice.js": todo(
    "ticket 3",
    "the cart slice and its selectors",
    `import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] }, // items: [{ id, name, price, stock, qty }]
  reducers: {
    // itemAdded, quantityChanged, itemRemoved, cartCleared
  },
});

export const { itemAdded, quantityChanged, itemRemoved, cartCleared } = cartSlice.actions;
export default cartSlice.reducer;

export const selectCartItems = (state) => [];
export const selectCartCount = (state) => 0;
export const selectCartTotal = (state) => 0;
export const selectQtyInCart = (state, id) => 0;
`,
  ),
  "lib/store.js": todo("ticket 3", "the store", `export function makeStore(preloadedState) {\n  return undefined;\n}\n`),
  "components/StoreProvider.jsx": todo(
    "ticket 3",
    "provide a store to the client components (the layout already wraps the app in this)",
    `"use client";\n\nexport default function StoreProvider({ children }) {\n  return children;\n}\n`,
  ),
  "components/AddToCart.jsx": todo(
    "ticket 4",
    "the Add to cart button",
    `export default function AddToCart({ id, name, price, stock }) {
  return <p className="text-sm text-muted-foreground">Add to cart: coming soon ({name}, stock {stock})</p>;
}
`,
  ),
  "components/CartLink.jsx": todo(
    "ticket 4",
    "the header's cart link with the item count",
    `import Link from "next/link";\n\nexport default function CartLink() {\n  return <Link href="/cart">Cart</Link>;\n}\n`,
  ),
  "components/CartView.jsx": todo("ticket 5", "the cart lines", `"use client";\n\nexport default function CartView() {\n  return <p>Your cart</p>;\n}\n`),
  "app/cart/page.jsx": todo("ticket 5", "the cart page", `export default function CartPage() {\n  return <h1>Your cart</h1>;\n}\n`),
  "components/CheckoutForm.jsx": todo("ticket 6", "the checkout form", `"use client";\n\nexport default function CheckoutForm() {\n  return null;\n}\n`),
  "app/cart/actions.js": todo("ticket 6", "the checkout Server Action", `"use server";\n\nexport async function checkout(prevState, formData) {\n  return {};\n}\n`),
  "components/ThemeToggle.jsx": todo("ticket 7", "the light / dark switch", `"use client";\n\nexport default function ThemeToggle() {\n  return null;\n}\n`),
  "app/products/error.jsx": todo("ticket 7", "the error screen for the catalogue", `"use client";\n\nexport default function ProductsError() {\n  return null;\n}\n`),
};

/** Stubs that earlier files already import: they are part of every starter before their ticket. */
const NEEDED_EARLY = [
  "components/StoreProvider.jsx",
  "components/AddToCart.jsx",
  "components/CartLink.jsx",
  "components/CheckoutForm.jsx",
  "components/ThemeToggle.jsx",
];

// ------------------------------------------------------------------------------------------------------ solutions
const cartSliceFile = (hydrate: boolean) => `import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] }, // items: [{ id, name, price, stock, qty }]
  reducers: {
    itemAdded(state, action) {
      const { id, name, price, stock } = action.payload;
      const line = state.items.find((i) => i.id === id);
      if (line) line.qty = Math.min(stock, line.qty + 1);
      else if (stock > 0) state.items.push({ id, name, price, stock, qty: 1 });
    },
    quantityChanged(state, action) {
      const { id, qty } = action.payload;
      const line = state.items.find((i) => i.id === id);
      if (!line) return;
      if (qty <= 0) state.items = state.items.filter((i) => i.id !== id);
      else line.qty = Math.min(line.stock, qty);
    },
    itemRemoved(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    cartCleared(state) {
      state.items = [];
    },${
      hydrate
        ? `
    // Replaces the cart with the one saved in this browser (see StoreProvider)
    cartHydrated(state, action) {
      state.items = action.payload;
    },`
        : ""
    }
  },
});

export const { itemAdded, quantityChanged, itemRemoved, cartCleared${hydrate ? ", cartHydrated" : ""} } = cartSlice.actions;
export default cartSlice.reducer;

// Selectors take the whole store state
export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) => state.cart.items.reduce((n, i) => n + i.qty, 0);
export const selectCartTotal = (state) => state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
export const selectQtyInCart = (state, id) => state.cart.items.find((i) => i.id === id)?.qty ?? 0;
`;

export const storeFile = `import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";

// A factory: every provider (and every test) gets its own store
export function makeStore(preloadedState) {
  return configureStore({ reducer: { cart: cartReducer }, preloadedState });
}
`;

export const storeProviderFile = (persist: boolean) => `"use client";
import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/lib/store";${persist ? `\nimport { cartHydrated } from "@/lib/cartSlice";\n\nconst KEY = "shopverse-cart";` : ""}

export default function StoreProvider({ children }) {
  // One store per mounted app, created once
  const [store] = useState(() => makeStore());
${
  persist
    ? `
  // localStorage does not exist on the server, so the saved cart is read after mounting, never while rendering
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (Array.isArray(saved) && saved.length) store.dispatch(cartHydrated(saved));
    } catch {
      // a damaged value: start with an empty cart
    }
    return store.subscribe(() => localStorage.setItem(KEY, JSON.stringify(store.getState().cart.items)));
  }, [store]);
`
    : ""
}
  return <Provider store={store}>{children}</Provider>;
}
`;

export const SOLUTION: Record<Stage, Files> = {
  1: {
    "components/ProductCard.jsx": `import Link from "next/link";
import { formatPrice } from "shopverse";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProductCard({ product }) {
  const soldOut = product.stock === 0;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{product.name}</CardTitle>
        <CardDescription>
          {product.brand} · {product.category}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <span className="text-lg font-semibold">{formatPrice(product.price)}</span>
        {soldOut && <Badge variant="destructive">Sold out</Badge>}
      </CardContent>
      <CardFooter>
        <Button asChild variant="outline" className="w-full">
          <Link href={"/products/" + product.id} aria-label={"View " + product.name}>
            View product
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
`,
    "app/products/page.jsx": `import Link from "next/link";
import { categories, fetchProducts } from "shopverse";
import ProductCard from "@/components/ProductCard";
import { cn } from "@/lib/utils";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }) {
  const { category } = await searchParams;
  const { items } = await fetchProducts({ category });

  const filter = (label, value) => (
    <Link
      key={label}
      href={value ? "/products?category=" + encodeURIComponent(value) : "/products"}
      aria-current={category === value ? "page" : undefined}
      className={cn(
        "rounded-full border px-3 py-1 text-sm",
        category === value ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent",
      )}
    >
      {label}
    </Link>
  );

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">{category ?? "All products"}</h1>
      <nav aria-label="Categories" className="flex flex-wrap gap-2">
        {filter("All", undefined)}
        {categories.map((c) => filter(c, c))}
      </nav>
      {items.length === 0 ? (
        <p className="text-muted-foreground">No products in this category.</p>
      ) : (
        <ul aria-label="Products" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
`,
  },
  2: {
    "app/products/[id]/page.jsx": `import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchProduct, fetchProducts, formatPrice } from "shopverse";
import AddToCart from "@/components/AddToCart";
import { Badge } from "@/components/ui/badge";

// fetchProduct rejects for an unknown id: show the not-found screen instead of an error
async function load(id) {
  try {
    return await fetchProduct(id);
  } catch {
    notFound();
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    return { title: (await fetchProduct(id)).name };
  } catch {
    return { title: "Product not found" };
  }
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await load(id);
  const { items } = await fetchProducts({ category: product.category });
  const related = items.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <article className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="text-2xl font-semibold">{formatPrice(product.price)}</p>
        <p className="text-muted-foreground">{product.description}</p>
        {product.stock === 0 ? (
          <Badge variant="destructive">Sold out</Badge>
        ) : product.stock < 10 ? (
          <Badge variant="outline">Only {product.stock} left</Badge>
        ) : (
          <Badge variant="secondary">In stock</Badge>
        )}
      </div>
      <AddToCart id={product.id} name={product.name} price={product.price} stock={product.stock} />
      <section className="space-y-2">
        <h2 className="font-semibold">More in {product.category}</h2>
        <ul aria-label="Related products" className="list-disc pl-5">
          {related.map((p) => (
            <li key={p.id}>
              <Link href={"/products/" + p.id} className="text-primary underline-offset-4 hover:underline">
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
`,
    "app/products/[id]/loading.jsx": `export default function Loading() {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading product…</span>
      <div className="h-8 w-72 animate-pulse rounded bg-muted" />
      <div className="h-6 w-24 animate-pulse rounded bg-muted" />
      <div className="h-4 w-96 animate-pulse rounded bg-muted" />
    </div>
  );
}
`,
    "app/products/[id]/not-found.jsx": `import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Product not found</h1>
      <p className="text-muted-foreground">It may have been removed from the catalogue.</p>
      <Button asChild variant="outline">
        <Link href="/products">Back to products</Link>
      </Button>
    </section>
  );
}
`,
  },
  3: {
    "lib/cartSlice.js": cartSliceFile(false),
    "lib/store.js": storeFile,
    "components/StoreProvider.jsx": storeProviderFile(false),
  },
  4: {
    "components/AddToCart.jsx": `"use client";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { itemAdded, selectQtyInCart } from "@/lib/cartSlice";

// A client island: it gets plain data from the server page, and talks to the Redux store
export default function AddToCart({ id, name, price, stock }) {
  const dispatch = useDispatch();
  const inCart = useSelector((state) => selectQtyInCart(state, id));

  if (stock === 0) return <Button disabled>Sold out</Button>;
  const atLimit = inCart >= stock;
  return (
    <div className="flex items-center gap-3">
      <Button onClick={() => dispatch(itemAdded({ id, name, price, stock }))} disabled={atLimit} aria-label={"Add " + name + " to cart"}>
        {atLimit ? "Max in cart" : "Add to cart"}
      </Button>
      {inCart > 0 && (
        <span role="status" className="text-sm text-muted-foreground">
          {inCart} in cart
        </span>
      )}
    </div>
  );
}
`,
    "components/CartLink.jsx": `"use client";
import Link from "next/link";
import { useSelector } from "react-redux";
import { Badge } from "@/components/ui/badge";
import { selectCartCount } from "@/lib/cartSlice";

export default function CartLink() {
  const count = useSelector(selectCartCount);
  return (
    <Link href="/cart" aria-label={"Cart, " + count + (count === 1 ? " item" : " items")} className="flex items-center gap-2 text-sm">
      Cart <Badge>{count}</Badge>
    </Link>
  );
}
`,
  },
  5: {
    "components/CartView.jsx": `"use client";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { formatPrice } from "shopverse";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { itemRemoved, quantityChanged, selectCartItems, selectCartTotal } from "@/lib/cartSlice";

export default function CartView() {
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();

  if (items.length === 0) {
    return (
      <div className="space-y-3">
        <p className="text-muted-foreground">Your cart is empty</p>
        <Button asChild variant="outline">
          <Link href="/products">Browse products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ul aria-label="Cart items" className="space-y-3">
        {items.map((item) => (
          <li key={item.id}>
            <Card className="py-3">
              <CardContent className="flex items-center gap-3">
                <span className="flex-1 font-medium">{item.name}</span>
                <Button
                  size="icon"
                  variant="outline"
                  aria-label={"Decrease " + item.name}
                  onClick={() => dispatch(quantityChanged({ id: item.id, qty: item.qty - 1 }))}
                >
                  -
                </Button>
                <span aria-label={"Quantity of " + item.name} className="w-6 text-center">
                  {item.qty}
                </span>
                <Button
                  size="icon"
                  variant="outline"
                  aria-label={"Increase " + item.name}
                  disabled={item.qty >= item.stock}
                  onClick={() => dispatch(quantityChanged({ id: item.id, qty: item.qty + 1 }))}
                >
                  +
                </Button>
                <span className="w-24 text-right">{formatPrice(item.price * item.qty)}</span>
                <Button variant="ghost" size="sm" aria-label={"Remove " + item.name} onClick={() => dispatch(itemRemoved(item.id))}>
                  Remove
                </Button>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
      <p className="text-right text-lg font-semibold">Total: {formatPrice(total)}</p>
    </div>
  );
}
`,
    "app/cart/page.jsx": `import CartView from "@/components/CartView";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_320px]">
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Your cart</h1>
        <CartView />
      </section>
      <CheckoutForm />
    </div>
  );
}
`,
  },
  6: {
    "app/cart/actions.js": `"use server";
import { placeOrder } from "shopverse";

const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

// Called by useActionState: (the previous state, the submitted form) -> the next state
export async function checkout(prevState, formData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const values = { name, email };

  // The browser sent the cart as { id, qty } lines; the server decides the prices (placeOrder looks them up)
  let lines = [];
  try {
    lines = JSON.parse(String(formData.get("items") || "[]"));
  } catch {
    lines = [];
  }

  const errors = {};
  if (!name) errors.name = "Enter your name";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email";
  if (Object.keys(errors).length) return { errors, values };
  if (!Array.isArray(lines) || lines.length === 0) return { error: "Your cart is empty", values };

  try {
    const { orderId } = await placeOrder(lines.map((l) => ({ id: Number(l.id), qty: Number(l.qty) })));
    return { orderId, values };
  } catch (e) {
    return { error: e.message, values };
  }
}
`,
    "components/CheckoutForm.jsx": `"use client";
import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { checkout } from "@/app/cart/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cartCleared, selectCartItems } from "@/lib/cartSlice";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Placing order…" : "Place order"}
    </Button>
  );
}

function Field({ name, label, type = "text", state }) {
  const error = state.errors?.[name];
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        defaultValue={state.values?.[name] ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? name + "-error" : undefined}
      />
      {error && (
        <p id={name + "-error"} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export default function CheckoutForm() {
  const items = useSelector(selectCartItems);
  const dispatch = useDispatch();
  const router = useRouter();
  const [state, formAction] = useActionState(checkout, {});

  // The order was placed on the server: empty the cart here, then show the confirmation
  useEffect(() => {
    if (state.orderId) {
      dispatch(cartCleared());
      router.push("/orders/" + state.orderId);
    }
  }, [state.orderId, dispatch, router]);

  if (items.length === 0) return null;
  return (
    <form action={formAction} noValidate className="space-y-4 rounded-xl border p-4">
      <h2 className="font-semibold">Checkout</h2>
      <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ id: i.id, qty: i.qty })))} />
      <Field name="name" label="Name" state={state} />
      <Field name="email" label="Email" type="email" state={state} />
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <SubmitButton />
    </form>
  );
}
`,
  },
  7: {
    "components/ThemeToggle.jsx": `"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ThemeToggle() {
  // "light" on the server and in the first render; the saved choice is applied after mounting
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    setTheme(localStorage.getItem("theme") === "dark" ? "dark" : "light");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const next = theme === "dark" ? "light" : "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={"Switch to " + next + " mode"}
      onClick={() => {
        localStorage.setItem("theme", next);
        setTheme(next);
      }}
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
}
`,
    "lib/cartSlice.js": cartSliceFile(true),
    "components/StoreProvider.jsx": storeProviderFile(true),
    "app/products/error.jsx": `"use client";
import { Button } from "@/components/ui/button";

export default function ProductsError({ error, reset }) {
  return (
    <div role="alert" className="space-y-3 rounded-xl border border-destructive/40 p-4">
      <h1 className="font-semibold">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">{error.message}</p>
      <Button onClick={() => reset()}>Try again</Button>
    </div>
  );
}
`,
  },
};

// -------------------------------------------------------------------------------------------------------- stages
/** The project at the start of a stage: the base, every earlier solution, and this stage's files as TODO stubs. */
export function starter(stage: Stage): Files {
  const files: Files = { ...BASE };
  for (const s of STAGES) if (s < stage) Object.assign(files, SOLUTION[s]);
  for (const path of Object.keys(SOLUTION[stage])) if (!(path in files)) files[path] = STUB[path];
  // placeholders for files that earlier code imports, and that a later ticket writes
  for (const path of NEEDED_EARLY) if (!(path in files)) files[path] = STUB[path];
  return files;
}

/** The finished project. */
export function finished(): Files {
  const files: Files = { ...BASE };
  for (const s of STAGES) Object.assign(files, SOLUTION[s]);
  return files;
}

/** Everything in `files` that differs from `base`: for a solution, the files it changes. */
export const changed = (stage: Stage): Files => SOLUTION[stage];
