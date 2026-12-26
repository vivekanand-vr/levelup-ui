// The server side of the Next.js simulator: route handlers, cookies, proxy, "use cache", templates, parallel and intercepting routes.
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

const db = { reads: 0, value: "first" };
const libs = {
  react: React,
  "react-dom": ReactDOM,
  "react-dom/client": ReactDOMClient,
  "react/jsx-runtime": JSXRuntime,
  "react/jsx-dev-runtime": JSXDevRuntime,
  shopverse: { db },
};
const projectOf = (files: Record<string, string>) => {
  db.reads = 0;
  db.value = "first";
  return Next.project({ files, libs, Sucrase, runtime: RT, delay: () => 2 });
};
async function open(files: Record<string, string>, path = "/", cookies: Record<string, string> = {}) {
  const project = projectOf(files);
  for (const [k, v] of Object.entries(cookies)) project.cookies.set(k, v);
  const app = project.mount(path);
  await act(async () => {
    render(app.element);
  });
  await app.settle(act);
  return { project, router: app.router };
}
const page = (text: string) => `export default function Page() { return <p>${text}</p>; }`;

describe("route handlers", () => {
  const files = {
    "app/page.jsx": page("home"),
    "app/api/items/route.js": `
      import { NextResponse } from "next/server";
      export async function GET(request) { return Response.json({ q: request.nextUrl.searchParams.get("q") }); }
      export async function POST(request) { return NextResponse.json(await request.json(), { status: 201 }); }`,
    "app/api/items/[id]/route.js": `
      import { notFound } from "next/navigation";
      export async function GET(request, { params }) { const { id } = await params; if (id === "0") notFound(); return Response.json({ id }); }
      export async function DELETE() { throw new Error("boom"); }`,
  };

  it("answers by method, with the query, the body and params", async () => {
    const { fetch } = projectOf(files);
    expect(await (await fetch("/api/items?q=nova")).json()).toEqual({ q: "nova" });
    const created = await fetch("/api/items", { method: "POST", body: JSON.stringify({ a: 1 }) });
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({ a: 1 });
    expect(await (await fetch("/api/items/7")).json()).toEqual({ id: "7" });
  });

  it("gives 404, 405 and 500 where Next.js does", async () => {
    const { fetch } = projectOf(files);
    expect((await fetch("/api/nothing")).status).toBe(404);
    expect((await fetch("/api/items/0")).status).toBe(404);
    const wrongMethod = await fetch("/api/items", { method: "PUT" });
    expect(wrongMethod.status).toBe(405);
    expect(wrongMethod.headers.get("allow")).toBe("GET, POST");
    expect((await fetch("/api/items/7", { method: "DELETE" })).status).toBe(500);
  });

  it("is what fetch reaches from the project's own code", async () => {
    await open({
      ...files,
      "app/page.jsx": `"use client"; import { useEffect, useState } from "react";
        export default function Page() { const [d, set] = useState(null);
          useEffect(() => { fetch("/api/items?q=x").then((r) => r.json()).then(set); }, []);
          return <p>{d ? "got " + d.q : "loading"}</p>; }`,
    });
    expect(await screen.findByText("got x")).toBeInTheDocument();
  });
});

