import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 7
export const challenge: Challenge = {
  id: "w9-07",
  title: "useWindowSize",
  difficulty: 2,
  prompt: `<p>The store switches to a mobile layout on narrow screens. Implement <code>useWindowSize()</code> in <code>hooks.js</code>:</p>
<ul>
<li>It returns <code>{ width, height }</code> from <code>window.innerWidth</code> and <code>window.innerHeight</code>.</li>
<li>It updates whenever the window fires a <code>resize</code> event.</li>
<li>It removes its listener when the component unmounts.</li>
</ul>
<p>The app shows <b>Width: 1200px</b> and either <b>Mobile layout</b> (under 768px) or <b>Desktop layout</b>.</p>`,
  hint: [
    'Store the size in state, and in an effect add <code>window.addEventListener("resize", onResize)</code>.',
    'Return <code>() =&gt; window.removeEventListener("resize", onResize)</code> from the effect, with the <b>same</b> function.',
  ],
  files: {
    "App.jsx": `import { useWindowSize } from "./hooks";

export default function App() {
  const { width } = useWindowSize();
  return (
    <div className="space-y-1 p-6">
      <p className="font-mono text-slate-700">Width: {width}px</p>
      <p className="font-medium">{width < 768 ? "Mobile layout" : "Desktop layout"}</p>
    </div>
  );
}
`,
    "hooks.js": `import { useState, useEffect } from "react";

// Return { width, height } and keep it up to date when the window resizes.
export function useWindowSize() {
  return { width: window.innerWidth, height: window.innerHeight };
}
`,
  },
  tests: `
function setWidth(w) {
  try { window.innerWidth = w; } catch (e) {}
  if (window.innerWidth !== w) Object.defineProperty(window, "innerWidth", { value: w, configurable: true, writable: true });
}
function resizeTo(w) {
  act(() => {
    setWidth(w);
    window.dispatchEvent(new Event("resize"));
  });
}

test("reads the current width", () => {
  setWidth(1200);
  render(<App />);
  expect(screen.getByText("Width: 1200px")).toBeInTheDocument();
  expect(screen.getByText("Desktop layout")).toBeInTheDocument();
  setWidth(1024);
});
test("updates when the window is resized", () => {
  setWidth(1200);
  render(<App />);
  resizeTo(500);
  expect(screen.getByText("Width: 500px")).toBeInTheDocument();
  expect(screen.getByText("Mobile layout")).toBeInTheDocument();
  resizeTo(900);
  expect(screen.getByText("Desktop layout")).toBeInTheDocument();
  setWidth(1024);
});
test("removes its resize listener on unmount", () => {
  const add = window.addEventListener, remove = window.removeEventListener;
  let added = 0, removed = 0;
  window.addEventListener = function (type, ...rest) { if (type === "resize") added++; return add.call(this, type, ...rest); };
  window.removeEventListener = function (type, ...rest) { if (type === "resize") removed++; return remove.call(this, type, ...rest); };
  try {
    const r = render(<App />);
    r.unmount();
  } finally {
    window.addEventListener = add;
    window.removeEventListener = remove;
  }
  expect(added).toBeGreaterThan(0);
  expect(removed).toBe(added);
});`,
  solutions: [
    {
      label: "useState + useEffect",
      files: {
        "hooks.js": `import { useState, useEffect } from "react";

export function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    function onResize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return size;
}
`,
      },
      ts: {
        "hooks.ts": `import { useState, useEffect } from "react";

type Size = { width: number; height: number };

export function useWindowSize(): Size {
  const [size, setSize] = useState<Size>({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    function onResize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return size;
}
`,
      },
      note: "<code>removeEventListener</code> only works when given the exact same function object that was added, which is why <code>onResize</code> is a named function inside the effect.",
    },
    {
      label: "useSyncExternalStore",
      files: {
        "hooks.js": `import { useSyncExternalStore } from "react";

function subscribe(callback) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

export function useWindowSize() {
  const width = useSyncExternalStore(subscribe, () => window.innerWidth);
  const height = useSyncExternalStore(subscribe, () => window.innerHeight);
  return { width, height };
}
`,
      },
      note: "<code>useSyncExternalStore</code> is React's built-in hook for outside data sources. <code>getSnapshot</code> must return the same value while nothing changed, so read the two numbers separately rather than building a new object each time.",
    },
  ],
  traps: [
    {
      files: {
        "hooks.js": `import { useState, useEffect } from "react";

export function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => {
    window.addEventListener("resize", () => setSize({ width: window.innerWidth, height: window.innerHeight }));
  }, []);
  return size;
}
`,
      },
    },
  ],
};
