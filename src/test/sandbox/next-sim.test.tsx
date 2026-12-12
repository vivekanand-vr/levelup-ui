// The Next.js simulator (public/sandbox/next-sim.js), shared by the sandbox and tools/verify.mjs.
import { createRequire } from "node:module";
import * as React from "react";
import * as ReactDOM from "react-dom";
import * as ReactDOMClient from "react-dom/client";
import * as JSXRuntime from "react/jsx-runtime";
import * as JSXDevRuntime from "react/jsx-dev-runtime";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

const nodeRequire = createRequire(import.meta.url);
const RT = nodeRequire("../../../public/sandbox/runtime.js");
const Next = nodeRequire("../../../public/sandbox/next-sim.js");
const Sucrase = nodeRequire("sucrase");

type Files = Record<string, string>;
interface Mounted {
  element: React.ReactElement;
  router: { pathname: string; push(url: string): void; refresh(): void };
  settle(act: unknown): Promise<void>;
}

const store = { products: [] as string[], log: [] as string[] };
const libs = {
  react: React,
  "react-dom": ReactDOM,
  "react-dom/client": ReactDOMClient,
  "react/jsx-runtime": JSXRuntime,
  "react/jsx-dev-runtime": JSXDevRuntime,
  shopverse: {
    store,
    fetchProduct: async (id: string) => {
      await new Promise((r) => setTimeout(r, 30));
      return { id, name: "Product " + id };
    },
  },
};

async function mount(files: Files, path = "/") {
  const project = Next.project({ files, libs, Sucrase, runtime: RT, delay: () => 5 });
  const app: Mounted = project.mount(path);
  let result: ReturnType<typeof render> = null as never;
  await act(async () => {
    result = render(app.element);
  });
  await app.settle(act);
  return { ...result, router: app.router };
}

const layout = `export default function RootLayout({ children }) {
  return <html lang="en"><body className="shell"><nav>Shop</nav>{children}</body></html>;
}`;

describe("routes", () => {
  const routes = Next.routesOf({
    "app/page.jsx": "",
    "app/products/page.jsx": "",
    "app/products/new/page.jsx": "",
    "app/products/[id]/page.jsx": "",
    "app/(shop)/cart/page.jsx": "",
    "app/docs/[...slug]/page.jsx": "",
  });
  const match = (p: string) => {
    const m = Next.matchPath(routes, p);
    return m && { file: m.route.file, params: m.params };
  };

  it("matches static, dynamic and catch-all segments, and ignores route groups in the URL", () => {
    expect(match("/")).toEqual({ file: "app/page.jsx", params: {} });
    expect(match("/products/7")).toEqual({ file: "app/products/[id]/page.jsx", params: { id: "7" } });
    expect(match("/cart")).toEqual({ file: "app/(shop)/cart/page.jsx", params: {} });
    expect(match("/docs/a/b")).toEqual({ file: "app/docs/[...slug]/page.jsx", params: { slug: ["a", "b"] } });
  });

  it("prefers a static segment over a dynamic one", () => {
    expect(match("/products/new")?.file).toBe("app/products/new/page.jsx");
  });

  it("returns null for an unknown path", () => {
    expect(match("/nope")).toBeNull();
    expect(match("/products/7/reviews")).toBeNull();
  });

  it("reads directives", () => {
    expect(Next.directive(`// a comment\n"use client";\nimport x from "y";`)).toBe("client");
    expect(Next.directive(`'use server'`)).toBe("server");
    expect(Next.directive(`import "x"; "use client";`)).toBeNull();
  });
});

