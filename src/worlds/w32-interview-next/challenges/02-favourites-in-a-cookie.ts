import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w32-02",
  title: "Favourites, kept in a cookie",
  difficulty: 3,
  prompt: `<p>The favourites app from the mid rounds. With a cookie instead of <code>localStorage</code>, the server already knows the favourites when it renders. <code>lib/items.js</code> has the items: <code>{ id, name, description }</code>.</p>
<ul>
<li><code>/</code>: the heading <b>All items</b> and one <code>&lt;li&gt;</code> per item, with a link to <code>/item/<i>id</i></code> and a button <b>Add</b> + name or <b>Remove</b> + name.</li>
<li><code>/item/[id]</code>: the name as a heading, the description and the same button. The browser's title is the name. An unknown id shows <b>Item not found</b> from <code>not-found.jsx</code>.</li>
<li><code>/favourites</code>: the heading <b>Your favourites</b> with the same kind of list, or <b>No favourites yet</b>.</li>
<li>The layout links to <b>Home</b> and <b>Favourites (0)</b> on every page.</li>
<li>The ids are in a cookie named <code>favourites</code>, for example <code>1,3</code>. Ignore anything strange in it: a visitor can change it. The buttons work without client components.</li>
</ul>`,
  hint: [
    `Write <code>getFavouriteIds()</code> once, in <code>lib/favourites.js</code>: read the cookie, split it, keep only ids of real items.`,
    `A button without a client component: <code>&lt;form action={toggleFavourite.bind(null, item.id)}&gt;</code>. Setting a cookie in an action renders the page again.`,
  ],
  files: {
    "app/page.jsx": `import { ITEMS } from "@/lib/items";

export default function HomePage() {
  // TODO
  return <h1>All items</h1>;
}
`,
    "app/layout.jsx": `import Link from "next/link";
import "./globals.css";

export const metadata = { title: "Favourites" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-lg p-6">
        <nav className="mb-6 flex gap-4">
          <Link href="/">Home</Link>
          {/* TODO: Favourites (n) */}
        </nav>
        {children}
      </body>
    </html>
  );
}
`,
    "app/globals.css": `@import "tailwindcss";
`,
    "lib/items.js": `export const ITEMS = [
  { id: 1, name: "Trail map", description: "Twelve walks near the coast." },
  { id: 2, name: "Tent", description: "Sleeps two, weighs 1.8 kg." },
  { id: 3, name: "Head torch", description: "Forty hours on one charge." },
];
`,
  },
  entry: "app/page.jsx",
  tests: `
const items = () => screen.queryAllByRole("listitem").map((l) => within(l).getByRole("link").textContent);
const press = (name) => user.click(screen.getByRole("button", { name }));
test("lists the items and saves favourites in the cookie", async () => {
  const { cookies } = await renderRoute("/");
  expect(items()).toEqual(["Trail map", "Tent", "Head torch"]);
  await press("Add Tent");
  expect(await screen.findByRole("button", { name: "Remove Tent" })).toBeInTheDocument();
  expect(await screen.findByRole("link", { name: "Favourites (1)" })).toBeInTheDocument();
  await press("Add Trail map");
  await screen.findByRole("link", { name: "Favourites (2)" });
  expect(cookies.get("favourites").split(",").sort()).toEqual(["1", "2"]);
});
test("the first HTML already knows the favourites", async () => {
  await renderRoute("/favourites", { cookies: { favourites: "3,1" } });
  expect(screen.getByRole("heading", { name: "Your favourites" })).toBeInTheDocument();
  expect(items().sort()).toEqual(["Head torch", "Trail map"]);
  await press("Remove Trail map");
  await waitFor(() => expect(items()).toEqual(["Head torch"]));
  await press("Remove Head torch");
  expect(await screen.findByText("No favourites yet")).toBeInTheDocument();
});
test("details have their own page and title", async () => {
  await renderRoute("/");
  await user.click(screen.getByRole("link", { name: "Tent" }));
  expect(await screen.findByRole("heading", { name: "Tent" })).toBeInTheDocument();
  expect(screen.getByText("Sleeps two, weighs 1.8 kg.")).toBeInTheDocument();
  await waitFor(() => expect(document.title).toBe("Tent"));
  await press("Add Tent");
  expect(await screen.findByRole("button", { name: "Remove Tent" })).toBeInTheDocument();
});
test("an unknown item is not found", async () => {
  await renderRoute("/item/99");
  expect(await screen.findByText("Item not found")).toBeInTheDocument();
});
test("a strange cookie does no harm", async () => {
  await renderRoute("/favourites", { cookies: { favourites: "2,2,99,abc,,<b>" } });
  expect(items()).toEqual(["Tent"]);
  expect(screen.getByRole("link", { name: "Favourites (1)" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "one helper for the cookie, one action",
      files: {
        "lib/favourites.js": `import { cookies } from "next/headers";
