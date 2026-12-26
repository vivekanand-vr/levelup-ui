import type { Challenge } from "../../types";
import { layout } from "../shared";

const proxy = (body: string, matcher: string) => `import { NextResponse } from "next/server";

export function proxy(request) {
${body}
}

export const config = { matcher: ${matcher} };
`;
const session = (body: string) => `import "server-only"; // importing this file in a Client Component is an error
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { customers } from "shopverse";

// A pretend table: token → customer id. A real app makes long random tokens and stores them in a database.
const sessions = new Map([["token-of-emma", 2]]);

export async function createSession(customerId) {
  const token = "token-" + customerId + "-" + Date.now();
  sessions.set(token, customerId);
  (await cookies()).set("session", token, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 7 });
}

/** The signed-in customer, or null. */
export async function getUser() {
  const token = (await cookies()).get("session")?.value;
  return customers.find((c) => c.id === sessions.get(token)) ?? null;
}

/** The signed-in customer. Sends everyone else to the sign-in page. */
export async function requireUser() {
${body}
}
`;
const goodProxy = proxy(
  `  if (request.cookies.has("session")) return NextResponse.next();
  const url = new URL("/login", request.url);
  url.searchParams.set("from", request.nextUrl.pathname);
  return NextResponse.redirect(url);`,
  `["/account/:path*"]`,
);
const goodSession = session(`  const user = await getUser();
  if (!user) redirect("/login");
  return user;`);

