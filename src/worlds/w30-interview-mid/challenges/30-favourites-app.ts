import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-30",
  title: "Favourites app with two routes",
  difficulty: 3,
  companies: ["Microsoft"],
  prompt: `<p>Use React Router (<code>react-router-dom</code>). <code>main.jsx</code> is ready: it puts <code>&lt;App /&gt;</code> into a <code>MemoryRouter</code>. The items are in <code>items.js</code>: <code>{ id, name, description }</code>.</p>
<ul>
<li>A <code>&lt;nav&gt;</code> with links <b>Home</b> (<code>/</code>) and <b>Favourites (0)</b> (<code>/favourites</code>) is on every page.</li>
<li>Home has the heading <b>All items</b>, a search box labelled <b>Search</b> (by name, any case), and one <code>&lt;li&gt;</code> per item with a link to <code>/item/:id</code> and a button <b>Add</b> + its name, or <b>Remove</b> + its name when it is a favourite.</li>
<li>Favourites has the heading <b>Your favourites</b> with the same kind of list, or <b>No favourites yet</b>.</li>
<li><code>/item/:id</code> shows the name as a heading, the description and the same button. An unknown id shows <b>Item not found</b>.</li>
<li>Favourites stay when you change the page and after a reload (<code>localStorage</code>).</li>
</ul>`,
  hint: [
    `The favourites belong above the routes: in <code>App</code> or in a context.`,
    `Store ids only. A URL parameter is always a string: compare with <code>String(item.id)</code>.`,
  ],
  files: {
    "App.jsx": `export default function App() {
  // TODO: <Routes> with three routes
  return <h1>All items</h1>;
}
`,
    "main.jsx": `import { MemoryRouter } from "react-router-dom";
import App from "./App";

export default function Main({ initialPath = "/" }) {
  return (
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>
  );
}
`,
    "items.js": `export const ITEMS = [
  { id: 1, name: "Trail map", description: "Twelve walks near the coast." },
  { id: 2, name: "Tent", description: "Sleeps two, weighs 1.8 kg." },
  { id: 3, name: "Head torch", description: "Forty hours on one charge." },
];
`,
  },
  entry: "main.jsx",
  tests: `
import Main from "./main";
const items = () => screen.queryAllByRole("listitem").map((li) => within(li).getByRole("link").textContent);
const press = (name) => user.click(screen.getByRole("button", { name }));
const go = (name) => user.click(screen.getByRole("link", { name }));
const start = (path) => { localStorage.clear(); return render(<Main initialPath={path} />); };
test("home lists and searches the items", async () => {
  start();
  expect(screen.getByRole("heading", { name: "All items" })).toBeInTheDocument();
  expect(items()).toEqual(["Trail map", "Tent", "Head torch"]);
  await user.type(screen.getByLabelText("Search"), "TR");
  expect(items()).toEqual(["Trail map"]);
});
test("favourites can be added and removed", async () => {
  start();
  await press("Add Tent");
  await press("Add Head torch");
  expect(screen.getByRole("button", { name: "Remove Tent" })).toBeInTheDocument();
  await go("Favourites (2)");
  expect(screen.getByRole("heading", { name: "Your favourites" })).toBeInTheDocument();
  expect(items()).toEqual(["Tent", "Head torch"]);
  await press("Remove Tent");
  await press("Remove Head torch");
  expect(screen.getByText("No favourites yet")).toBeInTheDocument();
});
test("details have their own page", async () => {
  start();
  await go("Tent");
  expect(screen.getByRole("heading", { name: "Tent" })).toBeInTheDocument();
  expect(screen.getByText("Sleeps two, weighs 1.8 kg.")).toBeInTheDocument();
  await press("Add Tent");
  await go("Favourites (1)");
  expect(items()).toEqual(["Tent"]);
});
test("opens at any page, and knows unknown items", () => {
  const { unmount } = start("/item/3");
  expect(screen.getByRole("heading", { name: "Head torch" })).toBeInTheDocument();
  unmount();
  start("/item/99");
  expect(screen.getByText("Item not found")).toBeInTheDocument();
});
test("favourites survive a reload", async () => {
  const { unmount } = start();
  await press("Add Tent");
  unmount();
  render(<Main initialPath="/favourites" />);
  expect(items()).toEqual(["Tent"]);
});`,
  solutions: [
    {
      label: "a layout route that passes the favourites on",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, Route, Routes, useOutletContext, useParams } from "react-router-dom";
import { ITEMS } from "./items";

const KEY = "favourites";

function useFavourites() {
  const [ids, setIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) ?? [];
    } catch {
      return [];
    }
  });
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(ids)), [ids]);
  const toggle = (id) => setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  return { ids, toggle };
}

