import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w32-05",
  title: "Roles, checked on the server",
  difficulty: 4,
  prompt: `<p>The role question from the senior rounds. In Next.js the check can be where it counts. <code>lib/db.js</code> has the users and sessions; the cookie <code>session</code> holds a token. Signing in is not part of this task: <code>/login</code> has buttons that do it.</p>
<ul>
<li><code>proxy.js</code>: without a <code>session</code> cookie, <code>/account</code> and everything under <code>/admin</code> go to <code>/login</code>.</li>
<li><code>lib/session.js</code>: <code>getUser()</code> returns the user of the session or <code>null</code>. <code>requireRole(...roles)</code> returns the user, redirects to <code>/login</code> without a valid session, and shows <b>You do not have access to this page</b> (use <code>notFound()</code> with <code>app/admin/not-found.jsx</code>) for the wrong role.</li>
<li><code>/admin</code> is for <code>editor</code> and <code>admin</code>: the heading <b>Admin</b> and all users in <code>&lt;li&gt;</code>s. Only an admin sees a button <b>Delete</b> + name, and never for their own account.</li>
<li>The Server Action <code>deleteUser(id)</code> in <code>app/admin/actions.js</code> checks everything <b>again</b>: anyone can call it. If it is not allowed it returns <code>{ error: "Not allowed" }</code> and deletes nothing.</li>
</ul>`,
  hint: [
    `A Server Action is a public address, like a route handler. That the button is hidden does not protect it.`,
    `The proxy only looks at whether a cookie exists. Whether the session is real, and which role it has, is decided in <code>lib/session.js</code>, next to the data.`,
  ],
  files: {
    "proxy.js": `import { NextResponse } from "next/server";

export function proxy(request) {
  // TODO
  return NextResponse.next();
}

export const config = { matcher: [] };
`,
    "lib/session.js": `import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db } from "./db";

export async function getUser() {
  // TODO
  return db.users[0];
}

export async function requireRole(...roles) {
  // TODO
  return getUser();
}
`,
    "app/admin/page.jsx": `import { db } from "@/lib/db";

export default async function AdminPage() {
  // TODO
  return (
    <main>
      <h1 className="text-xl font-bold">Admin</h1>
      <ul>
        {db.users.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </main>
  );
}
`,
    "app/admin/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function deleteUser(id) {
  // TODO
  db.users = db.users.filter((user) => user.id !== id);
  revalidatePath("/admin");
}
`,
    "app/admin/not-found.jsx": `export default function NoAccess() {
  return <p>You do not have access to this page</p>;
}
`,
    "app/account/page.jsx": `import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/login");
  return (
    <main>
      <h1 className="text-xl font-bold">Hello, {user.name}</h1>
    </main>
  );
}
`,
    "app/login/page.jsx": `import { signInAs } from "./actions";

