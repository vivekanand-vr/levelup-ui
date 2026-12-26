import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w32-03",
  title: "Restaurants, filters in the URL",
  difficulty: 3,
  prompt: `<p>The restaurant list from the mid rounds, with every filter in the address. A filtered list can then be shared, reloaded and reached with the back button. <code>lib/restaurants.js</code> has <code>getRestaurants()</code>: <code>{ id, name, rating, minutes, veg }</code>.</p>
<ul>
<li><code>app/page.jsx</code> (a Server Component) reads <code>searchParams</code>: <code>q</code> (part of the name, any case), <code>rating=4</code> (that rating or better), <code>veg=1</code>, and <code>sort=rating</code> (best first) or <code>sort=time</code> (fastest first). It shows an <code>&lt;article&gt;</code> with the name as a heading for each match, or <b>No restaurants match</b>.</li>
<li>Unknown values, such as <code>sort=abc</code> or <code>rating=lots</code>, are ignored.</li>
<li><code>components/Filters.jsx</code> (a Client Component) has buttons <b>Rating 4+</b> and <b>Pure veg</b> with <code>aria-pressed</code>, a select labelled <b>Sort by</b> (<b>Relevance</b>, <b>Rating</b>, <b>Delivery time</b>), and a form with a box labelled <b>Search</b> that applies on Enter.</li>
<li>Changing one filter keeps the others. A filter that is off is not in the address: with none it is just <code>/</code>.</li>
</ul>`,
  hint: [
    `<code>new URLSearchParams(useSearchParams())</code> gives you a copy to change: <code>set</code> or <code>delete</code>, then <code>router.push(…)</code>.`,
    `Do not copy the filters into <code>useState</code>. The address is the state, so the buttons are always right, also after "back".`,
  ],
  files: {
    "app/page.jsx": `import Filters from "@/components/Filters";
import { getRestaurants } from "@/lib/restaurants";

export default async function RestaurantsPage({ searchParams }) {
  const restaurants = await getRestaurants();
  // TODO: filter and sort
  return (
    <main>
      <Filters />
      {restaurants.map((r) => (
        <article key={r.id}>
          <h2>{r.name}</h2>
        </article>
      ))}
    </main>
  );
}
`,
    "components/Filters.jsx": `"use client";

export default function Filters() {
  // TODO
  return <button>Pure veg</button>;
}
`,
    "app/layout.jsx": `import "./globals.css";

export const metadata = { title: "Restaurants" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-2xl p-6">{children}</body>
    </html>
  );
}
`,
    "app/globals.css": `@import "tailwindcss";
`,
    "lib/restaurants.js": `const RESTAURANTS = [
  { id: 1, name: "Curry Leaf", rating: 4.3, minutes: 35, veg: false },
  { id: 2, name: "Green Bowl", rating: 4.6, minutes: 25, veg: true },
  { id: 3, name: "Pizza Corner", rating: 3.8, minutes: 20, veg: false },
  { id: 4, name: "Dosa House", rating: 4.0, minutes: 28, veg: true },
  { id: 5, name: "Leaf & Bean", rating: 3.9, minutes: 15, veg: true },
];

export async function getRestaurants() {
  return RESTAURANTS;
}
`,
  },
  entry: "app/page.jsx",
  tests: `
const names = () => screen.queryAllByRole("article").map((a) => within(a).getByRole("heading").textContent);
const shows = (...list) => waitFor(() => expect(names()).toEqual(list));
const query = (router) => Object.fromEntries(new URLSearchParams(router.search));
test("the server filters by the address", async () => {
  const first = await renderRoute("/?veg=1&rating=4&sort=time");
  await shows("Green Bowl", "Dosa House");
  expect(screen.getByRole("button", { name: "Pure veg" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByLabelText("Sort by").selectedOptions[0].textContent).toBe("Delivery time");
  first.unmount();
  await renderRoute("/?q=LEAF");
  await shows("Curry Leaf", "Leaf & Bean");
  expect(screen.getByLabelText("Search")).toHaveValue("LEAF");
});
test("ignores unknown values", async () => {
  const first = await renderRoute("/?sort=abc&rating=lots&veg=no");
  await shows("Curry Leaf", "Green Bowl", "Pizza Corner", "Dosa House", "Leaf & Bean");
  first.unmount();
  await renderRoute("/?q=zzz");
  expect(await screen.findByText("No restaurants match")).toBeInTheDocument();
});
test("filters change the address and keep each other", async () => {
  const { router } = await renderRoute("/");
  await user.click(screen.getByRole("button", { name: "Pure veg" }));
  await shows("Green Bowl", "Dosa House", "Leaf & Bean");
  await user.click(screen.getByRole("button", { name: "Rating 4+" }));
  await shows("Green Bowl", "Dosa House");
  expect(query(router)).toEqual({ veg: "1", rating: "4" });
  await user.click(screen.getByRole("button", { name: "Pure veg" }));
  await shows("Curry Leaf", "Green Bowl", "Dosa House");
  await user.click(screen.getByRole("button", { name: "Rating 4+" }));
  await waitFor(() => expect(names()).toHaveLength(5));
  expect(router.search).toBe("");
});
test("sorting and searching are in the address too", async () => {
  const { router } = await renderRoute("/?veg=1");
  await user.selectOptions(screen.getByLabelText("Sort by"), "Delivery time");
  await shows("Leaf & Bean", "Green Bowl", "Dosa House");
  await user.type(screen.getByLabelText("Search"), "bo{Enter}");
  await shows("Green Bowl");
  expect(query(router)).toEqual({ veg: "1", sort: "time", q: "bo" });
  await user.selectOptions(screen.getByLabelText("Sort by"), "Relevance");
  await waitFor(() => expect(query(router)).toEqual({ veg: "1", q: "bo" }));
});
test("the back button works", async () => {
  const { router } = await renderRoute("/");
  await user.click(screen.getByRole("button", { name: "Pure veg" }));
  await waitFor(() => expect(names()).toHaveLength(3));
  await act(async () => router.back());
  await waitFor(() => expect(names()).toHaveLength(5));
  expect(screen.getByRole("button", { name: "Pure veg" })).toHaveAttribute("aria-pressed", "false");
});`,
  solutions: [
    {
      label: "the address is the state",
      files: {
        "app/page.jsx": `import Filters from "@/components/Filters";
import { getRestaurants } from "@/lib/restaurants";

const SORTS = {
  rating: (a, b) => b.rating - a.rating,
  time: (a, b) => a.minutes - b.minutes,
};
// A repeated parameter (?q=a&q=b) arrives as an array
const first = (value) => (Array.isArray(value) ? value[0] : value);

export default async function RestaurantsPage({ searchParams }) {
  const params = await searchParams;
  const text = (first(params.q) ?? "").trim().toLowerCase();
  const rating = Number(first(params.rating)) || 0; // NaN: ignored
  const onlyVeg = first(params.veg) === "1";
  const sort = Object.hasOwn(SORTS, first(params.sort) ?? "") ? SORTS[first(params.sort)] : null;

  const found = (await getRestaurants()).filter(
    (r) => r.name.toLowerCase().includes(text) && r.rating >= rating && (!onlyVeg || r.veg),
  );
  const visible = sort ? found.toSorted(sort) : found;

  return (
    <main className="space-y-4">
      <Filters />
      {visible.length === 0 && <p>No restaurants match</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {visible.map((r) => (
          <article key={r.id} className="rounded-xl border p-4">
            <h2 className="font-bold">{r.name}</h2>
            <p>
              ★ {r.rating.toFixed(1)} · {r.minutes} min
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
`,
        "components/Filters.jsx": `"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function Filters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /** Sets one parameter (or removes it, if the value is empty) and keeps the others. */
  function setParam(name, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value);
    else next.delete(name);
    const query = next.toString();
    router.push(query ? \`\${pathname}?\${query}\` : pathname);
  }

  const toggles = [
    { name: "rating", value: "4", label: "Rating 4+" },
    { name: "veg", value: "1", label: "Pure veg" },
  ];
  const q = searchParams.get("q") ?? "";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setParam("q", new FormData(e.currentTarget).get("q").trim());
        }}
      >
        {/* the key gives the box a new start value after "back" */}
        <input key={q} name="q" type="search" aria-label="Search" defaultValue={q} className="rounded border px-3 py-1" />
      </form>
      {toggles.map(({ name, value, label }) => {
        const pressed = searchParams.get(name) === value;
        return (
          <button
            key={name}
            aria-pressed={pressed}
            onClick={() => setParam(name, pressed ? "" : value)}
            className="rounded-full border px-3 py-1 aria-pressed:bg-slate-900 aria-pressed:text-white"
          >
            {label}
          </button>
        );
      })}
      <label>
        Sort by{" "}
        <select value={searchParams.get("sort") ?? ""} onChange={(e) => setParam("sort", e.target.value)}>
          <option value="">Relevance</option>
          <option value="rating">Rating</option>
          <option value="time">Delivery time</option>
        </select>
      </label>
    </div>
  );
}
`,
      },
      note: `<code>push</code> adds a step to the history for every click. For a search that updates while typing, use <code>replace</code> and a debounce.`,
    },
  ],
  traps: [
    {
      label: "a click forgets the other filters",
      files: {
        "components/Filters.jsx": `"use client";
import { useRouter, useSearchParams } from "next/navigation";
export default function Filters() {
  const r = useRouter(), s = useSearchParams();
  const go = (k, v) => r.push(v ? "/?" + k + "=" + encodeURIComponent(v) : "/");
  return (<><form onSubmit={(e) => { e.preventDefault(); go("q", e.target.q.value); }}><input name="q" aria-label="Search" defaultValue={s.get("q") || ""} /></form><button aria-pressed={s.get("rating") === "4"} onClick={() => go("rating", s.get("rating") ? "" : "4")}>Rating 4+</button><button aria-pressed={s.get("veg") === "1"} onClick={() => go("veg", s.get("veg") ? "" : "1")}>Pure veg</button><select aria-label="Sort by" value={s.get("sort") || ""} onChange={(e) => go("sort", e.target.value)}><option value="">Relevance</option><option value="rating">Rating</option><option value="time">Delivery time</option></select></>);
}
`,
        "app/page.jsx": `import Filters from "@/components/Filters";
import { getRestaurants } from "@/lib/restaurants";
export default async function P({ searchParams }) {
  const p = await searchParams;
  const l = (await getRestaurants()).filter((r) => r.name.toLowerCase().includes((p.q || "").toLowerCase()) && r.rating >= (Number(p.rating) || 0) && (p.veg !== "1" || r.veg));
  const v = p.sort === "rating" ? l.toSorted((a, b) => b.rating - a.rating) : p.sort === "time" ? l.toSorted((a, b) => a.minutes - b.minutes) : l;
  return <><Filters />{v.length ? v.map((r) => <article key={r.id}><h2>{r.name}</h2></article>) : "No restaurants match"}</>;
}
`,
      },
    },
  ],
  explain: `<b>What to say about it:</b> one source of truth. If the filters are in <code>useState</code> <i>and</i> in the address, "back" changes only one of them. Search engines and shared links are the other two reasons.`,
};
