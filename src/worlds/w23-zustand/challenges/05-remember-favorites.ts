import type { Challenge } from "../../types";

const app = `import { products } from "shopverse";
import { useFavoritesStore } from "./store";

function Header() {
  const count = useFavoritesStore((state) => state.ids.length);
  const panelOpen = useFavoritesStore((state) => state.panelOpen);
  const togglePanel = useFavoritesStore((state) => state.togglePanel);
  return (
    <header className="flex items-center justify-between border-b border-slate-200 p-4">
      <span className="font-semibold">Favorites ({count})</span>
      <button onClick={togglePanel} aria-expanded={panelOpen} className="text-sm underline">
        {panelOpen ? "Hide favorites" : "Show favorites"}
      </button>
    </header>
  );
}

function Panel() {
  const ids = useFavoritesStore((state) => state.ids);
  const panelOpen = useFavoritesStore((state) => state.panelOpen);
  if (!panelOpen) return null;
  return (
    <ul aria-label="Favorite products" className="p-4 text-sm">
      {ids.map((id) => (
        <li key={id}>{products.find((p) => p.id === id).name}</li>
      ))}
    </ul>
  );
}

function ProductList() {
  const ids = useFavoritesStore((state) => state.ids);
  const toggle = useFavoritesStore((state) => state.toggle);
  return (
    <ul className="space-y-2 p-4">
      {products
        .filter((p) => [1, 8, 12].includes(p.id))
        .map((p) => (
          <li key={p.id} className="flex items-center justify-between">
            <span>{p.name}</span>
            <button
              aria-label={"Favorite " + p.name}
              aria-pressed={ids.includes(p.id)}
              onClick={() => toggle(p.id)}
              className="rounded-lg border border-slate-300 px-3 py-1 text-sm aria-pressed:bg-pink-600 aria-pressed:text-white"
            >
              {ids.includes(p.id) ? "Saved" : "Save"}
            </button>
          </li>
        ))}
    </ul>
  );
}

export default function App() {
  return (
    <div>
      <Header />
      <Panel />
      <ProductList />
    </div>
  );
}
`;

const body = `  ids: [], // product ids
  panelOpen: false, // UI state: should NOT be saved
  toggle: (id) =>
    set((state) => ({ ids: state.ids.includes(id) ? state.ids.filter((x) => x !== id) : [...state.ids, id] })),
  togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),`;

const store = (wrap: (inner: string) => string) => `import { create } from "zustand";
import { persist } from "zustand/middleware";

${wrap(`(set) => ({
${body}
})`)}
`;

const plain = (inner: string) => `export const useFavoritesStore = create(${inner});`;
const persisted = (name: string, extra = "partialize: (state) => ({ ids: state.ids }),") => (inner: string) =>
  `export const useFavoritesStore = create(
  persist(${inner.replace(/\n/g, "\n  ")}, {
    name: "${name}",
    ${extra}
  }),
);`;