export default function LoginPage() {
  return (
    <main>
      <h1 className="text-xl font-bold">Sign in</h1>
      {["vera", "ed", "ada"].map((name) => (
        <form key={name} action={signInAs.bind(null, name)}>
          <button className="underline">Sign in as {name}</button>
        </form>
      ))}
    </main>
  );
}
`,
    "app/login/actions.js": `"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function signInAs(name) {
  (await cookies()).set("session", \`token-\${name}\`, { httpOnly: true, sameSite: "lax" });
  redirect("/account");
}
`,
    "app/page.jsx": `import { redirect } from "next/navigation";

export default function Home() {
  redirect("/account");
}
`,
    "app/layout.jsx": `import Link from "next/link";
import "./globals.css";

export const metadata = { title: "Roles" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-lg p-6">
        <nav className="mb-6 flex gap-4">
          <Link href="/account">Account</Link>
          <Link href="/admin">Administration</Link>
          <Link href="/login">Change user</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
`,
    "app/globals.css": `@import "tailwindcss";
`,
    "lib/db.js": `const USERS = [
  { id: 1, name: "Vera", role: "viewer" },
  { id: 2, name: "Ed", role: "editor" },
  { id: 3, name: "Ada", role: "admin" },
];

// The pretend database. Tests change it.
export const db = {
  users: USERS,
  sessions: { "token-vera": 1, "token-ed": 2, "token-ada": 3 },
};
export function resetDb() {
  db.users = USERS;
}
`,
  },
  entry: "lib/session.js",
  tests: `
import { db, resetDb } from "./lib/db";
import { deleteUser } from "./app/admin/actions";
const visit = (path, session) => { resetDb(); return renderRoute(path, session ? { cookies: { session } } : {}); };
const names = () => screen.queryAllByRole("listitem").map((l) => l.textContent.match(/Vera|Ed|Ada/)[0]);
const NO = "You do not have access to this page";
test("without a session everything leads to the sign-in page", async () => {
  for (const path of ["/account", "/admin"]) {
    const { router, unmount } = await visit(path);
    await waitFor(() => expect(router.pathname).toBe("/login"));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    unmount();
  }
});
test("a made-up session is no session", async () => {
  for (const path of ["/account", "/admin"]) {
    const { router, unmount } = await visit(path, "token-of-nobody");
    await waitFor(() => expect(router.pathname).toBe("/login"));
    unmount();
  }
});
test("the proxy covers everything under /admin and nothing else", async () => {
  const { proxy, config } = await import("./proxy");
  const { router, unmount } = await visit("/admin/anything/else");
  await waitFor(() => expect(router.pathname).toBe("/login"));
  unmount();
  const second = await visit("/login");
  expect(second.router.pathname).toBe("/login");
  expect(typeof proxy).toBe("function");
  expect(config.matcher.length).toBeGreaterThan(0);
});
test("the role decides", async () => {
  const viewer = await visit("/admin", "token-vera");
  expect(await screen.findByText(NO)).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Admin" })).toBeNull();
  viewer.unmount();
  const editor = await visit("/admin", "token-ed");
  expect(await screen.findByRole("heading", { name: "Admin" })).toBeInTheDocument();
  expect(names()).toEqual(["Vera", "Ed", "Ada"]);
  expect(screen.queryByRole("button", { name: /Delete/ })).toBeNull();
  editor.unmount();
});
test("an admin deletes others, not themselves", async () => {
  await visit("/admin", "token-ada");
  expect(screen.queryByRole("button", { name: "Delete Ada" })).toBeNull();
  await user.click(await screen.findByRole("button", { name: "Delete Vera" }));
  await waitFor(() => expect(names()).toEqual(["Ed", "Ada"]));
  expect(await deleteUser(3)).toEqual({ error: "Not allowed" });
  expect(db.users).toHaveLength(2);
});
test("the action checks again", async () => {
  for (const session of ["token-ed", "token-vera", "token-of-nobody"]) {
    const { unmount } = await visit("/login", session);
    expect(await deleteUser(1)).toEqual({ error: "Not allowed" });
    expect(db.users).toHaveLength(3);
    unmount();
  }
});`,
  solutions: [
    {
      label: "three checks, each for its own reason",
      files: {
        "proxy.js": `import { NextResponse } from "next/server";

// Only a quick first look: is there a cookie at all? The real check is next to the data
export function proxy(request) {
  if (request.cookies.has("session")) return NextResponse.next();
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = { matcher: ["/account", "/admin/:path*"] };
`,
        "lib/session.js": `import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db } from "./db";

/** The signed-in user, or null. */
export async function getUser() {
  const token = (await cookies()).get("session")?.value ?? "";
  const userId = Object.hasOwn(db.sessions, token) ? db.sessions[token] : null;
  return db.users.find((user) => user.id === userId) ?? null;
}

/** For pages: the user, if the role fits. */
export async function requireRole(...roles) {
  const user = await getUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) notFound();
  return user;
}
`,
        "app/admin/page.jsx": `import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { deleteUser } from "./actions";

export default async function AdminPage() {
  const me = await requireRole("editor", "admin");
  return (
    <main>
      <h1 className="text-xl font-bold">Admin</h1>
      <ul className="space-y-2">
        {db.users.map((user) => (
          <li key={user.id} className="flex justify-between">
            {user.name} ({user.role})
            {me.role === "admin" && user.id !== me.id && (
              <form action={deleteUser.bind(null, user.id)}>
                <button aria-label={\`Delete \${user.name}\`}>Delete</button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
`,
        "app/admin/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export async function deleteUser(id) {
  const me = await getUser(); // from the cookie, never from the arguments
  if (me?.role !== "admin" || me.id === id) return { error: "Not allowed" };
  db.users = db.users.filter((user) => user.id !== id);
  revalidatePath("/admin");
  return { error: null };
}
`,
      },
      note: `Next.js also has <code>forbidden()</code> with <code>forbidden.jsx</code> for a real 403, behind an experimental flag. <code>notFound()</code> answers 404, which has one advantage: it does not reveal that the page exists.`,
    },
  ],
  traps: [
    {
      label: "only the button is protected",
      files: {
        "proxy.js": `import { NextResponse } from "next/server";
export function proxy(r) { return r.cookies.has("session") ? NextResponse.next() : NextResponse.redirect(new URL("/login", r.url)); }
export const config = { matcher: ["/account", "/admin/:path*"] };
`,
        "lib/session.js": `import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db } from "./db";
export async function getUser() { const t = (await cookies()).get("session")?.value; return db.users.find((u) => u.id === db.sessions[t]) ?? null; }
export async function requireRole(...r) { const u = await getUser(); if (!u) redirect("/login"); if (!r.includes(u.role)) notFound(); return u; }
`,
        "app/admin/page.jsx": `import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { deleteUser } from "./actions";
export default async function P() { const m = await requireRole("editor", "admin"); return <><h1>Admin</h1><ul>{db.users.map((u) => <li key={u.id}>{u.name}{m.role === "admin" && u.id !== m.id && <form action={deleteUser.bind(null, u.id)}><button>Delete {u.name}</button></form>}</li>)}</ul></>; }
`,
      },
    },
  ],
  explain: `<b>What to say about it:</b> defence in layers. The proxy saves work, the page protects what is read, the action protects what is changed. If you may keep only one of the three, it is never the proxy.`,
};
