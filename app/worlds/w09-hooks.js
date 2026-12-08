RQ.world({
  id: 9,
  title: "Custom Hooks",
  icon: "anchor",
  tagline: "Package stateful logic into your own use… functions and reuse it across components.",
  keywords: ["rules of hooks", "useToggle", "useCounter", "useLocalStorage", "useDebounce", "useFetch", "cleanup", "as const"],
  lesson: `
<p>As ShopVerse grows, the same logic keeps appearing: open/close toggles, quantity pickers, saved preferences, debounced search boxes, data loading.
A <b>custom hook</b> lets you write that logic once and reuse it in any component.</p>

<h2>1. The rules of hooks</h2>
<p>Hooks are the functions whose names start with <code>use</code>: <code>useState</code>, <code>useEffect</code>, <code>useRef</code>, <code>useContext</code> and your own. Two rules keep them working:</p>
<ol>
<li><b>Only call hooks at the top level</b> of a component or custom hook. Never inside <code>if</code>, loops, nested functions, or after an early <code>return</code>.</li>
<li><b>Only call hooks from React functions</b>: components or other custom hooks, not from plain helper functions or event handlers.</li>
</ol>
<p><b>Why?</b> React doesn't know your hooks by name. It remembers them <b>by call order</b>: the first <code>useState</code> call in a component gets slot 1, the second gets slot 2, and so on.
If a condition skips a hook on one render, every later hook shifts into the wrong slot. React detects this and throws "Rendered fewer hooks than expected".</p>
<div class="warn">The classic mistake is an early return before a hook:
<code>if (!show) return null;</code> followed by <code>useState(…)</code>. Move every hook <b>above</b> the first <code>return</code>.</div>
<div class="tip">The ESLint plugin <code>eslint-plugin-react-hooks</code> (included in Vite and Next.js templates) catches rule violations while you type.</div>

<h2>2. Your first custom hook</h2>
<p>A custom hook is just a function that <b>starts with <code>use</code></b> and <b>calls other hooks</b>. Here's the toggle logic every dropdown, modal and accordion needs:</p>
<div data-example="toggle"></div>
<ul>
<li>The name must start with <code>use</code>. That's how React (and the linter) knows the rules of hooks apply inside it.</li>
<li><b>Hooks share logic, not state.</b> Each component that calls <code>useToggle()</code> gets its own independent state, exactly as if it had called <code>useState</code> itself.</li>
<li>A custom hook can return anything: a single value, a tuple (<code>[value, setValue]</code>, like <code>useState</code>), or an object (<code>{ count, increment }</code>).</li>
</ul>

<h3>Tuple or object?</h3>
<table>
<tr><th>Return</th><th>Use when</th><th>Example</th></tr>
<tr><td>Single value</td><td>The hook just computes something</td><td><code>const width = useWindowWidth()</code></td></tr>
<tr><td>Tuple <code>[a, b]</code></td><td>Two values the caller will often rename</td><td><code>const [isOpen, toggleOpen] = useToggle()</code></td></tr>
<tr><td>Object <code>{ … }</code></td><td>Three or more values; callers pick what they need</td><td><code>const { count, increment, reset } = useCounter()</code></td></tr>
</table>

<h2>3. Hooks that remember: useLocalStorage</h2>
<p>A hook can wrap <code>useState</code> and keep it in sync with something outside React. This one saves the value to <code>localStorage</code>, so it survives a page reload:</p>
<div data-example="storage"></div>
<ul>
<li><code>useState(() =&gt; …)</code> with a <b>function</b> runs that function only on the first render (a "lazy initializer"). Reading <code>localStorage</code> is slow-ish, so you don't want it on every render.</li>
<li>An effect writes the value back whenever it changes.</li>
<li><code>JSON.stringify</code> / <code>JSON.parse</code> let it store numbers, booleans, arrays and objects, not just strings.</li>
</ul>

<h2>4. Hooks with timers: useDebounce</h2>
<p>When the user types in a search box, you don't want a network request per keystroke. <b>Debouncing</b> waits until the value has stopped changing for a moment:</p>
<div data-example="debounce"></div>
<p>Each change starts a new timer, and the <b>cleanup function</b> cancels the previous one. Only the last value, after the user pauses, makes it through.</p>
<div class="warn">Forget the cleanup (<code>return () =&gt; clearTimeout(id)</code>) and every keystroke's timer still fires: "a", "ab", "abc"… The debounce does nothing.</div>

<h2>5. Hooks that load data: useFetch</h2>
<p>Loading data needs three pieces of state (data, loading, error) and protection against <b>race conditions</b>: if the user switches from product 1 to product 2 and the slow response for product 1 arrives last, it must be ignored.</p>
<div data-example="fetch"></div>
<ul>
<li>The <code>ignore</code> flag belongs to one run of the effect. When <code>id</code> changes, React runs the cleanup, which flips the old run's flag, so its late response is thrown away.</li>
<li>With the real <code>fetch</code> you can also pass an <code>AbortController</code> signal and call <code>controller.abort()</code> in the cleanup to cancel the request itself.</li>
<li>Libraries like TanStack Query and SWR are production-grade versions of this hook, with caching and retries.</li>
</ul>

<h2>6. Hooks that subscribe: useWindowSize</h2>
<p>To follow something outside React (window size, online status, keyboard), add a listener in an effect and <b>remove it in the cleanup</b>:</p>
<div data-example="windowSize"></div>
<div class="tip">React also has <code>useSyncExternalStore(subscribe, getSnapshot)</code>, a built-in hook designed exactly for subscribing to external sources. It avoids some edge cases with concurrent rendering.</div>

<h2>7. More patterns worth knowing</h2>
<ul>
<li><b>usePrevious(value)</b>: remembers the value from the previous render, using a ref updated in an effect.</li>
<li><b>useOnClickOutside(ref, handler)</b>: closes menus and popovers when you click elsewhere. Listen for <code>mousedown</code> on <code>document</code> and check <code>ref.current.contains(event.target)</code>.</li>
<li><b>useKeyPress(key, handler)</b>: runs a handler when a key such as <code>Escape</code> is pressed.</li>
<li><b>Hooks can call hooks:</b> a <code>useProductSearch(query)</code> can use <code>useDebounce</code> inside it.</li>
</ul>
<div class="info">React 19.2 added <code>useEffectEvent</code>: a way to read the latest props or callbacks inside an effect without adding them to the dependency list. It's handy in hooks that take a <code>handler</code> argument.</div>

<div class="ts-note"><p>Custom hooks are where TypeScript shines. Make reusable hooks <b>generic</b>: <code>function useLocalStorage&lt;T&gt;(key: string, initial: T)</code> means <code>useLocalStorage("cart", [] as number[])</code> returns a <code>number[]</code>.
When you return a tuple, add <code>as const</code>: <code>return [value, toggle] as const;</code>. Without it TypeScript infers <code>(boolean | (() =&gt; void))[]</code> and callers lose the exact types.
In <code>.tsx</code> files, write generic hooks as <code>function</code> declarations: an arrow function like <code>&lt;T&gt;(x: T) =&gt; …</code> looks like a JSX tag to the parser.</p></div>
<div data-example="tsHook"></div>
`,
  examples: {
    toggle: `import { useState, useCallback } from "react";

function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((v) => !v), []);
  return [on, toggle];
}

function FaqItem({ question, answer }) {
  const [open, toggle] = useToggle();
  return (
    <div className="border-b border-slate-200 py-3">
      <button onClick={toggle} className="w-full text-left font-medium text-slate-800">
        {open ? "−" : "+"} {question}
      </button>
      {open && <p className="mt-2 text-sm text-slate-600">{answer}</p>}
    </div>
  );
}

export default function App() {
  return (
    <div className="max-w-md p-6">
      <FaqItem question="How long is delivery?" answer="2 to 5 working days." />
      <FaqItem question="Can I return items?" answer="Yes, within 30 days." />
    </div>
  );
}`,
    storage: `import { useState, useEffect } from "react";

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

export default function App() {
  const [currency, setCurrency] = useLocalStorage("demo-currency", "USD");
  return (
    <div className="space-y-2 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Currency (reload the preview: it stays)
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="ml-2 rounded-md border border-slate-300 px-2 py-1"
        >
          <option>USD</option>
          <option>EUR</option>
          <option>SEK</option>
          <option>INR</option>
        </select>
      </label>
      <p className="text-slate-600">Prices are shown in {currency}.</p>
    </div>
  );
}`,
    debounce: `import { useState, useEffect } from "react";

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function App() {
  const [text, setText] = useState("");
  const debounced = useDebounce(text, 500);
  return (
    <div className="space-y-2 p-6">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type quickly, then pause"
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      <p className="text-sm text-slate-500">Typed: {text}</p>
      <p className="text-sm font-medium text-blue-700">Debounced: {debounced}</p>
    </div>
  );
}`,
    fetch: `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProduct(id)
      .then((p) => { if (!ignore) setProduct(p); })
      .catch((e) => { if (!ignore) setError(e.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [id]);

  return { product, loading, error };
}

export default function App() {
  const [id, setId] = useState(1);
  const { product, loading, error } = useProduct(id);
  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        {[1, 4, 7, 99].map((n) => (
          <button key={n} onClick={() => setId(n)}
            className={"rounded-md px-3 py-1 text-sm " + (n === id ? "bg-blue-600 text-white" : "bg-slate-100")}>
            #{n}
          </button>
        ))}
      </div>
      {loading && <p className="text-slate-500">Loading...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      {!loading && product && !error && <h2 className="text-xl font-semibold">{product.name}</h2>}
    </div>
  );
}`,
    windowSize: `import { useState, useEffect } from "react";

function useWindowSize() {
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

export default function App() {
  const { width, height } = useWindowSize();
  return (
    <div className="p-6">
      <p className="font-mono text-slate-700">{width} × {height}</p>
      <p className="text-sm text-slate-500">Resize the preview panel to see it change.</p>
    </div>
  );
}`,
    tsHook: {
      ts: true,
      code: `import { useState, useEffect } from "react";

function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? (JSON.parse(saved) as T) : initialValue;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

export default function App() {
  // T is inferred as number[]
  const [wishlist, setWishlist] = useLocalStorage("demo-wishlist", [] as number[]);
  return (
    <div className="space-y-2 p-6">
      <p className="text-slate-700">{wishlist.length} items on your wishlist</p>
      <button
        onClick={() => setWishlist((w) => [...w, w.length + 1])}
        className="rounded-lg bg-blue-600 px-4 py-2 text-white"
      >
        Add an item
      </button>
    </div>
  );
}`,
    },
  },
  challenges: [
    // ------------------------------------------------------------------ 1
    {
      id: "w9-01",
      title: "useToggle",
      difficulty: 1,
      prompt: `<p>The product page shows a <b>Show details</b> button that reveals the returns policy. <code>App.jsx</code> is finished; the logic lives in a custom hook that isn't written yet.</p>
<p>In <code>hooks.js</code>, implement and export <code>useToggle(initial = false)</code>. It returns a tuple <code>[value, toggle]</code>: <code>value</code> starts at <code>initial</code>, and calling <code>toggle()</code> flips it between <code>true</code> and <code>false</code>.</p>
<p>Each component that calls <code>useToggle</code> must get its own, independent value.</p>`,
      hint: ["Inside the hook, call <code>useState(initial)</code>.", "<code>toggle</code> can be <code>() =&gt; setValue((v) =&gt; !v)</code>. Return <code>[value, toggle]</code>."],
      files: {
        "App.jsx": `import { useToggle } from "./hooks";

export default function App() {
  const [open, toggle] = useToggle(false);
  return (
    <div className="space-y-3 p-6">
      <button
        onClick={toggle}
        className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      >
        {open ? "Hide details" : "Show details"}
      </button>
      {open && <p className="text-slate-600">Free returns within 30 days.</p>}
    </div>
  );
}
`,
        "hooks.js": `import { useState } from "react";

// Return [value, toggle]. toggle() flips value between true and false.
export function useToggle(initial = false) {
  return [initial, () => {}];
}
`,
      },
      tests: `
import { useToggle } from "./hooks";

function Probe({ initial }) {
  const [on, toggle] = useToggle(initial);
  return <button onClick={toggle}>{on ? "on" : "off"}</button>;
}

test("App: Show details reveals the returns policy", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Show details" }));
  expect(screen.getByText("Free returns within 30 days.")).toBeInTheDocument();
});
test("App: clicking again hides it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Show details" }));
  await user.click(screen.getByRole("button", { name: "Hide details" }));
  expect(screen.queryByText("Free returns within 30 days.")).toBeNull();
});
test("useToggle() starts off by default", () => {
  render(<Probe />);
  expect(screen.getByRole("button")).toHaveTextContent("off");
});
test("useToggle(true) starts on", () => {
  render(<Probe initial={true} />);
  expect(screen.getByRole("button")).toHaveTextContent("on");
});
test("each component gets its own state", async () => {
  render(<><Probe /><Probe /></>);
  const [a, b] = screen.getAllByRole("button");
  await user.click(a);
  expect(a).toHaveTextContent("on");
  expect(b).toHaveTextContent("off");
});`,
      solutions: [
        {
          label: "useState + useCallback",
          files: {
            "hooks.js": `import { useState, useCallback } from "react";

export function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  const toggle = useCallback(() => setValue((v) => !v), []);
  return [value, toggle];
}
`,
          },
          ts: {
            "hooks.ts": `import { useState, useCallback } from "react";

export function useToggle(initial: boolean = false) {
  const [value, setValue] = useState<boolean>(initial);
  const toggle = useCallback(() => setValue((v) => !v), []);
  return [value, toggle] as const; // a readonly tuple: [boolean, () => void]
}
`,
          },
          note: "<code>useCallback</code> keeps <code>toggle</code> the same function on every render, which matters if it's passed to a memoized child (World 10). The functional update <code>(v) =&gt; !v</code> always flips the latest value.",
        },
        {
          label: "useReducer",
          files: {
            "hooks.js": `import { useReducer } from "react";

export function useToggle(initial = false) {
  const [value, toggle] = useReducer((v) => !v, initial);
  return [value, toggle];
}
`,
          },
          note: "A reducer that ignores its action is a neat trick: <code>dispatch</code> is already stable, so no <code>useCallback</code> is needed.",
        },
      ],
      traps: [
        {
          files: {
            "hooks.js": `import { useState } from "react";

let shared = false; // one variable for every component: not real state
export function useToggle(initial = false) {
  const [, force] = useState(0);
  return [shared, () => { shared = !shared; force((n) => n + 1); }];
}
`,
          },
        },
      ],
    },
    // ------------------------------------------------------------------ 2
    {
      id: "w9-02",
      title: "Break no rules",
      difficulty: 2,
      prompt: `<p>The promo banner crashes the page. Check <b>Show promo</b>, then uncheck it: React throws <i>"Rendered fewer hooks than expected"</i>.</p>
<p>Fix <code>PromoBanner</code> so that:</p>
<ul>
<li>checking and unchecking <b>Show promo</b> shows and hides the banner (text <b>20% off headphones this week</b>) without crashing;</li>
<li>after clicking <b>Dismiss</b>, the banner shows <b>Promo dismissed</b> instead, and it <b>still remembers</b> that it was dismissed after hiding and showing it again.</li>
</ul>`,
      hint: ["Read the rules of hooks: is <code>useState</code> always called, on every render?", "Move <code>useState</code> above <code>if (!show) return null;</code>."],
      files: {
        "App.jsx": `import { useState } from "react";

export function PromoBanner({ show }) {
  if (!show) return null;
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return <p className="text-sm text-slate-500">Promo dismissed</p>;
  return (
    <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3 text-blue-800">
      <span>20% off headphones this week</span>
      <button onClick={() => setDismissed(true)} className="text-sm font-medium underline">
        Dismiss
      </button>
    </div>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show promo
      </label>
      <PromoBanner show={show} />
    </div>
  );
}
`,
      },
      tests: `
test("showing and hiding the promo does not crash", async () => {
  render(<App />);
  const box = screen.getByLabelText("Show promo");
  await user.click(box);
  expect(screen.getByText("20% off headphones this week")).toBeInTheDocument();
  await user.click(screen.getByLabelText("Show promo"));
  expect(screen.queryByText("20% off headphones this week")).toBeNull();
  expect(screen.getByLabelText("Show promo")).toBeInTheDocument();
});
test("Dismiss replaces the banner", async () => {
  render(<App />);
  await user.click(screen.getByLabelText("Show promo"));
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(screen.getByText("Promo dismissed")).toBeInTheDocument();
});
test("the dismissal is remembered after hiding and showing again", async () => {
  render(<App />);
  await user.click(screen.getByLabelText("Show promo"));
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  await user.click(screen.getByLabelText("Show promo"));
  await user.click(screen.getByLabelText("Show promo"));
  expect(screen.getByText("Promo dismissed")).toBeInTheDocument();
  expect(screen.queryByText("20% off headphones this week")).toBeNull();
});`,
      solutions: [
        {
          label: "hooks first, returns after",
          files: {
            "App.jsx": `import { useState } from "react";

export function PromoBanner({ show }) {
  const [dismissed, setDismissed] = useState(false); // always called, on every render

  if (!show) return null;
  if (dismissed) return <p className="text-sm text-slate-500">Promo dismissed</p>;
  return (
    <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3 text-blue-800">
      <span>20% off headphones this week</span>
      <button onClick={() => setDismissed(true)} className="text-sm font-medium underline">
        Dismiss
      </button>
    </div>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show promo
      </label>
      <PromoBanner show={show} />
    </div>
  );
}
`,
          },
          note: "Because <code>PromoBanner</code> stays mounted (it just returns <code>null</code>), its <code>dismissed</code> state survives being hidden.",
        },
        {
          label: "lift the state up",
          files: {
            "App.jsx": `import { useState } from "react";

export function PromoBanner({ dismissed, onDismiss }) {
  if (dismissed) return <p className="text-sm text-slate-500">Promo dismissed</p>;
  return (
    <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3 text-blue-800">
      <span>20% off headphones this week</span>
      <button onClick={onDismiss} className="text-sm font-medium underline">
        Dismiss
      </button>
    </div>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show promo
      </label>
      {show && <PromoBanner dismissed={dismissed} onDismiss={() => setDismissed(true)} />}
    </div>
  );
}
`,
          },
          note: "Here the banner really unmounts when hidden, so the memory has to live in the parent. Both are fine; the first is the smaller change.",
        },
      ],
    },
    // ------------------------------------------------------------------ 3
    {
      id: "w9-03",
      title: "useCounter with limits",
      difficulty: 2,
      prompt: `<p>The quantity picker uses a <code>useCounter</code> hook. Finish it in <code>hooks.js</code>:</p>
<ul>
<li>Signature: <code>useCounter(initial = 0, { min = -Infinity, max = Infinity } = {})</code>.</li>
<li>It returns an <b>object</b> <code>{ count, increment, decrement, reset }</code>.</li>
<li><code>count</code> must never go below <code>min</code> or above <code>max</code>. <code>reset()</code> goes back to <code>initial</code>.</li>
<li>Calling <code>increment()</code> twice in the same click must add 2 (use the latest value, not a stale one).</li>
</ul>
<p>The app (already written) shows <b>Quantity: 1</b> with <b>Decrease</b>, <b>Increase</b> and <b>Reset</b> buttons, limited to 1–5.</p>`,
      hint: ["Use functional updates: <code>setCount((c) =&gt; …)</code>.", "Clamp with <code>Math.min(max, Math.max(min, next))</code>."],
      files: {
        "App.jsx": `import { useCounter } from "./hooks";

export default function App() {
  const { count, increment, decrement, reset } = useCounter(1, { min: 1, max: 5 });
  return (
    <div className="flex items-center gap-3 p-6">
      <button onClick={decrement} className="rounded-md border border-slate-300 px-3 py-1">Decrease</button>
      <p className="w-28 text-center font-medium">Quantity: {count}</p>
      <button onClick={increment} className="rounded-md border border-slate-300 px-3 py-1">Increase</button>
      <button onClick={reset} className="text-sm text-slate-500 underline">Reset</button>
    </div>
  );
}
`,
        "hooks.js": `import { useState } from "react";

// Return { count, increment, decrement, reset }, keeping count between min and max.
export function useCounter(initial = 0, { min = -Infinity, max = Infinity } = {}) {
  const [count, setCount] = useState(initial);
  return {
    count,
    increment: () => setCount(count + 1),
    decrement: () => setCount(count - 1),
    reset: () => {},
  };
}
`,
      },
      tests: `
import { useCounter } from "./hooks";

function Probe() {
  const { count, increment, decrement } = useCounter();
  return (
    <div>
      <p data-testid="n">{count}</p>
      <button onClick={() => { increment(); increment(); }}>plus two</button>
      <button onClick={decrement}>minus</button>
    </div>
  );
}
function Limited() {
  const { count, increment } = useCounter(10, { min: 0, max: 12 });
  return <button onClick={increment}>{count}</button>;
}

test("App starts at Quantity: 1", () => {
  render(<App />);
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
});
test("never goes above max", async () => {
  render(<App />);
  for (let i = 0; i < 6; i++) await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByText("Quantity: 5")).toBeInTheDocument();
});
test("never goes below min", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Decrease" }));
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
});
test("reset goes back to the initial value", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Increase" }));
  await user.click(screen.getByRole("button", { name: "Increase" }));
  await user.click(screen.getByRole("button", { name: "Reset" }));
  expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
});
test("increment twice in one click adds 2", async () => {
  render(<Probe />);
  await user.click(screen.getByRole("button", { name: "plus two" }));
  expect(screen.getByTestId("n")).toHaveTextContent("2");
});
test("defaults: starts at 0 with no limits", async () => {
  render(<Probe />);
  await user.click(screen.getByRole("button", { name: "minus" }));
  expect(screen.getByTestId("n")).toHaveTextContent("-1");
});
test("custom limits work", async () => {
  render(<Limited />);
  for (let i = 0; i < 4; i++) await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button")).toHaveTextContent("12");
});`,
      solutions: [
        {
          label: "useState with functional updates",
          files: {
            "hooks.js": `import { useState, useCallback } from "react";

export function useCounter(initial = 0, { min = -Infinity, max = Infinity } = {}) {
  const [count, setCount] = useState(initial);
  const clamp = (n) => Math.min(max, Math.max(min, n));

  const increment = useCallback(() => setCount((c) => clamp(c + 1)), [min, max]);
  const decrement = useCallback(() => setCount((c) => clamp(c - 1)), [min, max]);
  const reset = useCallback(() => setCount(initial), [initial]);

  return { count, increment, decrement, reset };
}
`,
          },
          ts: {
            "hooks.ts": `import { useState, useCallback } from "react";

type CounterOptions = { min?: number; max?: number };

export function useCounter(initial: number = 0, { min = -Infinity, max = Infinity }: CounterOptions = {}) {
  const [count, setCount] = useState(initial);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const increment = useCallback(() => setCount((c) => clamp(c + 1)), [min, max]);
  const decrement = useCallback(() => setCount((c) => clamp(c - 1)), [min, max]);
  const reset = useCallback(() => setCount(initial), [initial]);

  return { count, increment, decrement, reset };
}
`,
          },
          note: "<code>setCount(count + 1)</code> twice in one click reads the same <code>count</code> both times, so it only adds 1. The function form <code>(c) =&gt; c + 1</code> always receives the latest value.",
        },
        {
          label: "useReducer",
          files: {
            "hooks.js": `import { useReducer } from "react";

export function useCounter(initial = 0, { min = -Infinity, max = Infinity } = {}) {
  const [count, dispatch] = useReducer((c, action) => {
    if (action === "inc") return Math.min(max, c + 1);
    if (action === "dec") return Math.max(min, c - 1);
    return initial; // "reset"
  }, initial);

  return {
    count,
    increment: () => dispatch("inc"),
    decrement: () => dispatch("dec"),
    reset: () => dispatch("reset"),
  };
}
`,
          },
          note: "A reducer always receives the current state, so it's naturally safe against stale values.",
        },
      ],
      traps: [
        {
          files: {
            "hooks.js": `import { useState } from "react";

export function useCounter(initial = 0, { min = -Infinity, max = Infinity } = {}) {
  const [count, setCount] = useState(initial);
  return {
    count,
    increment: () => setCount(Math.min(max, count + 1)),
    decrement: () => setCount(Math.max(min, count - 1)),
    reset: () => setCount(initial),
  };
}
`,
          },
        },
      ],
    },
    // ------------------------------------------------------------------ 4
    {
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
      hint: ["Pass a function to <code>useState</code>: <code>useState(() =&gt; { … read storage … })</code> runs only once.", "Save in an effect: <code>useEffect(() =&gt; localStorage.setItem(key, JSON.stringify(value)), [key, value])</code>. Returning the <code>useState</code> setter gives you updater functions for free."],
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
          note: "Returning React's own setter means updater functions just work. In TypeScript the generic <code>T</code> flows from <code>initialValue</code> to the returned value, so <code>useLocalStorage(\"sv-compact\", false)</code> is typed as <code>boolean</code>.",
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
    },
    // ------------------------------------------------------------------ 5
    {
      id: "w9-05",
      title: "useDebounce",
      difficulty: 3,
      prompt: `<p>The search box should only search once the shopper stops typing. Implement <code>useDebounce(value, delay)</code> in <code>hooks.js</code>:</p>
<ul>
<li>It returns a <b>debounced copy</b> of <code>value</code> that only updates after <code>value</code> has stayed the same for <code>delay</code> milliseconds.</li>
<li>While the user keeps typing, intermediate values (<code>"a"</code>, <code>"ai"</code>…) must <b>never</b> come through; only the final one does.</li>
<li>The first render returns <code>value</code> as it is.</li>
</ul>
<p>The app shows <b>Showing results for "…"</b> using a 300 ms debounce.</p>`,
      hint: ["Keep the debounced value in <code>useState(value)</code>.", "In an effect on <code>[value, delay]</code>, start a <code>setTimeout</code>, and <b>return a cleanup</b> that calls <code>clearTimeout</code>."],
      files: {
        "App.jsx": `import { useState } from "react";
import { useDebounce } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 300);
  return (
    <div className="space-y-3 p-6">
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search ShopVerse"
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      {debounced && <p className="text-slate-600">Showing results for "{debounced}"</p>}
    </div>
  );
}
`,
        "hooks.js": `import { useState, useEffect } from "react";

// Return value, but only after it has stopped changing for "delay" ms.
export function useDebounce(value, delay) {
  return value;
}
`,
      },
      tests: `
import { useState } from "react";
import { useDebounce } from "./hooks";

const seen = [];
function Probe() {
  const [text, setText] = useState("");
  const debounced = useDebounce(text, 150);
  seen.push(debounced);
  return (
    <>
      <input aria-label="q" value={text} onChange={(e) => setText(e.target.value)} />
      <output data-testid="out">{debounced}</output>
    </>
  );
}
const distinct = (arr) => arr.filter((v, i) => i === 0 || v !== arr[i - 1]);

test("does not update while typing", async () => {
  seen.length = 0;
  render(<Probe />);
  await user.type(screen.getByLabelText("q"), "nova");
  expect(screen.getByTestId("out")).toHaveTextContent(/^$/);
});
test("updates after the delay", async () => {
  seen.length = 0;
  render(<Probe />);
  await user.type(screen.getByLabelText("q"), "nova");
  await waitFor(() => expect(screen.getByTestId("out")).toHaveTextContent("nova"));
});
test("only the final value ever comes through", async () => {
  seen.length = 0;
  render(<Probe />);
  await user.type(screen.getByLabelText("q"), "nova");
  await waitFor(() => expect(screen.getByTestId("out")).toHaveTextContent("nova"));
  await sleep(250);
  expect(distinct(seen)).toEqual(["", "nova"]);
});
test("App shows the debounced search", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search"), "air");
  expect(await screen.findByText('Showing results for "air"', {}, { timeout: 2000 })).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "hooks.js": `import { useState, useEffect } from "react";

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // a new keystroke cancels the old timer
  }, [value, delay]);

  return debounced;
}
`,
          },
          ts: {
            "hooks.ts": `import { useState, useEffect } from "react";

export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
`,
          },
          note: "Every time <code>value</code> changes, React runs the previous effect's cleanup first, cancelling its timer. Only a timer that survives <code>delay</code> ms without a new change gets to fire.",
        },
      ],
      explain: "React's <code>useDeferredValue</code> (World 12) looks similar but is different: it doesn't wait a fixed time; it lets React render the urgent update first and the slow one when it has time. Use debounce to reduce network requests, deferred values to keep typing smooth.",
      traps: [
        {
          files: {
            "hooks.js": `import { useState, useEffect } from "react";

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    setTimeout(() => setDebounced(value), delay); // no cleanup
  }, [value, delay]);
  return debounced;
}
`,
          },
        },
      ],
    },
    // ------------------------------------------------------------------ 6
    {
      id: "w9-06",
      title: "useProduct: loading, errors and races",
      difficulty: 3,
      prompt: `<p>Write <code>useProduct(id)</code> in <code>hooks.js</code>. It loads a product with <code>fetchProduct(id)</code> from <code>"shopverse"</code> and returns <code>{ product, loading, error }</code>:</p>
