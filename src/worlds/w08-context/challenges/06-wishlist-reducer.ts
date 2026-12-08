import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-06",
  title: "Wishlist reducer",
  difficulty: 2,
  prompt: `<p>The wishlist UI is finished and dispatches four actions. Implement <code>wishlistReducer(items, action)</code>, where <code>items</code> is an array of <code>{ id, name, bought }</code>:</p>
<ul>
<li><code>{ type: "added", product }</code>: append <code>{ id, name, bought: false }</code> from the product, unless an item with that <code>id</code> is already there (then return the items unchanged).</li>
<li><code>{ type: "removed", id }</code>: remove that item.</li>
<li><code>{ type: "toggled", id }</code>: flip that item's <code>bought</code>.</li>
<li><code>{ type: "cleared" }</code>: empty the list.</li>
<li>Anything else: throw <code>new Error("Unknown action: " + action.type)</code>.</li>
</ul>
<p>Never mutate the array or the items: the tests freeze them.</p>`,
  hint: [
    "Add: <code>[...items, { id: action.product.id, name: action.product.name, bought: false }]</code>",
    "Remove: <code>filter</code>. Toggle: <code>map</code> and copy the matching item: <code>{ ...item, bought: !item.bought }</code>.",
  ],
  files: {
    "App.jsx": `import { useReducer } from "react";
import { products } from "shopverse";

export function wishlistReducer(items, action) {
  // TODO: handle "added", "removed", "toggled" and "cleared"
  return items;
}

export default function App() {
  const [items, dispatch] = useReducer(wishlistReducer, []);

  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2">
      <ul className="space-y-2">
        {products.slice(0, 4).map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            {p.name}
            <button
              aria-label={"Save " + p.name}
              onClick={() => dispatch({ type: "added", product: p })}
              className="rounded-lg border border-slate-300 px-3 py-1 text-sm"
            >
              Save
            </button>
          </li>
        ))}
      </ul>

      <section className="space-y-2">
        <h2 className="font-semibold">Wishlist ({items.length})</h2>
        {items.length === 0 && <p className="text-sm text-slate-500">Nothing saved yet</p>}
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.bought}
                  onChange={() => dispatch({ type: "toggled", id: item.id })}
                />
                <span className={item.bought ? "line-through text-slate-400" : ""}>{item.name}</span>
              </label>
              <button
                aria-label={"Remove " + item.name}
                onClick={() => dispatch({ type: "removed", id: item.id })}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {items.length > 0 && (
          <button onClick={() => dispatch({ type: "cleared" })} className="text-sm text-slate-500 underline">
            Clear wishlist
          </button>
        )}
      </section>
    </div>
  );
}
`,
  },
  tests: `
const deepFreeze = (list) => Object.freeze(list.map((i) => Object.freeze({ ...i })));
const r = (...a) => mod.wishlistReducer(...a);
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const laptop = { id: 4, name: "AeroBook 14", price: 1199 };
test("added appends a new item without mutating", () => {
  const before = deepFreeze([]);
  const after = r(before, { type: "added", product: phone });
  expect(after).toEqual([{ id: 1, name: "Nova X1 Smartphone", bought: false }]);
  expect(after === before).toBe(false);
});
test("adding the same product twice keeps one copy", () => {
  const before = deepFreeze([{ id: 1, name: "Nova X1 Smartphone", bought: false }]);
  expect(r(before, { type: "added", product: phone })).toHaveLength(1);
});
test("toggled flips only that item", () => {
  const before = deepFreeze([{ id: 1, name: "A", bought: false }, { id: 4, name: "B", bought: false }]);
  const after = r(before, { type: "toggled", id: 4 });
  expect(after).toEqual([{ id: 1, name: "A", bought: false }, { id: 4, name: "B", bought: true }]);
  expect(before[1].bought).toBe(false);
});
test("removed and cleared", () => {
  const before = deepFreeze([{ id: 1, name: "A", bought: false }, { id: 4, name: "B", bought: true }]);
  expect(r(before, { type: "removed", id: 1 })).toEqual([{ id: 4, name: "B", bought: true }]);
  expect(r(before, { type: "cleared" })).toEqual([]);
});
test("unknown actions throw", () => {
  let error = null;
  try { r([], { type: "shuffled" }); } catch (e) { error = e; }
  expect(error && error.message).toBe("Unknown action: shuffled");
});
test("the wishlist screen works end to end", async () => {
  render(<App />);
  expect(screen.getByText("Nothing saved yet")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Smartphone" }));
  await user.click(screen.getByRole("button", { name: "Save AeroBook 14" }));
  await user.click(screen.getByRole("button", { name: "Save Nova X1 Smartphone" }));
  expect(screen.getByRole("heading", { name: "Wishlist (2)" })).toBeInTheDocument();
  await user.click(screen.getByRole("checkbox", { name: "AeroBook 14" }));
  expect(screen.getByRole("checkbox", { name: "AeroBook 14" })).toBeChecked();
  await user.click(screen.getByRole("button", { name: "Remove Nova X1 Smartphone" }));
  expect(screen.getByRole("heading", { name: "Wishlist (1)" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Clear wishlist" }));
  expect(screen.getByText("Nothing saved yet")).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useReducer } from "react";
import { products } from "shopverse";

export function wishlistReducer(items, action) {
  switch (action.type) {
    case "added": {
      const { id, name } = action.product;
      if (items.some((i) => i.id === id)) return items;
      return [...items, { id, name, bought: false }];
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "toggled":
      return items.map((i) => (i.id === action.id ? { ...i, bought: !i.bought } : i));
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

export default function App() {
  const [items, dispatch] = useReducer(wishlistReducer, []);

  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2">
      <ul className="space-y-2">
        {products.slice(0, 4).map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            {p.name}
            <button
              aria-label={"Save " + p.name}
              onClick={() => dispatch({ type: "added", product: p })}
              className="rounded-lg border border-slate-300 px-3 py-1 text-sm"
            >
              Save
            </button>
          </li>
        ))}
      </ul>

      <section className="space-y-2">
        <h2 className="font-semibold">Wishlist ({items.length})</h2>
        {items.length === 0 && <p className="text-sm text-slate-500">Nothing saved yet</p>}
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.bought}
                  onChange={() => dispatch({ type: "toggled", id: item.id })}
                />
                <span className={item.bought ? "line-through text-slate-400" : ""}>{item.name}</span>
              </label>
              <button
                aria-label={"Remove " + item.name}
                onClick={() => dispatch({ type: "removed", id: item.id })}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {items.length > 0 && (
          <button onClick={() => dispatch({ type: "cleared" })} className="text-sm text-slate-500 underline">
            Clear wishlist
          </button>
        )}
      </section>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useReducer } from "react";
import { products } from "shopverse";

type WishItem = { id: number; name: string; bought: boolean };
type WishAction =
  | { type: "added"; product: { id: number; name: string } }
  | { type: "removed"; id: number }
  | { type: "toggled"; id: number }
  | { type: "cleared" };

export function wishlistReducer(items: WishItem[], action: WishAction): WishItem[] {
  switch (action.type) {
    case "added": {
      const { id, name } = action.product;
      if (items.some((i) => i.id === id)) return items;
      return [...items, { id, name, bought: false }];
    }
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "toggled":
      return items.map((i) => (i.id === action.id ? { ...i, bought: !i.bought } : i));
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + (action as { type: string }).type);
  }
}

export default function App() {
  const [items, dispatch] = useReducer(wishlistReducer, []);

  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2">
      <ul className="space-y-2">
        {products.slice(0, 4).map((p: { id: number; name: string }) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            {p.name}
            <button
              aria-label={"Save " + p.name}
              onClick={() => dispatch({ type: "added", product: p })}
              className="rounded-lg border border-slate-300 px-3 py-1 text-sm"
            >
              Save
            </button>
          </li>
        ))}
      </ul>

      <section className="space-y-2">
        <h2 className="font-semibold">Wishlist ({items.length})</h2>
        {items.length === 0 && <p className="text-sm text-slate-500">Nothing saved yet</p>}
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.bought}
                  onChange={() => dispatch({ type: "toggled", id: item.id })}
                />
                <span className={item.bought ? "line-through text-slate-400" : ""}>{item.name}</span>
              </label>
              <button
                aria-label={"Remove " + item.name}
                onClick={() => dispatch({ type: "removed", id: item.id })}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {items.length > 0 && (
          <button onClick={() => dispatch({ type: "cleared" })} className="text-sm text-slate-500 underline">
            Clear wishlist
          </button>
        )}
      </section>
    </div>
  );
}
`,
      },
      note: "Each case uses an array method that returns a new array: spread to add, <code>filter</code> to remove, <code>map</code> to update one item. Unchanged items are reused as they are; only the toggled item is copied.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useReducer } from "react";

export function wishlistReducer(items, action) {
  switch (action.type) {
    case "added":
      if (!items.some((i) => i.id === action.product.id)) items.push({ id: action.product.id, name: action.product.name, bought: false });
      return [...items];
    case "removed":
      return items.filter((i) => i.id !== action.id);
    case "toggled":
      return items.map((i) => { if (i.id === action.id) i.bought = !i.bought; return i; });
    case "cleared":
      return [];
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

export default function App() {
  const [items] = useReducer(wishlistReducer, []);
  return <p>Wishlist ({items.length})</p>;
}
`,
      },
    },
  ],
};
