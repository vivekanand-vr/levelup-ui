import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 9
export const challenge: Challenge = {
  id: "w9-09",
  title: "Click outside and Escape",
  difficulty: 3,
  prompt: `<p>The <b>Account</b> menu should close the way users expect. In <code>hooks.js</code>, implement two hooks:</p>
<ul>
<li><code>useOnClickOutside(ref, handler)</code>: calls <code>handler</code> when a <code>mousedown</code> happens on the <code>document</code> <b>outside</b> <code>ref.current</code>.</li>
<li><code>useKeyPress(key, handler)</code>: calls <code>handler</code> when a <code>keydown</code> for that <code>key</code> (for example <code>"Escape"</code>) happens on the <code>document</code>.</li>
</ul>
<p>Both must remove their listeners when the component unmounts. <code>App.jsx</code> already uses them: clicking <b>Account</b> opens a <code>role="menu"</code> list with <b>Orders</b>, <b>Wishlist</b> and <b>Sign out</b>.</p>`,
  hint: [
    'In an effect: <code>document.addEventListener("mousedown", listener)</code>, and remove it in the cleanup.',
    "Inside the listener: <code>if (ref.current &amp;&amp; !ref.current.contains(event.target)) handler(event);</code>",
  ],
  files: {
    "App.jsx": `import { useRef, useState } from "react";
import { useOnClickOutside, useKeyPress } from "./hooks";

export default function App() {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  useOnClickOutside(boxRef, () => setOpen(false));
  useKeyPress("Escape", () => setOpen(false));

  return (
    <div className="p-6">
      <div ref={boxRef} className="relative inline-block">
        <button onClick={() => setOpen((o) => !o)} className="rounded-lg border border-slate-300 px-4 py-2">
          Account
        </button>
        {open && (
          <ul role="menu" className="absolute mt-2 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            <li className="px-4 py-2 hover:bg-slate-50">Orders</li>
            <li className="px-4 py-2 hover:bg-slate-50">Wishlist</li>
            <li className="px-4 py-2 hover:bg-slate-50">Sign out</li>
          </ul>
        )}
      </div>
      <p className="mt-24 text-sm text-slate-500">Click anywhere here to close the menu.</p>
    </div>
  );
}
`,
    "hooks.js": `import { useEffect } from "react";

// Call handler when there's a mousedown on the document outside ref.current.
export function useOnClickOutside(ref, handler) {}

// Call handler when the given key is pressed (keydown on the document).
export function useKeyPress(key, handler) {}
`,
  },
  tests: `
async function openMenu() {
  await user.click(screen.getByRole("button", { name: "Account" }));
  return screen.getByRole("menu");
}
test("Account opens the menu", async () => {
  render(<App />);
  expect(await openMenu()).toBeInTheDocument();
});
test("a click outside closes it", async () => {
  render(<App />);
  await openMenu();
  await user.click(document.body);
  expect(screen.queryByRole("menu")).toBeNull();
});
test("a click inside keeps it open", async () => {
  render(<App />);
  await openMenu();
  await user.click(screen.getByText("Orders"));
  expect(screen.getByRole("menu")).toBeInTheDocument();
});
test("Escape closes it", async () => {
  render(<App />);
  await openMenu();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("menu")).toBeNull();
});
test("other keys do nothing", async () => {
  render(<App />);
  await openMenu();
  await user.keyboard("a");
  expect(screen.getByRole("menu")).toBeInTheDocument();
});
test("listeners are removed on unmount", () => {
  const types = ["mousedown", "pointerdown", "keydown", "keyup", "click", "touchstart"];
  const add = document.addEventListener, remove = document.removeEventListener;
  let added = 0, removed = 0;
  document.addEventListener = function (type, ...rest) { if (types.includes(type)) added++; return add.call(this, type, ...rest); };
  document.removeEventListener = function (type, ...rest) { if (types.includes(type)) removed++; return remove.call(this, type, ...rest); };
  try {
    const r = render(<App />);
    r.unmount();
  } finally {
    document.addEventListener = add;
    document.removeEventListener = remove;
  }
  expect(added).toBeGreaterThanOrEqual(2);
  expect(removed).toBe(added);
});`,
  solutions: [
    {
      label: "effects with the handler as a dependency",
      files: {
        "hooks.js": `import { useEffect } from "react";

export function useOnClickOutside(ref, handler) {
  useEffect(() => {
    function listener(event) {
      if (ref.current && !ref.current.contains(event.target)) handler(event);
    }
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, handler]);
}

export function useKeyPress(key, handler) {
  useEffect(() => {
    function listener(event) {
      if (event.key === key) handler(event);
    }
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [key, handler]);
}
`,
      },
      ts: {
        "hooks.ts": `import { useEffect, type RefObject } from "react";

export function useOnClickOutside(ref: RefObject<HTMLElement | null>, handler: (e: MouseEvent) => void) {
  useEffect(() => {
    function listener(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) handler(event);
    }
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, handler]);
}

export function useKeyPress(key: string, handler: (e: KeyboardEvent) => void) {
  useEffect(() => {
    function listener(event: KeyboardEvent) {
      if (event.key === key) handler(event);
    }
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [key, handler]);
}
`,
      },
      note: "Because the app passes a new inline <code>handler</code> on every render, these effects re-subscribe after each render. That's correct, just a little wasteful. Callers can wrap the handler in <code>useCallback</code> to avoid it.",
    },
    {
      label: "useEffectEvent (React 19.2+)",
      files: {
        "hooks.js": `import { useEffect, useEffectEvent } from "react";

export function useOnClickOutside(ref, handler) {
  const onOutside = useEffectEvent((event) => handler(event)); // always sees the latest handler
  useEffect(() => {
    function listener(event) {
      if (ref.current && !ref.current.contains(event.target)) onOutside(event);
    }
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref]);
}

export function useKeyPress(key, handler) {
  const onKey = useEffectEvent((event) => handler(event));
  useEffect(() => {
    function listener(event) {
      if (event.key === key) onKey(event);
    }
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [key]);
}
`,
      },
      note: "<code>useEffectEvent</code> wraps a callback that reads the latest props without being a dependency, so the listener is added once and kept. Before React 19.2, people stored the handler in a ref for the same effect.",
    },
  ],
  traps: [
    {
      files: {
        "hooks.js": `import { useEffect } from "react";

export function useOnClickOutside(ref, handler) {
  useEffect(() => {
    document.addEventListener("mousedown", (event) => {
      if (ref.current && !ref.current.contains(event.target)) handler(event);
    });
  }, []);
}

export function useKeyPress(key, handler) {
  useEffect(() => {
    document.addEventListener("keydown", (event) => {
      if (event.key === key) handler(event);
    });
  }, []);
}
`,
      },
    },
  ],
};