export const challenge: Challenge = {
  id: "w28-04",
  title: "Guard the account",
  difficulty: 3,
  prompt: `<p>Only signed-in customers may see <code>/account</code> and the pages under it. Signing in works already (every password is <code>secret</code>, for example <code>emma@example.com</code>).</p>
<ul>
<li>In <code>proxy.js</code>: a visitor <b>without a <code>session</code> cookie</b> who opens <code>/account</code> or anything below it goes to <code>/login?from=<i>the path</i></code>. All other pages stay open.</li>
<li>In <code>lib/session.js</code>: finish <code>requireUser()</code>. The proxy only sees that <i>some</i> cookie exists; this function checks that it belongs to a customer, and redirects to <code>/login</code> if not.</li>
</ul>`,
  hint: [
    "Set the matcher to <code>[\"/account/:path*\"]</code>. It covers <code>/account</code> itself too.",
    "Build the address with <code>new URL(\"/login\", request.url)</code>, add <code>from</code> with <code>url.searchParams.set(…)</code>, and return <code>NextResponse.redirect(url)</code>.",
    "<code>requireUser</code>: call <code>getUser()</code>, <code>redirect(\"/login\")</code> when it is <code>null</code>, otherwise return the user.",
  ],
  files: {
    "proxy.js": proxy("  // TODO: no session cookie → /login?from=…\n  return NextResponse.next();", "[]"),
    "lib/session.js": session("  // TODO: check that the session is real\n  return (await getUser()) ?? customers[0];"),
    "app/account/page.jsx": `import Link from "next/link";
import { requireUser } from "@/lib/session";

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <section>
      <h1 className="text-2xl font-bold">Hello, {user.name}</h1>
      <p>{user.email}</p>
      <Link href="/account/orders" className="text-blue-600 underline">Your orders</Link>
    </section>
  );
}
`,
    "app/account/orders/page.jsx": `import { formatPrice, orders } from "shopverse";
import { requireUser } from "@/lib/session";

export default async function OrdersPage() {
  const user = await requireUser();
  return (
    <section>
      <h1 className="text-2xl font-bold">Orders of {user.name}</h1>
      <ul>
        {orders.filter((o) => o.customerId === user.id).map((o) => <li key={o.id}>#{o.id}: {formatPrice(o.total)}</li>)}
      </ul>
    </section>
  );
}
`,
    "app/login/actions.js": `"use server";
import { redirect } from "next/navigation";
import { login } from "shopverse";
import { createSession } from "@/lib/session";

export async function signIn(prevState, formData) {
  const from = String(formData.get("from") ?? "");
  let user;
  try {
    user = await login(String(formData.get("email")), String(formData.get("password")));
  } catch (e) {
    return { error: e.message };
  }
  await createSession(user.id);
  // Only paths of this site: "from" comes from the URL, so it could point anywhere
  redirect(from.startsWith("/") && !from.startsWith("//") ? from : "/account");
}
`,
    "app/login/LoginForm.jsx": `"use client";
import { useActionState } from "react";
import { signIn } from "./actions";

export default function LoginForm({ from }) {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="max-w-xs space-y-3">
      <input type="hidden" name="from" value={from} />
      <label className="block">Email <input name="email" type="email" className="block w-full rounded border border-slate-300 px-2 py-1" /></label>
      <label className="block">Password <input name="password" type="password" className="block w-full rounded border border-slate-300 px-2 py-1" /></label>
      {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
      <button disabled={pending} className="rounded bg-blue-600 px-3 py-1 text-white">Sign in</button>
    </form>
  );
}
`,
    "app/login/page.jsx": `import LoginForm from "./LoginForm";

export default async function LoginPage({ searchParams }) {
  const { from = "" } = await searchParams;
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <LoginForm from={from} />
    </section>
  );
}
`,
    "app/page.jsx": `export default function HomePage() {\n  return <h1 className="text-2xl font-bold">Welcome to ShopVerse</h1>;\n}\n`,
    "app/layout.jsx": layout(`
          <Link href="/account" className="text-sm">Account</Link>`),
  },
  entry: "proxy.js",
  tests: `
const at = (router) => router.pathname + router.search;
test("visitors are sent to the sign-in page, which knows where they wanted to go", async () => {
  const first = await renderRoute("/account");
  expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  expect(decodeURIComponent(at(first.router))).toBe("/login?from=/account");
  first.unmount();
  const { router } = await renderRoute("/account/orders");
  expect(decodeURIComponent(at(router))).toBe("/login?from=/account/orders");
});
test("other pages stay open", async () => {
  const { router } = await renderRoute("/");
  expect(router.pathname).toBe("/");
  expect(screen.getByRole("heading", { name: "Welcome to ShopVerse" })).toBeInTheDocument();
});
test("a customer sees their own account", async () => {
  await renderRoute("/account/orders", { cookies: { session: "token-of-emma" } });
  expect(screen.getByRole("heading", { name: "Orders of Emma Johansson" })).toBeInTheDocument();
  expect(screen.getByText("#1002: $149.00")).toBeInTheDocument();
});
test("a made-up cookie gets past the proxy, but not past requireUser", async () => {
  const { router } = await renderRoute("/account", { cookies: { session: "made-up" } });
  expect(router.pathname).toBe("/login");
  expect(screen.queryByText(/Hello/)).toBeNull();
});
test("after signing in you land where you wanted to go", async () => {
  const { router, cookies } = await renderRoute("/account/orders");
  await user.type(screen.getByLabelText("Email"), "emma@example.com");
  await user.type(screen.getByLabelText("Password"), "secret");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  expect(await screen.findByRole("heading", { name: "Orders of Emma Johansson" })).toBeInTheDocument();
  expect(router.pathname).toBe("/account/orders");
  expect(cookies.has("session")).toBe(true);
});`,
  solutions: [
    {
      label: "a quick check, then a real one",
      files: { "proxy.js": goodProxy, "lib/session.js": goodSession },
      note: "Every page and every Server Action that touches private data starts with <code>requireUser()</code>, and filters by <code>user.id</code>. That second step matters as much: without it, a signed-in customer could read somebody else's orders.",
    },
  ],
  traps: [
    {
      label: "trusting the proxy alone",
      files: { "proxy.js": goodProxy },
    },
    {
      label: "a matcher for the exact path only",
      files: { "proxy.js": goodProxy.replace("/account/:path*", "/account"), "lib/session.js": goodSession },
    },
  ],
};
