import type { Challenge } from "../../types";
import { grader } from "../shared";

const hook = (o: { toggle?: string; save?: string; load?: string } = {}) => `import { useEffect, useState } from "react";

const KEY = "favorites";

export function useFavorites() {
  const [ids, setIds] = useState(() => ${o.load ?? `JSON.parse(localStorage.getItem(KEY) ?? "[]")`});
  useEffect(() => {
    ${o.save ?? "localStorage.setItem(KEY, JSON.stringify(ids));"}
  }, [ids]);
  const toggle = (id) => setIds((list) => ${o.toggle ?? "(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])"});
  return { ids, toggle, isFavorite: (id) => ids.includes(id) };
}
`;

export const challenge: Challenge = {
  id: "w25-06",
  title: "Test a hook",
  difficulty: 3,
  prompt: `<p><code>useFavorites()</code> returns <code>{ ids, toggle, isFavorite }</code> and remembers the ids in <code>localStorage</code> under <code>"favorites"</code>. Test it in <code>useFavorites.test.jsx</code> with <code>renderHook</code>.</p>
<p>Your tests must notice when:</p>
<ul>
<li>toggling a favorite a second time does not remove it;</li>
<li>favorites are not saved;</li>
<li>saved favorites are not loaded.</li>
</ul>
<p>Tests must not influence each other: start each one with an empty <code>localStorage</code>. They are also run with old favorites lying around.</p>`,
  hint: [
    "<code>const { result } = renderHook(() =&gt; useFavorites());</code>, then <code>act(() =&gt; result.current.toggle(7));</code> and read <code>result.current</code> again.",
    "<code>beforeEach(() =&gt; localStorage.clear());</code> gives every test a clean start.",
    "For loading: put something in <code>localStorage</code> first, then render the hook. For saving: toggle, then read <code>localStorage</code>, or render a second hook.",
  ],
  files: {
    "useFavorites.test.jsx": `import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import { useFavorites } from "./useFavorites";

// TODO: a clean localStorage before each test

test("adds a favorite", () => {
  const { result } = renderHook(() => useFavorites());
  act(() => result.current.toggle(7));
  expect(result.current.ids).toEqual([7]);
});

// TODO: removing, saving, loading
`,
    "useFavorites.js": hook(),
    "App.jsx": `import { products } from "shopverse";
import { useFavorites } from "./useFavorites";

export default function App() {
  const { toggle, isFavorite } = useFavorites();
  return (
    <ul className="space-y-1 p-4">
      {products.slice(0, 4).map((p) => (
        <li key={p.id}>
          <button aria-pressed={isFavorite(p.id)} onClick={() => toggle(p.id)}>{isFavorite(p.id) ? "♥" : "♡"} {p.name}</button>
        </li>
      ))}
    </ul>
  );
}
`,
  },
  entry: "App.jsx",
  tests: `${grader("useFavorites.test.jsx")}
test("your tests pass with the correct hook", async () => {
  localStorage.clear();
  passes(await suite());
});
test("they do not depend on what earlier tests left behind", async () => {
  localStorage.setItem("favorites", "[1,2,3]");
  passes(await suite());
});
test("they notice a favorite that cannot be removed", async () => {
  localStorage.clear();
  await catches({ "useFavorites.js": ${JSON.stringify(hook({ toggle: "[...new Set([...list, id])]" }))} }, "a second toggle does not remove the favorite");
});
test("they notice favorites that are not saved", async () => {
  localStorage.clear();
  await catches({ "useFavorites.js": ${JSON.stringify(hook({ save: "" }))} }, "nothing is written to localStorage");
});
test("they notice saved favorites that are not loaded", async () => {
  localStorage.clear();
  await catches({ "useFavorites.js": ${JSON.stringify(hook({ load: "[]" }))} }, "the hook always starts empty");
});`,
  solutions: [
    {
      label: "renderHook and act",
      files: {
        "useFavorites.test.jsx": `import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import { useFavorites } from "./useFavorites";

beforeEach(() => localStorage.clear());

const setup = () => renderHook(() => useFavorites()).result;

test("toggles a favorite on and off", () => {
  const favorites = setup();
  act(() => favorites.current.toggle(7));
  expect(favorites.current.isFavorite(7)).toBe(true);
  act(() => favorites.current.toggle(7));
  expect(favorites.current.isFavorite(7)).toBe(false);
});

test("saves the favorites", () => {
  const favorites = setup();
  act(() => favorites.current.toggle(7));
  expect(JSON.parse(localStorage.getItem("favorites"))).toEqual([7]);
});

test("starts with the saved favorites", () => {
  localStorage.setItem("favorites", "[4, 9]");
  expect(setup().current.ids).toEqual([4, 9]);
});
`,
      },
      note: "Do not destructure <code>result.current</code> once and keep it: after an update it is a new object, and the old one still has the old values.",
    },
  ],
  traps: [
    {
      label: "no clean-up between tests",
      files: {
        "useFavorites.test.jsx": `import { act, renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { useFavorites } from "./useFavorites";
test("toggles", () => {
  const { result } = renderHook(() => useFavorites());
  act(() => result.current.toggle(7));
  expect(result.current.ids).toEqual([7]);
  act(() => result.current.toggle(7));
  expect(result.current.ids).toEqual([]);
});
test("saves", () => {
  const { result } = renderHook(() => useFavorites());
  act(() => result.current.toggle(7));
  expect(JSON.parse(localStorage.getItem("favorites"))).toEqual([7]);
});
test("loads", () => {
  localStorage.setItem("favorites", "[4]");
  expect(renderHook(() => useFavorites()).result.current.ids).toEqual([4]);
});
`,
      },
    },
  ],
};
