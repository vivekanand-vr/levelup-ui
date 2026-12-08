import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 5
export const challenge: Challenge = {
  id: "w10-05",
  title: "useCallback for memoized children",
  difficulty: 3,
  prompt: `<p><code>FavoriteButton</code> is already wrapped in <code>memo</code>, yet clicking <b>Refresh</b> re-renders all four buttons. Fix <code>App</code> so that:</p>
<ul>
<li>Clicking <b>Refresh</b> (which updates <b>Refreshed N times</b>) re-renders <b>no</b> <code>FavoriteButton</code>.</li>
<li>Saving a product re-renders <b>only that product's</b> button. Its label changes from <b>Save &lt;name&gt;</b> to <b>Saved &lt;name&gt;</b>.</li>
<li>Saving two products one after the other keeps <b>both</b> saved.</li>
</ul>
<p>Don't change <code>FavoriteButton</code> or its log line.</p>`,
  hint: [
    "<code>toggleFavorite</code> is a new function on every render, which defeats <code>memo</code>.",
    "Wrap it in <code>useCallback(…, [])</code>, and use a functional update <code>setFavorites((f) =&gt; …)</code> so it doesn't need <code>favorites</code> as a dependency.",
  ],
  files: {
    "App.jsx": `import { useState, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return (
    <button
      aria-pressed={isFavorite}
      onClick={() => onToggle(id)}
      className={"w-full rounded-lg border px-3 py-2 text-left " + (isFavorite ? "border-blue-500 bg-blue-50" : "border-slate-200")}
    >
      {isFavorite ? "Saved" : "Save"} {name}
    </button>
  );
});

export default function App() {
  const [favorites, setFavorites] = useState([]);
  const [refreshes, setRefreshes] = useState(0);

  function toggleFavorite(id) {
    setFavorites(favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id]);
  }

  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setRefreshes(refreshes + 1)} className="rounded-md bg-slate-100 px-3 py-1">Refresh</button>
        <p className="text-sm text-slate-500">Refreshed {refreshes} times</p>
      </div>
      {items.map((p) => (
        <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />
      ))}
    </div>
  );
}
`,
  },
  tests: `
const favRenders = () => logs.filter((l) => l.text.startsWith("render FavoriteButton"));
test("Refresh does not re-render the buttons", async () => {
  render(<App />);
  expect(favRenders()).toHaveLength(4);
  await user.click(screen.getByRole("button", { name: "Refresh" }));
  await user.click(screen.getByRole("button", { name: "Refresh" }));
  expect(screen.getByText("Refreshed 2 times")).toBeInTheDocument();
  expect(favRenders()).toHaveLength(4);
});
test("saving re-renders only that product's button", async () => {
  render(<App />);
  const before = logs.length;
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Pro" }));
  const after = logs.slice(before).filter((l) => l.text.startsWith("render FavoriteButton")).map((l) => l.text);
  expect(after).toEqual(["render FavoriteButton 2"]);
  expect(screen.getByRole("button", { name: "Saved Nova X1 Pro" })).toHaveAttribute("aria-pressed", "true");
});
test("two saves in a row both stick", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Smartphone" }));
  await user.click(screen.getByRole("button", { name: "Save Pixelite 8" }));
  expect(screen.getByRole("button", { name: "Saved Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Saved Pixelite 8" })).toBeInTheDocument();
});
test("clicking a saved product un-saves it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Smartphone" }));
  await user.click(screen.getByRole("button", { name: "Saved Nova X1 Smartphone" }));
  expect(screen.getByRole("button", { name: "Save Nova X1 Smartphone" })).toHaveAttribute("aria-pressed", "false");
});`,
  solutions: [
    {
      label: "useCallback + functional update",
      files: {
        "App.jsx": `import { useState, useCallback, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return (
    <button
      aria-pressed={isFavorite}
      onClick={() => onToggle(id)}
      className={"w-full rounded-lg border px-3 py-2 text-left " + (isFavorite ? "border-blue-500 bg-blue-50" : "border-slate-200")}
    >
      {isFavorite ? "Saved" : "Save"} {name}
    </button>
  );
});

export default function App() {
  const [favorites, setFavorites] = useState([]);
  const [refreshes, setRefreshes] = useState(0);

  const toggleFavorite = useCallback((id) => {
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }, []);

  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setRefreshes(refreshes + 1)} className="rounded-md bg-slate-100 px-3 py-1">Refresh</button>
        <p className="text-sm text-slate-500">Refreshed {refreshes} times</p>
      </div>
      {items.map((p) => (
        <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />
      ))}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState, useCallback, memo } from "react";
import { products } from "shopverse";

type Item = { id: number; name: string };
const items: Item[] = products.slice(0, 4);

type FavoriteButtonProps = { id: number; name: string; isFavorite: boolean; onToggle: (id: number) => void };

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }: FavoriteButtonProps) {
  console.log("render FavoriteButton " + id);
  return (
    <button
      aria-pressed={isFavorite}
      onClick={() => onToggle(id)}
      className={"w-full rounded-lg border px-3 py-2 text-left " + (isFavorite ? "border-blue-500 bg-blue-50" : "border-slate-200")}
    >
      {isFavorite ? "Saved" : "Save"} {name}
    </button>
  );
});

export default function App() {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [refreshes, setRefreshes] = useState(0);

  const toggleFavorite = useCallback((id: number) => {
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }, []);

  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setRefreshes(refreshes + 1)} className="rounded-md bg-slate-100 px-3 py-1">Refresh</button>
        <p className="text-sm text-slate-500">Refreshed {refreshes} times</p>
      </div>
      {items.map((p) => (
        <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />
      ))}
    </div>
  );
}
`,
      },
      note: "The empty dependency array keeps one function forever. That's only safe because the functional update reads the latest <code>favorites</code> from React instead of from the closure.",
    },
    {
      label: "useReducer's stable dispatch",
      files: {
        "App.jsx": `import { useState, useReducer, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return (
    <button
      aria-pressed={isFavorite}
      onClick={() => onToggle(id)}
      className={"w-full rounded-lg border px-3 py-2 text-left " + (isFavorite ? "border-blue-500 bg-blue-50" : "border-slate-200")}
    >
      {isFavorite ? "Saved" : "Save"} {name}
    </button>
  );
});

function favoritesReducer(favorites, id) {
  return favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
}

export default function App() {
  const [favorites, toggleFavorite] = useReducer(favoritesReducer, []);
  const [refreshes, setRefreshes] = useState(0);

  return (
    <div className="max-w-md space-y-3 p-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setRefreshes(refreshes + 1)} className="rounded-md bg-slate-100 px-3 py-1">Refresh</button>
        <p className="text-sm text-slate-500">Refreshed {refreshes} times</p>
      </div>
      {items.map((p) => (
        <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />
      ))}
    </div>
  );
}
`,
      },
      note: 'React guarantees <code>dispatch</code> never changes, so it can be passed straight to memoized children. Here the "action" is simply the product id.',
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState, useCallback, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return <button aria-pressed={isFavorite} onClick={() => onToggle(id)}>{isFavorite ? "Saved" : "Save"} {name}</button>;
});

export default function App() {
  const [favorites, setFavorites] = useState([]);
  const [refreshes, setRefreshes] = useState(0);
  const toggleFavorite = useCallback((id) => {
    setFavorites(favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id]);
  }, [favorites]);
  return (
    <div>
      <button onClick={() => setRefreshes(refreshes + 1)}>Refresh</button>
      <p>Refreshed {refreshes} times</p>
      {items.map((p) => <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />)}
    </div>
  );
}
`,
      },
    },
    {
      files: {
        "App.jsx": `import { useState, useCallback, memo } from "react";
import { products } from "shopverse";

const items = products.slice(0, 4);

export const FavoriteButton = memo(function FavoriteButton({ id, name, isFavorite, onToggle }) {
  console.log("render FavoriteButton " + id);
  return <button aria-pressed={isFavorite} onClick={() => onToggle(id)}>{isFavorite ? "Saved" : "Save"} {name}</button>;
});

export default function App() {
  const [favorites, setFavorites] = useState([]);
  const [refreshes, setRefreshes] = useState(0);
  const toggleFavorite = useCallback((id) => {
    setFavorites(favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id]);
  }, []);
  return (
    <div>
      <button onClick={() => setRefreshes(refreshes + 1)}>Refresh</button>
      <p>Refreshed {refreshes} times</p>
      {items.map((p) => <FavoriteButton key={p.id} id={p.id} name={p.name} isFavorite={favorites.includes(p.id)} onToggle={toggleFavorite} />)}
    </div>
  );
}
`,
      },
    },
  ],
};