describe("rendering", () => {
  it("renders the page inside the root layout, with <html> and <body> turned into wrappers", async () => {
    await mount({ "app/layout.jsx": layout, "app/page.jsx": `export default function Home() { return <h1>Welcome</h1>; }` });
    expect(screen.getByRole("heading", { name: "Welcome" })).toBeInTheDocument();
    expect(screen.getByText("Shop").parentElement).toHaveClass("shell");
    expect(document.querySelector("html html, body body")).toBeNull();
  });

  it("awaits async Server Components and passes params as a promise", async () => {
    await mount(
      {
        "app/layout.jsx": layout,
        "app/products/[id]/page.jsx": `import { fetchProduct } from "shopverse";
export default async function Product({ params }) {
  const { id } = await params;
  const p = await fetchProduct(id);
  return <h1>{p.name}</h1>;
}`,
      },
      "/products/3",
    );
    expect(screen.getByRole("heading", { name: "Product 3" })).toBeInTheDocument();
  });

  it("navigates with Link, and keeps a layout's client state", async () => {
    const user = userEvent.setup();
    const { router } = await mount({
      "app/layout.jsx": `import Counter from "./Counter";
import Link from "next/link";
export default function Layout({ children }) {
  return <div><Counter /><Link href="/about">About</Link>{children}</div>;
}`,
      "app/Counter.jsx": `"use client";
import { useState } from "react";
export default function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Clicked {n}</button>;
}`,
      "app/page.jsx": `export default function Home() { return <h1>Home</h1>; }`,
      "app/about/page.jsx": `import { usePathname } from "next/navigation";
export default function About() { return <h1>About us</h1>; }`,
    });
    await user.click(screen.getByRole("button", { name: "Clicked 0" }));
    await user.click(screen.getByRole("link", { name: "About" }));
    expect(await screen.findByRole("heading", { name: "About us" })).toBeInTheDocument();
    expect(router.pathname).toBe("/about");
    expect(screen.getByRole("button", { name: "Clicked 1" })).toBeInTheDocument();
  });

  it("shows loading.jsx while the next page loads", async () => {
    const user = userEvent.setup();
    await mount({
      "app/page.jsx": `import Link from "next/link";
export default function Home() { return <Link href="/products/5">Open</Link>; }`,
      "app/products/[id]/loading.jsx": `export default function Loading() { return <p>Loading product…</p>; }`,
      "app/products/[id]/page.jsx": `import { fetchProduct } from "shopverse";
export default async function Product({ params }) {
  const p = await fetchProduct((await params).id);
  return <h1>{p.name}</h1>;
}`,
    });
    await user.click(screen.getByRole("link", { name: "Open" }));
    expect(await screen.findByText("Loading product…")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Product 5" })).toBeInTheDocument();
    expect(screen.queryByText("Loading product…")).toBeNull();
  });
});

describe("special files", () => {
  it("notFound() and unknown URLs render not-found.jsx inside the layout", async () => {
    const files = {
      "app/layout.jsx": layout,
      "app/not-found.jsx": `export default function NotFound() { return <h1>No such page</h1>; }`,
      "app/products/[id]/page.jsx": `import { notFound } from "next/navigation";
export default async function Product({ params }) {
  const { id } = await params;
  if (id === "99") notFound();
  return <h1>Product {id}</h1>;
}`,
    };
    const first = await mount(files, "/products/99");
    expect(screen.getByRole("heading", { name: "No such page" })).toBeInTheDocument();
    expect(screen.getByText("Shop")).toBeInTheDocument();
    first.unmount();
    await mount(files, "/somewhere/else");
    expect(screen.getByRole("heading", { name: "No such page" })).toBeInTheDocument();
  });

  it("without not-found.jsx, shows the default 404", async () => {
    await mount({ "app/page.jsx": `export default function Home() { return <h1>Home</h1>; }` }, "/missing");
    expect(screen.getByText("This page could not be found.")).toBeInTheDocument();
  });

  it("thrown errors render error.jsx, and reset tries again", async () => {
    const user = userEvent.setup();
    store.log = [];
    await mount({
      "app/error.jsx": `"use client";
export default function Error({ error, reset }) {
  return <div role="alert">{error.message} <button onClick={reset}>Try again</button></div>;
}`,
      "app/page.jsx": `import { store } from "shopverse";
export default function Home() {
  store.log.push("render");
  if (store.log.length === 1) throw new Error("The store is down");
  return <h1>Back online</h1>;
}`,
    });
    expect(screen.getByRole("alert")).toHaveTextContent("The store is down");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Back online" })).toBeInTheDocument();
  });

  it("error.jsx must be a Client Component", async () => {
    await expect(
      mount({
        "app/error.jsx": `export default function Error({ error }) { return <p>{error.message}</p>; }`,
        "app/page.jsx": `export default function Home() { return <h1>Home</h1>; }`,
      }),
    ).rejects.toThrow('app/error.jsx must be a Client Component: add "use client"');
  });

  it("redirect() goes to another route", async () => {
    const { router } = await mount({
      "app/page.jsx": `import { redirect } from "next/navigation";
export default function Home() { redirect("/shop"); }`,
      "app/shop/page.jsx": `export default function Shop() { return <h1>The shop</h1>; }`,
    });
    expect(await screen.findByRole("heading", { name: "The shop" })).toBeInTheDocument();
    expect(router.pathname).toBe("/shop");
  });

  it("sets the document title from metadata, with a layout's template", async () => {
    await mount(
      {
        "app/layout.jsx": `export const metadata = { title: { template: "%s | ShopVerse", default: "ShopVerse" } };
export default function Layout({ children }) { return children; }`,
        "app/products/[id]/page.jsx": `export async function generateMetadata({ params }) {
  return { title: "Product " + (await params).id };
}
export default function Page() { return <p>…</p>; }`,
      },
      "/products/4",
    );
    await waitFor(() => expect(document.title).toBe("Product 4 | ShopVerse"));
  });
});

describe("Server and Client Components", () => {
  it("a hook in a Server Component fails with a clear message", async () => {
    await expect(
      mount({
        "app/page.jsx": `import { useState } from "react";
export default function Home() {
  const [n] = useState(0);
  return <p>{n}</p>;
}`,
      }),
    ).rejects.toThrow(/useState only works in Client Components\. "Home" in app\/page\.jsx is a Server Component/);
  });

  it("the same hook works with \"use client\"", async () => {
    await mount({
      "app/page.jsx": `"use client";
import { useState } from "react";
export default function Home() {
  const [n] = useState(7);
  return <p>Count {n}</p>;
}`,
    });
    expect(screen.getByText("Count 7")).toBeInTheDocument();
  });

  it("an event handler in a Server Component is refused", async () => {
    await expect(
      mount({ "app/page.jsx": `export default function Home() { return <button onClick={() => {}}>Buy</button>; }` }),
    ).rejects.toThrow(/Event handlers cannot be passed to Client Component props/);
  });

  it("Server Components can render Client Components and pass them serialisable props and children", async () => {
    await mount({
      "app/Toggle.jsx": `"use client";
import { useState } from "react";
export default function Toggle({ label, children }) {
  const [open, setOpen] = useState(false);
  return <div><button onClick={() => setOpen(!open)}>{label}</button>{open && children}</div>;
}`,
      "app/page.jsx": `import Toggle from "./Toggle";
async function Details() { return <p>Server details</p>; }
export default function Home() { return <Toggle label="More"><Details /></Toggle>; }`,
    });
    await userEvent.setup().click(screen.getByRole("button", { name: "More" }));
    expect(screen.getByText("Server details")).toBeInTheDocument();
  });

  it("a bound Server Action can be a form's action", async () => {
    store.products = ["Pen", "Ink"];
    const user = userEvent.setup();
    await mount({
      "app/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { store } from "shopverse";
export async function remove(name) {
  store.products = store.products.filter((p) => p !== name);
  revalidatePath("/");
}`,
      "app/page.jsx": `import { store } from "shopverse";
import { remove } from "./actions";
export default function Home() {
  return (
    <ul>
      {store.products.map((p) => (
        <li key={p}>{p}<form action={remove.bind(null, p)}><button>Remove {p}</button></form></li>
      ))}
    </ul>
  );
}`,
    });
    await user.click(screen.getByRole("button", { name: "Remove Pen" }));
    await waitFor(() => expect(screen.queryByText("Pen")).toBeNull());
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("a Server Action with revalidatePath refreshes the server data and keeps client state", async () => {
    store.products = ["Pen"];
    const user = userEvent.setup();
    await mount({
      "app/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { store } from "shopverse";
export async function addProduct(formData) {
  store.products.push(formData.get("name"));
  revalidatePath("/");
}`,
      "app/AddForm.jsx": `"use client";
import { useState } from "react";
import { addProduct } from "./actions";
export default function AddForm() {
  const [sent, setSent] = useState(0);
  return (
    <form action={async (fd) => { await addProduct(fd); setSent((n) => n + 1); }}>
      <input name="name" aria-label="Name" />
      <button>Add</button>
      <span>Sent {sent}</span>
    </form>
  );
}`,
      "app/page.jsx": `import { store } from "shopverse";
import AddForm from "./AddForm";
export default function Home() {
  return <main><ul>{store.products.map((p) => <li key={p}>{p}</li>)}</ul><AddForm /></main>;
}`,
    });
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Ink");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(await screen.findByText("Ink")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(await screen.findByText("Sent 1")).toBeInTheDocument();
  });
});