function Layout() {
  const favourites = useFavourites();
  return (
    <div className="mx-auto max-w-lg p-6">
      <nav className="mb-6 flex gap-4">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/favourites">{\`Favourites (\${favourites.ids.length})\`}</NavLink>
      </nav>
      <Outlet context={favourites} />
    </div>
  );
}

function FavouriteButton({ item }) {
  const { ids, toggle } = useOutletContext();
  const action = ids.includes(item.id) ? "Remove" : "Add";
  return (
    <button aria-label={\`\${action} \${item.name}\`} onClick={() => toggle(item.id)} className="rounded border px-3 py-1">
      {action}
    </button>
  );
}

function ItemList({ items }) {
  return (
    <ul className="mt-4 space-y-2">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between rounded-xl border p-3">
          <Link to={\`/item/\${item.id}\`}>{item.name}</Link>
          <FavouriteButton item={item} />
        </li>
      ))}
    </ul>
  );
}

function Home() {
  const [search, setSearch] = useState("");
  const text = search.trim().toLowerCase();
  return (
    <>
      <h1 className="text-xl font-bold">All items</h1>
      <input type="search" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded border px-3 py-1" />
      <ItemList items={ITEMS.filter((item) => item.name.toLowerCase().includes(text))} />
    </>
  );
}

function Favourites() {
  const { ids } = useOutletContext();
  return (
    <>
      <h1 className="text-xl font-bold">Your favourites</h1>
      {ids.length === 0 ? <p>No favourites yet</p> : <ItemList items={ITEMS.filter((item) => ids.includes(item.id))} />}
    </>
  );
}

function Details() {
  const { id } = useParams();
  const item = ITEMS.find((i) => String(i.id) === id);
  if (!item) return <p>Item not found</p>;
  return (
    <>
      <h1 className="text-xl font-bold">{item.name}</h1>
      <p className="my-3">{item.description}</p>
      <FavouriteButton item={item} />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="favourites" element={<Favourites />} />
        <Route path="item/:id" element={<Details />} />
      </Route>
    </Routes>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "every page has its own favourites",
      files: {
        "App.jsx": `import { useState } from "react";
import { Link, Route, Routes, useParams } from "react-router-dom";
import { ITEMS } from "./items";
function Page({ title, only, one }) {
  const [f, setF] = useState([]), [q, setQ] = useState("");
  const { id } = useParams();
  const b = (i) => <button onClick={() => setF(f.includes(i) ? f.filter((x) => x !== i) : [...f, i])}>{(f.includes(i) ? "Remove " : "Add ") + i.name}</button>;
  const it = ITEMS.find((i) => String(i.id) === id);
  const nav = <nav><Link to="/">Home</Link><Link to="/favourites">{"Favourites (" + f.length + ")"}</Link></nav>;
  if (one) return it ? <>{nav}<h1>{it.name}</h1><p>{it.description}</p>{b(it)}</> : "Item not found";
  const l = (only ? f : ITEMS).filter((i) => i.name.toLowerCase().includes(q.toLowerCase()));
  return <>{nav}<h1>{title}</h1><input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} /><ul>{l.map((i) => <li key={i.id}><Link to={"/item/" + i.id}>{i.name}</Link>{b(i)}</li>)}</ul>{!l.length && "No favourites yet"}</>;
}
export default function App() { return <Routes><Route path="/" element={<Page key="a" title="All items" />} /><Route path="/favourites" element={<Page key="b" title="Your favourites" only />} /><Route path="/item/:id" element={<Page key="c" one />} /></Routes>; }
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> where the shared state lives, and links that can be opened directly. Try <code>/item/3</code> as the first page before you say you are done.`,
};
