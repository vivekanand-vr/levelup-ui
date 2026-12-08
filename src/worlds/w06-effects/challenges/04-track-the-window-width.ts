import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-04",
  title: "Track the window width",
  difficulty: 2,
  prompt: `<p>Show <b>Window width: 1024px</b> using <code>window.innerWidth</code>, and keep it up to date by listening to the window's <code>resize</code> event. Remove the listener when the component is removed.</p>`,
  hint: [
    "Start the state with <code>window.innerWidth</code>.",
    'In an effect with <code>[]</code>: add a named handler, and return <code>() =&gt; window.removeEventListener("resize", onResize)</code> with that <b>same</b> function.',
  ],
  files: {
    "App.jsx": `export default function App() {
  return <p className="p-6">Window width: {window.innerWidth}px</p>;
}
`,
  },
  tests: `
function setWidth(n) {
  try { Object.defineProperty(window, "innerWidth", { value: n, configurable: true, writable: true }); }
  catch (e) { window.innerWidth = n; }
}
test("shows the current width", () => {
  setWidth(1024);
  render(<App />);
  expect(screen.getByText("Window width: 1024px")).toBeInTheDocument();
});
test("updates when the window is resized", async () => {
  setWidth(1024);
  render(<App />);
  setWidth(500);
  fireEvent(window, new Event("resize"));
  expect(await screen.findByText("Window width: 500px")).toBeInTheDocument();
  setWidth(1024);
});
test("removes the resize listener when unmounted", () => {
  const added = [], removed = [];
  const add = window.addEventListener, remove = window.removeEventListener;
  window.addEventListener = function (type, h, o) { if (type === "resize") added.push(h); return add.call(this, type, h, o); };
  window.removeEventListener = function (type, h, o) { if (type === "resize") removed.push(h); return remove.call(this, type, h, o); };
  try {
    const { unmount } = render(<App />);
    expect(added.length).toBeGreaterThan(0);
    unmount();
    expect(added.every((h) => removed.includes(h))).toBe(true);
  } finally {
    window.addEventListener = add;
    window.removeEventListener = remove;
  }
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export default function App() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    function onResize() {
      setWidth(window.innerWidth);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return <p className="p-6">Window width: {width}px</p>;
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";

export default function App() {
  const [width, setWidth] = useState<number>(window.innerWidth);

  useEffect(() => {
    function onResize(): void {
      setWidth(window.innerWidth);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return <p className="p-6">Window width: {width}px</p>;
}
`,
      },
      note: "<code>removeEventListener</code> only works with the exact same function that was added, which is why the handler is a named function inside the effect rather than an inline arrow.",
    },
    {
      label: "lazy initial state",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export default function App() {
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return <p className="p-6">Window width: {width}px</p>;
}
`,
      },
      note: "Passing a function to <code>useState</code> runs it only on the first render. It matters when the initial value is expensive to compute; here it's a habit worth knowing.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export default function App() {
  const [width, setWidth] = useState(window.innerWidth);
  useEffect(() => {
    window.addEventListener("resize", () => setWidth(window.innerWidth));
  }, []);
  return <p>Window width: {width}px</p>;
}
`,
      },
    },
  ],
};
