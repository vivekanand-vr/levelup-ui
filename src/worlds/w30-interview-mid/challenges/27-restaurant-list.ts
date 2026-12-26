import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-27",
  title: "Restaurant list with filters",
  difficulty: 2,
  companies: ["Swiggy"],
  prompt: `<p>Show restaurants from <code>fetchRestaurants()</code> in <code>api.js</code>: <code>{ id, name, cuisines, rating, minutes, veg }</code>.</p>
<ul>
<li>While loading show <b>Loading restaurants...</b>. On failure show <b>Could not load restaurants</b> and a button <b>Try again</b>.</li>
<li>Each restaurant is an <code>&lt;article&gt;</code> with its name as a heading, its cuisines, rating and minutes.</li>
<li>Filters: a search box labelled <b>Search</b> (name or cuisine, any case), and buttons <b>Rating 4+</b>, <b>Pure veg</b> and <b>Under 30 min</b> with <code>aria-pressed</code>. All active filters must match.</li>
<li>A <code>&lt;select&gt;</code> labelled <b>Sort by</b> with <b>Relevance</b> (as delivered), <b>Rating</b> (best first) and <b>Delivery time</b> (fastest first).</li>
<li>Show <b>5 restaurants</b> (or <b>1 restaurant</b>). With no match show <b>No restaurants match</b>.</li>
</ul>`,
  hint: [
    `Describe the filters as data: <code>{ id, label, test: (r) =&gt; … }</code>. Applying them is then one line, and a new filter is one more entry.`,
  ],
  files: {
    "App.jsx": `import { fetchRestaurants } from "./api";

export default function App() {
  // TODO
  return <p>Loading restaurants...</p>;
}
`,
    "api.js": `const RESTAURANTS = [
  { id: 1, name: "Curry Leaf", cuisines: ["South Indian", "Biryani"], rating: 4.3, minutes: 35, veg: false },
  { id: 2, name: "Green Bowl", cuisines: ["Salads"], rating: 4.6, minutes: 25, veg: true },
  { id: 3, name: "Pizza Corner", cuisines: ["Italian", "Pizza"], rating: 3.8, minutes: 20, veg: false },
  { id: 4, name: "Dosa House", cuisines: ["South Indian"], rating: 4.0, minutes: 28, veg: true },
  { id: 5, name: "Noodle Box", cuisines: ["Chinese"], rating: 4.1, minutes: 40, veg: false },
];

// The pretend server. Tests change these settings.
export const server = { delay: 500, fail: false };

export async function fetchRestaurants() {
  const { delay, fail } = server;
  await new Promise((resolve) => setTimeout(resolve, delay));
  if (fail) throw new Error("500");
  return RESTAURANTS;
}
`,
  },
  tests: `
import { server } from "./api";
const names = () => screen.queryAllByRole("article").map((a) => within(a).getByRole("heading").textContent);
const start = async (over) => { Object.assign(server, { delay: 10, fail: false }, over); render(<App />); };
const toggle = (name) => user.click(screen.getByRole("button", { name }));
test("loads the list", async () => {
  await start();
  expect(screen.getByText("Loading restaurants...")).toBeInTheDocument();
  expect(await screen.findByText("5 restaurants")).toBeInTheDocument();
  expect(names()).toEqual(["Curry Leaf", "Green Bowl", "Pizza Corner", "Dosa House", "Noodle Box"]);
});
test("a failure can be tried again", async () => {
  await start({ fail: true });
  expect(await screen.findByText("Could not load restaurants")).toBeInTheDocument();
  server.fail = false;
  await toggle("Try again");
  expect(await screen.findByText("5 restaurants")).toBeInTheDocument();
  expect(screen.queryByText("Could not load restaurants")).toBeNull();
});
test("filters add up", async () => {
  await start();
  await screen.findByText("5 restaurants");
  await toggle("Rating 4+");
  expect(screen.getByRole("button", { name: "Rating 4+" })).toHaveAttribute("aria-pressed", "true");
  expect(names()).toEqual(["Curry Leaf", "Green Bowl", "Dosa House", "Noodle Box"]);
  await toggle("Under 30 min");
  expect(names()).toEqual(["Green Bowl", "Dosa House"]);
  await user.type(screen.getByLabelText("Search"), "SOUTH");
  expect(names()).toEqual(["Dosa House"]);
  expect(screen.getByText("1 restaurant")).toBeInTheDocument();
  await toggle("Rating 4+");
  await toggle("Under 30 min");
  expect(names()).toEqual(["Curry Leaf", "Dosa House"]);
  await user.type(screen.getByLabelText("Search"), "zz");
  expect(screen.getByText("No restaurants match")).toBeInTheDocument();
});
test("sorts, and returns to the original order", async () => {
  await start();
  await screen.findByText("5 restaurants");
  const by = (v) => user.selectOptions(screen.getByLabelText("Sort by"), v);
  await by("Rating");
  expect(names()).toEqual(["Green Bowl", "Curry Leaf", "Noodle Box", "Dosa House", "Pizza Corner"]);
  await by("Delivery time");
  expect(names()).toEqual(["Pizza Corner", "Green Bowl", "Dosa House", "Curry Leaf", "Noodle Box"]);
  await toggle("Pure veg");
  expect(names()).toEqual(["Green Bowl", "Dosa House"]);
  await toggle("Pure veg");
  await by("Relevance");
  expect(names()[0]).toBe("Curry Leaf");
});`,
  solutions: [
    {
      label: "filters and sorting as data",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchRestaurants } from "./api";

const FILTERS = [
  { id: "rating", label: "Rating 4+", test: (r) => r.rating >= 4 },
  { id: "veg", label: "Pure veg", test: (r) => r.veg },
  { id: "fast", label: "Under 30 min", test: (r) => r.minutes < 30 },
];
const SORTS = {
  Relevance: null,
  Rating: (a, b) => b.rating - a.rating,
  "Delivery time": (a, b) => a.minutes - b.minutes,
};

function useRestaurants() {
  const [state, setState] = useState({ status: "loading", restaurants: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetchRestaurants().then(
      (restaurants) => !ignore && setState({ status: "ready", restaurants }),
      () => !ignore && setState({ status: "error", restaurants: [] }),
    );
    return () => {
      ignore = true;
    };
  }, [attempt]);

  function retry() {
    setState({ status: "loading", restaurants: [] });
    setAttempt(attempt + 1);
  }
  return { ...state, retry };
}

export default function App() {
  const { status, restaurants, retry } = useRestaurants();
  const [active, setActive] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Relevance");

  if (status === "loading") return <p>Loading restaurants...</p>;
  if (status === "error") {
    return (
      <div role="alert">
        <p>Could not load restaurants</p>
        <button onClick={retry}>Try again</button>
      </div>
    );
  }

  const text = search.trim().toLowerCase();
  const found = restaurants.filter(
    (r) => [r.name, ...r.cuisines].some((t) => t.toLowerCase().includes(text)) && FILTERS.every((f) => !active.includes(f.id) || f.test(r)),
  );
  const visible = SORTS[sort] ? found.toSorted(SORTS[sort]) : found;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <input type="search" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded border px-3 py-1" />
        {FILTERS.map((f) => (
          <button
            key={f.id}
            aria-pressed={active.includes(f.id)}
            onClick={() => setActive(active.includes(f.id) ? active.filter((id) => id !== f.id) : [...active, f.id])}
            className="rounded-full border px-3 py-1 aria-pressed:bg-slate-900 aria-pressed:text-white"
          >
            {f.label}
          </button>
        ))}
        <label>
          Sort by{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.keys(SORTS).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      {visible.length === 0 ? <p>No restaurants match</p> : <p>{\`\${visible.length} \${visible.length === 1 ? "restaurant" : "restaurants"}\`}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {visible.map((r) => (
          <article key={r.id} className="rounded-xl border p-4">
            <h2 className="font-bold">{r.name}</h2>
            <p>{r.cuisines.join(", ")}</p>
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
      },
    },
  ],
  traps: [
    {
      label: "filters replace each other",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchRestaurants } from "./api";
const T = { "Rating 4+": (r) => r.rating >= 4, "Pure veg": (r) => r.veg, "Under 30 min": (r) => r.minutes < 30 };
export default function App() {
  const [l, setL] = useState(null), [e, setE] = useState(false), [f, setF] = useState(null), [q, setQ] = useState(""), [s, setS] = useState("Relevance");
  const go = () => { setE(false); fetchRestaurants().then(setL, () => setE(true)); };
  useEffect(go, []);
  if (e) return <><p>Could not load restaurants</p><button onClick={go}>Try again</button></>;
  if (!l) return <p>Loading restaurants...</p>;
  let v = l.filter((r) => (r.name + r.cuisines).toLowerCase().includes(q.toLowerCase()) && (!f || T[f](r)));
  if (s === "Rating") v = [...v].sort((a, b) => b.rating - a.rating);
  if (s === "Delivery time") v = [...v].sort((a, b) => a.minutes - b.minutes);
  return (<><input aria-label="Search" value={q} onChange={(x) => setQ(x.target.value)} />{Object.keys(T).map((k) => <button key={k} aria-pressed={f === k} onClick={() => setF(f === k ? null : k)}>{k}</button>)}<select aria-label="Sort by" value={s} onChange={(x) => setS(x.target.value)}><option>Relevance</option><option>Rating</option><option>Delivery time</option></select><p>{v.length ? v.length + (v.length === 1 ? " restaurant" : " restaurants") : "No restaurants match"}</p>{v.map((r) => <article key={r.id}><h2>{r.name}</h2></article>)}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> loading and error states without being asked, and sorting a copy. After <code>restaurants.sort()</code> there is no way back to "Relevance".`,
};