export const challenge: Challenge = {
  id: "w23-05",
  title: "Remember the favorites",
  difficulty: 3,
  prompt: `<p>The favorites store keeps the saved product ids and whether the panel is open. After a reload, everything is lost. Use the <code>persist</code> middleware from <code>"zustand/middleware"</code> to save it in <code>localStorage</code>:</p>
<ul>
<li>wrap the store function in <code>persist(…, options)</code>; the hook stays exported as <code>useFavoritesStore</code>;</li>
<li>the storage key is <code>"shopverse-favorites"</code> (option <code>name</code>);</li>
<li>save <b>only <code>ids</code></b> with the <code>partialize</code> option. <code>panelOpen</code> is interface state: a new visit starts with the panel closed, so it must not appear in the saved state.</li>
</ul>
<p>Zustand writes <code>{ "state": { "ids": [1, 8] }, "version": 0 }</code> under that key after every change and merges it back when the store starts. The store here is created when the module loads, so the tests seed <code>localStorage</code> and then call <code>useFavoritesStore.persist.rehydrate()</code>; they reset the store with <code>useFavoritesStore.setState(useFavoritesStore.getInitialState(), true)</code> and clear the storage.</p>
<p>The page shows <b>Favorites (n)</b>, a <b>Favorite …</b> toggle button for each product, and the <b>Show favorites</b> / <b>Hide favorites</b> panel.</p>`,
  hint: [
    "<code>create(persist((set) =&gt; ({ … }), { name: \"…\" }))</code>: <code>persist</code> wraps the function you used to pass to <code>create</code>.",
    "Without <code>partialize</code>, the whole state (except functions, which JSON drops) is saved. <code>partialize: (state) =&gt; ({ ids: state.ids })</code> chooses what goes to storage.",
    "<code>useFavoritesStore.persist</code> exists only on stores made with <code>persist</code>: <code>rehydrate()</code>, <code>clearStorage()</code>, <code>hasHydrated()</code>.",
  ],
  files: {
    "store.js": store(plain),
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
import { useFavoritesStore } from "./store";
const KEY = "shopverse-favorites";
const saved = () => JSON.parse(localStorage.getItem(KEY));
async function reset(seed) {
  useFavoritesStore.setState(useFavoritesStore.getInitialState(), true);
  localStorage.clear();
  if (seed) {
    localStorage.setItem(KEY, JSON.stringify({ state: seed, version: 0 }));
    await useFavoritesStore.persist.rehydrate();
  }
}
test("toggling favorites works", async () => {
  await reset();
  render(<App />);
  expect(screen.getByText("Favorites (0)")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Favorite Wireless Mouse" }));
  await user.click(screen.getByRole("button", { name: "Favorite AirBuds Wireless" }));
  expect(screen.getByText("Favorites (2)")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Favorite Wireless Mouse" }));
  expect(screen.getByText("Favorites (1)")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Show favorites" }));
  expect(within(screen.getByRole("list", { name: "Favorite products" })).getByText("AirBuds Wireless")).toBeInTheDocument();
});
test("every change is saved under the key, and only the ids", async () => {
  await reset();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Favorite Wireless Mouse" }));
  await user.click(screen.getByRole("button", { name: "Show favorites" }));
  expect(saved().state).toEqual({ ids: [12] });
  await user.click(screen.getByRole("button", { name: "Favorite AirBuds Wireless" }));
  expect(saved().state.ids).toEqual([12, 8]);
  expect(Object.keys(saved().state)).toEqual(["ids"]);
});
test("a saved list is restored", async () => {
  await reset({ ids: [1, 12] });
  render(<App />);
  expect(screen.getByText("Favorites (2)")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Favorite Nova X1 Smartphone" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Favorite AirBuds Wireless" })).toHaveAttribute("aria-pressed", "false");
});
test("the actions are still there after rehydrating", async () => {
  await reset({ ids: [1] });
  expect(typeof useFavoritesStore.getState().toggle).toBe("function");
  act(() => useFavoritesStore.getState().toggle(8));
  expect(useFavoritesStore.getState().ids).toEqual([1, 8]);
});`,
  solutions: [
    {
      label: "persist with name and partialize",
      files: { "store.js": store(persisted("shopverse-favorites")) },
      ts: {
        "store.ts": `import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FavoritesState {
  ids: number[];
  panelOpen: boolean;
  toggle: (id: number) => void;
  togglePanel: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      panelOpen: false,
      toggle: (id) =>
        set((state) => ({ ids: state.ids.includes(id) ? state.ids.filter((x) => x !== id) : [...state.ids, id] })),
      togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),
    }),
    {
      name: "shopverse-favorites",
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
);
`,
      },
      note: "With TypeScript, the middleware goes inside the curried <code>create&lt;State&gt;()(…)</code>. <code>persist</code> saves after every <code>set</code> and merges the saved part over the initial state when the store is created (<code>rehydrate()</code> repeats that on demand).",
    },
    {
      label: "partialize with an object spread",
      files: {
        "store.js": store(
          persisted("shopverse-favorites", `partialize: ({ panelOpen, toggle, togglePanel, ...rest }) => rest,`),
        ),
      },
      note: "<code>partialize</code> may return any object. Listing what to keep is safer than listing what to drop: a field added later would not be saved by accident.",
    },
  ],
  traps: [
    {
      label: "everything is saved",
      files: { "store.js": store(persisted("shopverse-favorites", "")) },
    },
    {
      label: "another storage key",
      files: { "store.js": store(persisted("favorites")) },
    },
    {
      label: "saving by hand",
      files: {
        "store.js": `import { create } from "zustand";

export const useFavoritesStore = create((set) => ({
  ids: JSON.parse(localStorage.getItem("shopverse-favorites") || "[]"),
  panelOpen: false,
  toggle: (id) =>
    set((state) => {
      const ids = state.ids.includes(id) ? state.ids.filter((x) => x !== id) : [...state.ids, id];
      localStorage.setItem("shopverse-favorites", JSON.stringify(ids));
      return { ids };
    }),
  togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),
}));
`,
      },
    },
  ],
  explain:
    "<code>persist</code> is a function that wraps your store function, so it composes with other middleware. It needs a <code>name</code> (the storage key); <code>partialize</code> picks the fields to save; <code>version</code> and <code>migrate</code> handle a changed shape later. By default it uses <code>localStorage</code>; <code>storage: createJSONStorage(() => sessionStorage)</code> changes that.",
};