<ul>
<li><code>loading</code> is <code>true</code> while a request is in flight, including after <code>id</code> changes.</li>
<li>If the request fails, <code>error</code> is the error's <code>message</code>.</li>
<li>If <code>id</code> changes before an older request finishes, the older response must be <b>ignored</b>, even if it arrives last.</li>
</ul>
<p>The app (already written) shows <b>Loading...</b>, the product name in an <code>&lt;h2&gt;</code>, or <b>Error: &lt;message&gt;</b>, with buttons <b>Phone</b> (id 1), <b>Laptop</b> (id 4) and <b>Headphones</b> (id 7).</p>`,
      hint: ["In an effect on <code>[id]</code>: set loading, call <code>fetchProduct(id)</code>, then store the product or the error.", "Declare <code>let ignore = false</code> inside the effect, check it before every <code>set…</code>, and return <code>() =&gt; { ignore = true; }</code>."],
      files: {
        "App.jsx": `import { useState } from "react";
import { useProduct } from "./hooks";

const CHOICES = [["Phone", 1], ["Laptop", 4], ["Headphones", 7]];

export default function App() {
  const [id, setId] = useState(1);
  const { product, loading, error } = useProduct(id);
  return (
    <div className="space-y-4 p-6">
      <div className="flex gap-2">
        {CHOICES.map(([label, n]) => (
          <button key={n} onClick={() => setId(n)}
            className={"rounded-md px-3 py-1 text-sm " + (n === id ? "bg-blue-600 text-white" : "bg-slate-100")}>
            {label}
          </button>
        ))}
      </div>
      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : error ? (
        <p className="text-red-600">Error: {error}</p>
      ) : product ? (
        <h2 className="text-xl font-semibold">{product.name}</h2>
      ) : null}
    </div>
  );
}
`,
        "hooks.js": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

// Return { product, loading, error } for the product with this id.
export function useProduct(id) {
  const [product, setProduct] = useState(null);
  return { product, loading: true, error: null };
}
`,
      },
      tests: `
import { useProduct } from "./hooks";

function Probe({ id }) {
  const { product, loading, error } = useProduct(id);
  return <p data-testid="p">{loading ? "loading" : error ? "error: " + error : product ? product.name : "none"}</p>;
}

test("shows Loading... and then the product", async () => {
  api.setDelay(80);
  render(<App />);
  expect(screen.getByText("Loading...")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "Nova X1 Smartphone" })).toBeInTheDocument();
});
test("loads another product when you switch", async () => {
  api.setDelay(80);
  render(<App />);
  await screen.findByRole("heading", { name: "Nova X1 Smartphone" });
  await user.click(screen.getByRole("button", { name: "Laptop" }));
  expect(await screen.findByText("Loading...")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "AeroBook 14" })).toBeInTheDocument();
});
test("shows the error message when the request fails", async () => {
  api.failNext("Server down");
  render(<App />);
  expect(await screen.findByText("Error: Server down")).toBeInTheDocument();
});
test("ignores an out-of-date response that arrives last", async () => {
  api.setDelay(250);
  const { rerender } = render(<Probe id={1} />);
  await sleep(20);
  api.setDelay(20);
  rerender(<Probe id={2} />);
  await waitFor(() => expect(screen.getByTestId("p")).toHaveTextContent("Nova X1 Pro"));
  await sleep(400);
  expect(screen.getByTestId("p")).toHaveTextContent("Nova X1 Pro");
});`,
      solutions: [
        {
          label: "ignore flag",
          files: {
            "hooks.js": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

export function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProduct(id)
      .then((p) => { if (!ignore) setProduct(p); })
      .catch((e) => { if (!ignore) setError(e.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [id]);

  return { product, loading, error };
}
`,
          },
          ts: {
            "hooks.ts": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

type Product = { id: number; name: string; price: number; category: string };

export function useProduct(id: number) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProduct(id)
      .then((p: Product) => { if (!ignore) setProduct(p); })
      .catch((e: Error) => { if (!ignore) setError(e.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [id]);

  return { product, loading, error };
}
`,
          },
          note: "Each effect run has its own <code>ignore</code> variable. The cleanup of the old run sets it to <code>true</code> before the new run starts, so the slow response for the old id can't overwrite the new one.",
        },
        {
          label: "async function + one state object",
          files: {
            "hooks.js": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

export function useProduct(id) {
  const [state, setState] = useState({ product: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const product = await fetchProduct(id);
        if (!cancelled) setState({ product, loading: false, error: null });
      } catch (e) {
        if (!cancelled) setState({ product: null, loading: false, error: e.message });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  return state;
}
`,
          },
          note: "Effects can't be <code>async</code> themselves (they must return a cleanup, not a promise), so define an async function inside and call it. Keeping the three values in one object makes impossible combinations harder.",
        },
      ],
      traps: [
        {
          files: {
            "hooks.js": `import { useState, useEffect } from "react";
import { fetchProduct } from "shopverse";

export function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchProduct(id)
      .then((p) => setProduct(p))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);
  return { product, loading, error };
}
`,
          },
        },
      ],
    },
    // ------------------------------------------------------------------ 7
    {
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
      hint: ["Store the size in state, and in an effect add <code>window.addEventListener(\"resize\", onResize)</code>.", "Return <code>() =&gt; window.removeEventListener(\"resize\", onResize)</code> from the effect, with the <b>same</b> function."],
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
    },
    // ------------------------------------------------------------------ 8
    {
      id: "w9-08",
      title: "usePrevious",
      difficulty: 2,
      prompt: `<p>A price tracker wants to show how a number changed. Implement <code>usePrevious(value)</code> in <code>hooks.js</code>: it returns the value from the <b>previous render</b>, or <code>undefined</code> on the first render.</p>
<p>The app shows <b>Count: 0</b> and <b>Previous: none</b> at first, and an <b>Increment</b> button. After one click it shows <b>Count: 1</b> and <b>Previous: 0</b>.</p>`,
      hint: ["Keep the old value in a <code>useRef()</code>: refs survive renders without causing them.", "Return <code>ref.current</code>, and update <code>ref.current = value</code> in an effect, which runs <i>after</i> the render."],
      files: {
        "App.jsx": `import { useState } from "react";
import { usePrevious } from "./hooks";

export default function App() {
  const [count, setCount] = useState(0);
  const previous = usePrevious(count);
  return (
    <div className="space-y-2 p-6">
      <p className="text-2xl font-bold">Count: {count}</p>
      <p className="text-slate-500">Previous: {previous === undefined ? "none" : previous}</p>
      <button onClick={() => setCount((c) => c + 1)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
        Increment
      </button>
    </div>
  );
}
`,
        "hooks.js": `import { useRef, useEffect } from "react";

// Return the value from the previous render (undefined on the first render).
export function usePrevious(value) {
  return value;
}
`,
      },
      tests: `
test("first render: no previous value", () => {
  render(<App />);
  expect(screen.getByText("Count: 0")).toBeInTheDocument();
  expect(screen.getByText("Previous: none")).toBeInTheDocument();
});
test("after one click, previous is 0", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Increment" }));
  expect(screen.getByText("Count: 1")).toBeInTheDocument();
  expect(screen.getByText("Previous: 0")).toBeInTheDocument();
});
test("after three clicks, previous is 2", async () => {
  render(<App />);
  for (let i = 0; i < 3; i++) await user.click(screen.getByRole("button", { name: "Increment" }));
  expect(screen.getByText("Count: 3")).toBeInTheDocument();
  expect(screen.getByText("Previous: 2")).toBeInTheDocument();
});`,
      solutions: [
        {
          label: "ref updated in an effect",
          files: {
            "hooks.js": `import { useRef, useEffect } from "react";

export function usePrevious(value) {
  const ref = useRef(undefined);
  useEffect(() => {
    ref.current = value; // runs after the render, ready for next time
  }, [value]);
  return ref.current;
}
`,
          },
          ts: {
            "hooks.ts": `import { useRef, useEffect } from "react";

export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}
`,
          },
          note: "The classic version. During render the ref still holds the old value; the effect updates it afterwards. React's docs discourage reading refs during render in general, which is why the second way exists.",
        },
        {
          label: "state that tracks changes",
          files: {
            "hooks.js": `import { useState } from "react";

export function usePrevious(value) {
  const [current, setCurrent] = useState(value);
  const [previous, setPrevious] = useState(undefined);

  if (value !== current) {
    // Allowed: updating this component's own state during render, guarded by a condition
    setPrevious(current);
    setCurrent(value);
  }
  return previous;
}
`,
          },
          note: "This is the pattern React's docs recommend for \"storing information from previous renders\". It returns the previous <i>different</i> value, which is usually what you want.",
        },
      ],
    },
    // ------------------------------------------------------------------ 9
    {
      id: "w9-09",
      title: "Click outside and Escape",
      difficulty: 3,
      prompt: `<p>The <b>Account</b> menu should close the way users expect. In <code>hooks.js</code>, implement two hooks:</p>
<ul>
<li><code>useOnClickOutside(ref, handler)</code>: calls <code>handler</code> when a <code>mousedown</code> happens on the <code>document</code> <b>outside</b> <code>ref.current</code>.</li>
<li><code>useKeyPress(key, handler)</code>: calls <code>handler</code> when a <code>keydown</code> for that <code>key</code> (for example <code>"Escape"</code>) happens on the <code>document</code>.</li>
</ul>
<p>Both must remove their listeners when the component unmounts. <code>App.jsx</code> already uses them: clicking <b>Account</b> opens a <code>role="menu"</code> list with <b>Orders</b>, <b>Wishlist</b> and <b>Sign out</b>.</p>`,
      hint: ["In an effect: <code>document.addEventListener(\"mousedown\", listener)</code>, and remove it in the cleanup.", "Inside the listener: <code>if (ref.current &amp;&amp; !ref.current.contains(event.target)) handler(event);</code>"],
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
    },
    // ------------------------------------------------------------------ 10
    {
      id: "w9-10",
      title: "BOSS: Search with your own hooks",
      difficulty: 4,
      prompt: `<p>Build the ShopVerse search page from two hooks in <code>hooks.js</code>:</p>
<ul>
<li><code>useDebounce(value, delay)</code>, as in challenge 5.</li>
<li><code>useSearchProducts(query)</code>, which returns <code>{ results, loading }</code>. When <code>query</code> is not empty it calls <code>searchProducts(query)</code> from <code>"shopverse"</code>. When <code>query</code> is empty it makes <b>no request</b> and returns no results. Out-of-date responses must be ignored.</li>
</ul>
<p>Then in <code>App.jsx</code>:</p>
<ul>
<li>An input labelled <b>Search products</b>.</li>
<li>Debounce what's typed by <b>150 ms</b> and pass the debounced text to <code>useSearchProducts</code>. Typing <code>air</code> quickly must make exactly <b>one</b> request.</li>
<li>While loading, show <b>Searching...</b>.</li>
<li>Show the results as a list (<code>&lt;ul&gt;</code> / <code>&lt;li&gt;</code>), one product name per item.</li>
<li>When the debounced query isn't empty, the request has finished and nothing matched, show <b>No products found</b>.</li>
</ul>`,
      hint: [
        "In App: <code>const debounced = useDebounce(query, 150); const { results, loading } = useSearchProducts(debounced);</code>",
        "In useSearchProducts, skip the effect when <code>query</code> is empty (<code>if (!query) return;</code>).",
        "Avoid a flash of \"No products found\" before loading starts: store <code>{ query, results }</code> together and derive <code>loading = query !== found.query</code> instead of setting it in the effect.",
      ],
      files: {
        "App.jsx": `import { useState } from "react";
import { useDebounce, useSearchProducts } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  return (
    <div className="max-w-md space-y-3 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Search products
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {/* TODO: debounce the query, search, and show the results */}
    </div>
  );
}
`,
        "hooks.js": `import { useState, useEffect } from "react";
import { searchProducts } from "shopverse";

export function useDebounce(value, delay) {
  return value;
}

// Return { results, loading } for the query. No request for an empty query.
export function useSearchProducts(query) {
  return { results: [], loading: false };
}
`,
      },
      tests: `
const input = () => screen.getByLabelText("Search products");

test("typing quickly makes exactly one request", async () => {
  render(<App />);
  await user.type(input(), "air");
  await screen.findByText("AirBuds Wireless", {}, { timeout: 2000 });
  await sleep(200);
  const calls = api.calls("searchProducts");
  expect(calls).toHaveLength(1);
  expect(calls[0].args).toEqual(["air"]);
});
test("shows each matching product as a list item", async () => {
  render(<App />);
  await user.type(input(), "air");
  await screen.findByText("AirBuds Wireless", {}, { timeout: 2000 });
  const items = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(items).toHaveLength(3);
  expect(items.join(" | ")).toMatch(/Air Fryer 5L/);
  expect(items.join(" | ")).toMatch(/Ergo Office Chair/);
});
test("shows Searching... while the request is in flight", async () => {
  api.setDelay(300);
  render(<App />);
  await user.type(input(), "desk");
  expect(await screen.findByText("Searching...", {}, { timeout: 2000 })).toBeInTheDocument();
  expect(await screen.findByText("Standing Desk", {}, { timeout: 2000 })).toBeInTheDocument();
  expect(screen.queryByText("Searching...")).toBeNull();
});
test("an empty search makes no request", async () => {
  render(<App />);
  await sleep(300);
  expect(api.calls("searchProducts")).toHaveLength(0);
  expect(screen.queryByText("No products found")).toBeNull();
});
test("shows No products found when nothing matches", async () => {
  render(<App />);
  await user.type(input(), "zzz");
  await screen.findByText("No products found", {}, { timeout: 2000 });
  await sleep(150);
  expect(screen.getByText("No products found")).toBeInTheDocument();
  expect(api.calls("searchProducts")).toHaveLength(1);
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});
test("clearing the box removes the results without a new request", async () => {
  render(<App />);
  await user.type(input(), "air");
  await screen.findByText("AirBuds Wireless", {}, { timeout: 2000 });
  await user.clear(input());
  await waitFor(() => expect(screen.queryAllByRole("listitem")).toHaveLength(0));
  await sleep(250);
  expect(api.calls("searchProducts")).toHaveLength(1);
  expect(screen.queryByText("No products found")).toBeNull();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { useDebounce, useSearchProducts } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query.trim(), 150);
  const { results, loading } = useSearchProducts(debounced);

  return (
    <div className="max-w-md space-y-3 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Search products
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {loading && <p className="text-sm text-slate-500">Searching...</p>}
      {!loading && debounced && results.length === 0 && (
        <p className="text-sm text-slate-500">No products found</p>
      )}
      {results.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {results.map((p) => (
            <li key={p.id} className="px-3 py-2">{p.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
`,
            "hooks.js": `import { useState, useEffect } from "react";
import { searchProducts } from "shopverse";

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function useSearchProducts(query) {
  // Remember which query the results belong to; derive everything else.
  const [found, setFound] = useState({ query: "", results: [] });

  useEffect(() => {
    if (!query) return; // no request for an empty query
    let ignore = false;
    searchProducts(query).then((results) => {
      if (!ignore) setFound({ query, results });
    });
    return () => { ignore = true; };
  }, [query]);

  const loading = Boolean(query) && found.query !== query;
  const results = query && found.query === query ? found.results : [];
  return { results, loading };
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";
import { useDebounce, useSearchProducts } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query.trim(), 150);
  const { results, loading } = useSearchProducts(debounced);

  return (
    <div className="max-w-md space-y-3 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Search products
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {loading && <p className="text-sm text-slate-500">Searching...</p>}
      {!loading && debounced && results.length === 0 && (
        <p className="text-sm text-slate-500">No products found</p>
      )}
      {results.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {results.map((p) => (
            <li key={p.id} className="px-3 py-2">{p.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
`,
            "hooks.ts": `import { useState, useEffect } from "react";
import { searchProducts } from "shopverse";

type Product = { id: number; name: string; price: number };

export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function useSearchProducts(query: string) {
  const [found, setFound] = useState<{ query: string; results: Product[] }>({ query: "", results: [] });

  useEffect(() => {
    if (!query) return;
    let ignore = false;
    searchProducts(query).then((results: Product[]) => {
      if (!ignore) setFound({ query, results });
    });
    return () => { ignore = true; };
  }, [query]);

  const loading = Boolean(query) && found.query !== query;
  const results = query && found.query === query ? found.results : [];
  return { results, loading };
}
`,
          },
          note: "The two hooks compose: <code>App</code> only knows \"debounce this, search that\". Storing the query next to its results means <code>loading</code> and the empty list are <b>derived</b>, not set in the effect, so there's never a render where the new query shows old or missing results. Setting <code>loading</code> inside the effect would briefly flash \"No products found\" first.",
        },
        {
          label: "debounce inside the search hook",
          files: {
            "App.jsx": `import { useState } from "react";
import { useSearchProducts } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  const { results, loading, searched } = useSearchProducts(query.trim(), 150);

  return (
    <div className="max-w-md space-y-3 p-6">
      <label className="block text-sm font-medium text-slate-700">
        Search products
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>
      {loading && <p className="text-sm text-slate-500">Searching...</p>}
      {!loading && searched && results.length === 0 && <p className="text-sm text-slate-500">No products found</p>}
      <ul>
        {results.map((p) => <li key={p.id} className="px-3 py-2">{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
            "hooks.js": `import { useState, useEffect } from "react";
import { searchProducts } from "shopverse";

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// Debounces internally. "searched" is the query the results belong to.
export function useSearchProducts(query, delay = 0) {
  const debounced = useDebounce(query, delay);
  const [found, setFound] = useState({ query: "", results: [] });

  useEffect(() => {
    if (!debounced) return;
    let ignore = false;
    searchProducts(debounced).then((results) => {
      if (!ignore) setFound({ query: debounced, results });
    });
    return () => { ignore = true; };
  }, [debounced]);

  const done = Boolean(debounced) && found.query === debounced;
  return {
    results: done ? found.results : [],
    loading: Boolean(debounced) && !done,
    searched: debounced,
  };
}
`,
          },
          note: "Hooks can call other hooks. Hiding the debounce inside gives callers a one-line API, at the cost of flexibility. Note the empty <code>&lt;ul&gt;</code> is fine: an empty list has no list items.",
        },
      ],
    },
  ],
});