describe("cookies", () => {
  const files = {
    "app/actions.js": `"use server"; import { cookies } from "next/headers";
      export async function dark() { (await cookies()).set("theme", "dark"); }
      export async function clear() { (await cookies()).delete("theme"); }`,
    "app/page.jsx": `import { cookies } from "next/headers"; import { dark, clear } from "./actions";
      export default async function Page() { const theme = (await cookies()).get("theme")?.value ?? "none";
        return <main><p>theme: {theme}</p><form action={dark}><button>Dark</button></form><form action={clear}><button>Clear</button></form></main>; }`,
  };

  it("are read by Server Components and written by actions, which re-render the page", async () => {
    await open(files);
    expect(screen.getByText("theme: none")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(await screen.findByText("theme: dark")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(await screen.findByText("theme: none")).toBeInTheDocument();
  });

  it("cannot be set while a Server Component renders, or used in a Client Component", async () => {
    const bad = `import { cookies } from "next/headers"; export default async function Page() { (await cookies()).set("a", "1"); return null; }`;
    await expect(open({ "app/page.jsx": bad })).rejects.toThrow("Cookies can only be modified in a Server Action or Route Handler");
    const project = projectOf({ "app/page.jsx": `"use client"; import { cookies } from "next/headers"; export default function Page() { return null; }` });
    expect(() => project.require("./app/page.jsx")).toThrow(/Client Component.*next\/headers/);
  });
});

describe("proxy.js", () => {
  const files = {
    "proxy.js": `import { NextResponse } from "next/server";
      export function proxy(request) {
        if (request.nextUrl.pathname === "/old") return NextResponse.rewrite(new URL("/new", request.url));
        if (!request.cookies.has("session")) return NextResponse.redirect(new URL("/login?from=" + request.nextUrl.pathname, request.url));
        const headers = new Headers(request.headers); headers.set("x-user", request.cookies.get("session").value);
        return NextResponse.next({ request: { headers } });
      }
      export const config = { matcher: ["/account/:path*", "/old"] };`,
    "app/page.jsx": `import Link from "next/link"; export default function Page() { return <Link href="/account/orders">Orders</Link>; }`,
    "app/login/page.jsx": page("login page"),
    "app/new/page.jsx": page("new page"),
    "app/account/orders/page.jsx": `import { headers } from "next/headers";
      export default async function Page() { return <p>orders of {(await headers()).get("x-user")}</p>; }`,
  };

  it("redirects a first load and a client navigation, and leaves unmatched paths alone", async () => {
    const { router } = await open(files, "/account/orders");
    expect(screen.getByText("login page")).toBeInTheDocument();
    expect(router.pathname + router.search).toBe("/login?from=/account/orders");
    await act(async () => router.push("/"));
    await userEvent.click(await screen.findByRole("link", { name: "Orders" }));
    expect(await screen.findByText("login page")).toBeInTheDocument();
  });

  it("lets a signed-in visitor through, with request headers for the page", async () => {
    await open(files, "/account/orders", { session: "aarav" });
    expect(screen.getByText("orders of aarav")).toBeInTheDocument();
  });

  it("rewrites: another page at the same URL", async () => {
    const { router } = await open(files, "/old");
    expect(screen.getByText("new page")).toBeInTheDocument();
    expect(router.pathname).toBe("/old");
  });

  it("stops a redirect loop with an explanation", async () => {
    const loop = { ...files, "proxy.js": `import { NextResponse } from "next/server"; export function proxy(r) { return NextResponse.redirect(new URL("/login", r.url)); }` };
    await expect(open(loop)).rejects.toThrow("Too many redirects");
  });
});

describe('"use cache"', () => {
  const files = {
    "lib/data.js": `import { db } from "shopverse"; import { cacheLife, cacheTag } from "next/cache";
      export async function getValue(id) { "use cache"; cacheLife("hours"); cacheTag("value"); db.reads++; return db.value + id; }`,
    "app/actions.js": `"use server"; import { db } from "shopverse"; import { revalidateTag, updateTag } from "next/cache";
      export async function change() { db.value = "second"; updateTag("value"); }
      export async function later() { db.value = "third"; revalidateTag("value", "max"); }`,
    "app/page.jsx": `import { getValue } from "@/lib/data"; import { change, later } from "./actions";
      export default async function Page() { return <main><p>{await getValue(1)} {await getValue(1)}</p>
        <form action={change}><button>Update</button></form><form action={later}><button>Later</button></form></main>; }`,
  };

  it("runs once per argument; updateTag shows the new value at once", async () => {
    await open(files);
    expect(screen.getByText("first1 first1")).toBeInTheDocument();
    expect(db.reads).toBe(1);
    await userEvent.click(screen.getByRole("button", { name: "Update" }));
    expect(await screen.findByText("second1 second1")).toBeInTheDocument();
    expect(db.reads).toBe(2);
  });

  it("revalidateTag serves the old value once more while the new one is computed", async () => {
    const once = files["app/page.jsx"].replace("{await getValue(1)} {await getValue(1)}", "{await getValue(1)}");
    const { router } = await open({ ...files, "app/page.jsx": once });
    await userEvent.click(screen.getByRole("button", { name: "Later" }));
    await waitFor(() => expect(db.reads).toBe(2));
    expect(screen.getByText("first1")).toBeInTheDocument();
    await act(async () => router.refresh());
    expect(await screen.findByText("third1")).toBeInTheDocument();
  });

  it("refuses request data inside a cached function, and cacheTag outside one", async () => {
    const bad = { "lib/a.js": `import { cookies } from "next/headers"; export async function f() { "use cache"; return (await cookies()).get("a"); }`,
      "app/page.jsx": `import { f } from "@/lib/a"; export default async function Page() { await f(); return null; }` };
    await expect(open(bad)).rejects.toThrow('cookies() cannot be used inside "use cache"');
    const outside = `import { cacheTag } from "next/cache"; export default function Page() { cacheTag("x"); return null; }`;
    await expect(open({ "app/page.jsx": outside })).rejects.toThrow("cacheTag() can only be called inside");
  });
});

describe("templates, parallel and intercepting routes", () => {
  const counter = `"use client"; import { useState } from "react";
    export default function Counter({ label }) { const [n, set] = useState(0); return <button onClick={() => set(n + 1)}>{label} {n}</button>; }`;
  const nav = `import Link from "next/link";`;

  it("a template's state resets on navigation, a layout's stays", async () => {
    await open({
      "components/Counter.jsx": counter,
      "app/layout.jsx": `${nav} import Counter from "@/components/Counter"; export default function L({ children }) { return <html><body><Link href="/b">to b</Link><Counter label="layout" />{children}</body></html>; }`,
      "app/template.jsx": `import Counter from "@/components/Counter"; export default function T({ children }) { return <div><Counter label="template" />{children}</div>; }`,
      "app/page.jsx": page("a"),
      "app/b/page.jsx": page("page b"),
    });
    await userEvent.click(screen.getByRole("button", { name: "layout 0" }));
    await userEvent.click(screen.getByRole("button", { name: "template 0" }));
    await userEvent.click(screen.getByRole("link", { name: "to b" }));
    expect(await screen.findByText("page b")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "layout 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "template 0" })).toBeInTheDocument();
  });

  const shop = {
    "app/layout.jsx": `${nav} export default function L({ children, modal }) { return <html><body><Link href="/photo/1">open 1</Link>{children}<aside>{modal}</aside></body></html>; }`,
    "app/page.jsx": page("gallery"),
    "app/photo/[id]/page.jsx": `export default async function P({ params }) { return <p>full photo {(await params).id}</p>; }`,
    "app/@modal/default.jsx": `export default function D() { return null; }`,
    "app/@modal/(.)photo/[id]/page.jsx": `export default async function P({ params }) { return <p>modal photo {(await params).id}</p>; }`,
  };

  it("an intercepting route opens over the current page; Back closes it", async () => {
    const { router } = await open(shop);
    expect(screen.queryByText(/modal photo/)).toBeNull();
    await userEvent.click(screen.getByRole("link", { name: "open 1" }));
    expect(await screen.findByText("modal photo 1")).toBeInTheDocument();
    expect(screen.getByText("gallery")).toBeInTheDocument();
    expect(router.pathname).toBe("/photo/1");
    await act(async () => router.back());
    await waitFor(() => expect(screen.queryByText("modal photo 1")).toBeNull());
    expect(router.pathname).toBe("/");
  });

  it("a full load of the same URL shows the full page", async () => {
    await open(shop, "/photo/1");
    expect(screen.getByText("full photo 1")).toBeInTheDocument();
    expect(screen.queryByText(/modal photo/)).toBeNull();
  });

  it("slots render next to children, each with its own loading and error screens", async () => {
    await open({
      "app/layout.jsx": `export default function L({ children, stats, team }) { return <html><body>{children}<section>{stats}</section><section>{team}</section></body></html>; }`,
      "app/page.jsx": page("dashboard"),
      "app/@stats/page.jsx": `export default async function P() { throw new Error("no stats"); }`,
      "app/@stats/error.jsx": `"use client"; export default function E({ error, retry }) { return <button onClick={() => retry()}>{error.message}</button>; }`,
      "app/@team/page.jsx": page("the team"),
    });
    expect(screen.getByText("dashboard")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "no stats" })).toBeInTheDocument();
    expect(screen.getByText("the team")).toBeInTheDocument();
  });

  it("asks for default.jsx when a slot has nothing for the URL", async () => {
    await open({ ...shop, "app/@modal/default.jsx": "", "app/@modal/x/page.jsx": page("x") }).catch(() => undefined);
    expect(document.body.textContent).toMatch(/must export a component|default\.jsx/);
  });
});