import { ITEMS } from "./items";

/** The favourite items' ids. The cookie comes from the visitor: keep only what we know. */
export async function getFavouriteIds() {
  const text = (await cookies()).get("favourites")?.value ?? "";
  const ids = text.split(",").map(Number);
  return ITEMS.map((item) => item.id).filter((id) => ids.includes(id));
}
`,
        "app/actions.js": `"use server";
import { cookies } from "next/headers";
import { getFavouriteIds } from "@/lib/favourites";
import { ITEMS } from "@/lib/items";

export async function toggleFavourite(id) {
  if (!ITEMS.some((item) => item.id === id)) return;
  const ids = await getFavouriteIds();
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  (await cookies()).set("favourites", next.join(","), { maxAge: 60 * 60 * 24 * 365 });
}
`,
        "components/FavouriteButton.jsx": `import { toggleFavourite } from "@/app/actions";
import { getFavouriteIds } from "@/lib/favourites";

export default async function FavouriteButton({ item }) {
  const isFavourite = (await getFavouriteIds()).includes(item.id);
  const action = isFavourite ? "Remove" : "Add";
  return (
    <form action={toggleFavourite.bind(null, item.id)}>
      <button aria-label={\`\${action} \${item.name}\`} className="rounded border px-3 py-1">
        {action}
      </button>
    </form>
  );
}
`,
        "components/ItemList.jsx": `import Link from "next/link";
import FavouriteButton from "./FavouriteButton";

export default function ItemList({ items }) {
  return (
    <ul className="mt-4 space-y-2">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between rounded-xl border p-3">
          <Link href={\`/item/\${item.id}\`}>{item.name}</Link>
          <FavouriteButton item={item} />
        </li>
      ))}
    </ul>
  );
}
`,
        "app/page.jsx": `import ItemList from "@/components/ItemList";
import { ITEMS } from "@/lib/items";

export default function HomePage() {
  return (
    <main>
      <h1 className="text-xl font-bold">All items</h1>
      <ItemList items={ITEMS} />
    </main>
  );
}
`,
        "app/favourites/page.jsx": `import ItemList from "@/components/ItemList";
import { getFavouriteIds } from "@/lib/favourites";
import { ITEMS } from "@/lib/items";

export default async function FavouritesPage() {
  const ids = await getFavouriteIds();
  return (
    <main>
      <h1 className="text-xl font-bold">Your favourites</h1>
      {ids.length === 0 ? <p>No favourites yet</p> : <ItemList items={ITEMS.filter((item) => ids.includes(item.id))} />}
    </main>
  );
}
`,
        "app/item/[id]/page.jsx": `import { notFound } from "next/navigation";
import FavouriteButton from "@/components/FavouriteButton";
import { ITEMS } from "@/lib/items";

const findItem = async (params) => {
  const { id } = await params;
  return ITEMS.find((item) => String(item.id) === id);
};

export async function generateMetadata({ params }) {
  return { title: (await findItem(params))?.name ?? "Not found" };
}

export default async function ItemPage({ params }) {
  const item = await findItem(params);
  if (!item) notFound();
  return (
    <main className="space-y-3">
      <h1 className="text-xl font-bold">{item.name}</h1>
      <p>{item.description}</p>
      <FavouriteButton item={item} />
    </main>
  );
}
`,
        "app/item/[id]/not-found.jsx": `export default function ItemNotFound() {
  return <p>Item not found</p>;
}
`,
        "app/layout.jsx": `import Link from "next/link";
import { getFavouriteIds } from "@/lib/favourites";
import "./globals.css";

export const metadata = { title: "Favourites" };

export default async function RootLayout({ children }) {
  const ids = await getFavouriteIds();
  return (
    <html lang="en">
      <body className="mx-auto max-w-lg p-6">
        <nav className="mb-6 flex gap-4">
          <Link href="/">Home</Link>
          <Link href="/favourites">{\`Favourites (\${ids.length})\`}</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
`,
      },
      note: `Reading a cookie in the root layout makes every page dynamic: none of them can be rendered at build time. If only the number needs it, put the link into its own component inside <code>&lt;Suspense&gt;</code>.`,
    },
  ],
  traps: [
    {
      label: "the cookie is trusted",
      files: {
        "lib/favourites.js": `import { cookies } from "next/headers";
export async function getFavouriteIds() { return ((await cookies()).get("favourites")?.value || "").split(",").filter(Boolean).map(Number); }
`,
        "app/actions.js": `"use server";
import { cookies } from "next/headers";
import { getFavouriteIds } from "@/lib/favourites";
export async function toggle(id) { const i = await getFavouriteIds(); (await cookies()).set("favourites", (i.includes(id) ? i.filter((x) => x !== id) : [...i, id]).join(",")); }
`,
        "app/List.jsx": `import Link from "next/link";
import { toggle } from "./actions";
import { getFavouriteIds } from "@/lib/favourites";
export async function Fav({ i }) { const f = await getFavouriteIds(); return <form action={toggle.bind(null, i.id)}><button>{(f.includes(i.id) ? "Remove " : "Add ") + i.name}</button></form>; }
export default function List({ items }) { return <ul>{items.map((i) => <li key={i.id}><Link href={"/item/" + i.id}>{i.name}</Link><Fav i={i} /></li>)}</ul>; }
`,
        "app/page.jsx": `import { ITEMS } from "@/lib/items";
import List from "./List";
export default function P() { return <><h1>All items</h1><List items={ITEMS} /></>; }
`,
        "app/favourites/page.jsx": `import { ITEMS } from "@/lib/items";
import { getFavouriteIds } from "@/lib/favourites";
import List from "../List";
export default async function P() { const f = await getFavouriteIds(); return <><h1>Your favourites</h1>{f.length ? <List items={ITEMS.filter((i) => f.includes(i.id))} /> : "No favourites yet"}</>; }
`,
        "app/item/[id]/page.jsx": `import { ITEMS } from "@/lib/items";
import { Fav } from "../../List";
export async function generateMetadata({ params }) { const { id } = await params; return { title: ITEMS.find((i) => i.id == id)?.name }; }
export default async function P({ params }) { const { id } = await params; const i = ITEMS.find((x) => x.id == id); return i ? <><h1>{i.name}</h1><p>{i.description}</p><Fav i={i} /></> : "Item not found"; }
`,
        "app/layout.jsx": `import Link from "next/link";
import { getFavouriteIds } from "@/lib/favourites";
export default async function L({ children }) { return <html><body><Link href="/">Home</Link><Link href="/favourites">{"Favourites (" + (await getFavouriteIds()).length + ")"}</Link>{children}</body></html>; }
`,
      },
    },
  ],
  explain: `<b>What to say about it:</b> the trade. A cookie is sent with every request and holds about 4 KB, but the page is right from the first paint. <code>localStorage</code> is bigger and only exists after hydration, so the heart icons flicker.`,
};
