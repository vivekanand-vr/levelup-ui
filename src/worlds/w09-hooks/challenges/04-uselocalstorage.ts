import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 4
export const challenge: Challenge = {
  id: "w9-04",
  title: "useLocalStorage",
  difficulty: 3,
  prompt: `<p>Shoppers want the <b>Compact view</b> setting to survive a page reload. Implement <code>useLocalStorage(key, initialValue)</code> in <code>hooks.js</code>:</p>
<ul>
<li>It returns <code>[value, setValue]</code>, like <code>useState</code>.</li>
<li>On the first render it reads <code>localStorage.getItem(key)</code>. If something is saved it uses <code>JSON.parse</code> of it, otherwise <code>initialValue</code>.</li>
<li>Read <code>localStorage</code> <b>only once</b>, on the first render, not on every re-render.</li>
<li>Whenever the value changes, save it with <code>localStorage.setItem(key, JSON.stringify(value))</code>.</li>
<li><code>setValue</code> accepts a value <b>or</b> an updater function, exactly like a <code>useState</code> setter.</li>
</ul>
<p>The app stores its setting under the key <code>sv-compact</code>.</p>`,
  hint: [
    "Pass a function to <code>useState</code>: <code>useState(() =&gt; { … read storage … })</code> runs only once.",
    "Save in an effect: <code>useEffect(() =&gt; localStorage.setItem(key, JSON.stringify(value)), [key, value])</code>. Returning the <code>useState</code> setter gives you updater functions for free.",
  ],
  files: {
    "App.jsx": `import { useLocalStorage } from "./hooks";

export default function App() {
  const [compact, setCompact] = useLocalStorage("sv-compact", false);
  return (
    <div className="space-y-3 p-6">
      <label className="flex items-center gap-2 font-medium">
        <input type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)} />
        Compact view
      </label>
      <p className="text-slate-500">{compact ? "Compact" : "Comfortable"} layout</p>
    </div>
  );
}
`,
    "hooks.js": `import { useState } from "react";

// Like useState, but the value is saved to localStorage under "key".
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(initialValue);
  return [value, setValue];
}
`,
  },
  tests: `
import { useLocalStorage } from "./hooks";

const KEYS = ["sv-compact", "sv-test-cart", "sv-test-lazy"];
const fresh = () => KEYS.forEach((k) => localStorage.removeItem(k));

function Cart() {
  const [cart, setCart] = useLocalStorage("sv-test-cart", { items: [] });
  return <button onClick={() => setCart((c) => ({ items: [...c.items, c.items.length + 1] }))}>{cart.items.length} items</button>;
}
function Lazy() {
  const [n, setN] = useLocalStorage("sv-test-lazy", 0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

test("uses the initial value when nothing is saved", () => {
  fresh();
  render(<App />);
  expect(screen.getByLabelText("Compact view")).not.toBeChecked();
  expect(screen.getByText("Comfortable layout")).toBeInTheDocument();
});
test("saves changes to localStorage as JSON", async () => {
  fresh();
  render(<App />);
  await user.click(screen.getByLabelText("Compact view"));
  expect(localStorage.getItem("sv-compact")).toBe("true");
});
test("reads a saved value on the first render", () => {
  fresh();
  localStorage.setItem("sv-compact", "true");
  render(<App />);
  expect(screen.getByLabelText("Compact view")).toBeChecked();
});
test("survives unmounting and mounting again (a reload)", async () => {
  fresh();
  const first = render(<App />);
  await user.click(screen.getByLabelText("Compact view"));
  first.unmount();
  render(<App />);
  expect(screen.getByLabelText("Compact view")).toBeChecked();
});
test("works with objects and updater functions", async () => {
  fresh();
  render(<Cart />);
  await user.click(screen.getByRole("button"));
  await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button")).toHaveTextContent("2 items");
  expect(JSON.parse(localStorage.getItem("sv-test-cart"))).toEqual({ items: [1, 2] });
});
test("reads localStorage only once", async () => {
  fresh();
  const proto = Object.getPrototypeOf(localStorage);
  const orig = proto.getItem;
  let reads = 0;
  proto.getItem = function (k) { if (k === "sv-test-lazy") reads++; return orig.call(this, k); };
  try {
    render(<Lazy />);
    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveTextContent("3");
  } finally {
    proto.getItem = orig;
  }
  expect(reads).toBe(1);
});`,
  solutions: [
    {
      label: "lazy useState + effect",
      files: {
        "hooks.js": `import { useState, useEffect } from "react";

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
`,
      },
      ts: {
        "hooks.ts": `import { useState, useEffect } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? (JSON.parse(saved) as T) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
`,
      },
      note: 'Returning React\'s own setter means updater functions just work. In TypeScript the generic <code>T</code> flows from <code>initialValue</code> to the returned value, so <code>useLocalStorage("sv-compact", false)</code> is typed as <code>boolean</code>.',
    },
    {
      label: "save inside the setter",
      files: {
        "hooks.js": `import { useState, useCallback } from "react";

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initialValue;
  });

  const setAndSave = useCallback((next) => {
    setValue((prev) => {
      const resolved = typeof next === "function" ? next(prev) : next;
      localStorage.setItem(key, JSON.stringify(resolved));
      return resolved;
    });
  }, [key]);

  return [value, setAndSave];
}
`,
      },
      note: "No effect needed: the value is written at the moment it's set. This doesn't write the initial value until the first change, which is often what you want. Updater functions must stay pure, and writing to storage is a small, acceptable side effect here.",
    },
  ],
  traps: [
    {
      files: {
        "hooks.js": `import { useState, useEffect } from "react";

export function useLocalStorage(key, initialValue) {
  const saved = localStorage.getItem(key); // runs on every render
  const [value, setValue] = useState(saved !== null ? JSON.parse(saved) : initialValue);
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}
`,
      },
    },
  ],
};
