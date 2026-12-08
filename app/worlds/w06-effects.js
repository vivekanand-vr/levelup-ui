RQ.world({
  id: 6,
  title: "Effects & Data Fetching",
  icon: "refresh-cw",
  tagline: "Sync with the outside world: titles, timers, listeners and the store API, with loading, errors and race conditions.",
  keywords: ["useEffect", "dependencies", "cleanup", "StrictMode", "setInterval", "addEventListener", "loading / error", "race conditions"],
  lesson: `
<p>Rendering must be pure: given the same props and state, a component returns the same JSX and touches nothing else. But real apps need to <b>reach outside React</b>: change the tab title, start a timer, listen to the keyboard, fetch products from a server. That's what <b>effects</b> are for.</p>

<h2>1. useEffect</h2>
<div data-example="title"></div>
<ul>
<li><code>useEffect(setup, dependencies)</code> runs <code>setup</code> <b>after</b> React has updated the screen.</li>
<li>The effect re-runs whenever a value in the <b>dependency array</b> changed since the last render.</li>
<li>Effects are for <b>synchronising</b> with something outside React. "Keep the tab title equal to the cart count" is a perfect example.</li>
</ul>

<h3>The dependency array decides when it runs</h3>
<table>
<tr><th>You write</th><th>Runs</th><th>Typical use</th></tr>
<tr><td><code>useEffect(fn, [a, b])</code></td><td>after the first render, then whenever <code>a</code> or <code>b</code> changes</td><td>fetch when the selected category changes</td></tr>
<tr><td><code>useEffect(fn, [])</code></td><td>once, after the first render</td><td>fetch data once, subscribe once</td></tr>
<tr><td><code>useEffect(fn)</code></td><td>after <b>every</b> render</td><td>rarely what you want</td></tr>
</table>
<div class="warn"><b>List everything the effect reads.</b> If the effect uses a prop or state value, it belongs in the array. A missing dependency means the effect keeps using an old value (a <i>stale closure</i>). A linter rule, <code>react-hooks/exhaustive-deps</code>, catches this in real projects.</div>
<div class="warn"><b>The infinite loop.</b> An effect with no dependency array that sets state runs, triggers a render, runs again, forever. If an effect fetches and stores the result, it needs <code>[]</code> or real dependencies.</div>

<h2>2. Cleanup</h2>
<p>If an effect starts something that keeps running (a timer, a listener, a connection), return a <b>cleanup function</b> that stops it. React calls it before the effect runs again and when the component disappears.</p>
<div data-example="clock"></div>
<table>
<tr><th>Setup</th><th>Cleanup</th></tr>
<tr><td><code>const id = setInterval(fn, ms)</code></td><td><code>clearInterval(id)</code></td></tr>
<tr><td><code>const id = setTimeout(fn, ms)</code></td><td><code>clearTimeout(id)</code></td></tr>
<tr><td><code>window.addEventListener("resize", onResize)</code></td><td><code>window.removeEventListener("resize", onResize)</code> (the <b>same</b> function)</td></tr>
<tr><td>start a request</td><td>ignore its result (section 5)</td></tr>
</table>
<p>Without cleanup, a closed modal still listens for keys, and a removed clock keeps ticking in the background, piling up a new timer every time it's shown.</p>
<div data-example="resize"></div>

<h3>Why does my effect run twice?</h3>
<p>In development, React's <code>&lt;StrictMode&gt;</code> mounts every component, unmounts it, and mounts it again. That runs your setup, cleanup, setup. It's a deliberate stress test: if your cleanup is correct you can't tell the difference; if it's missing, you'll see two timers or two listeners. The preview here uses StrictMode (like a Vite app); the challenge tests don't. Production builds never double-run.</p>

<h2>3. Fetching data</h2>
<p>A fetch needs three pieces of state: the <b>data</b>, whether it's <b>loading</b>, and any <b>error</b>. The store API in this playground (<code>import { fetchProducts } from "shopverse"</code>) returns promises that resolve after about 0.6 s, like a real server.</p>
<div data-example="fetch"></div>
<ul>
<li>You can't make the effect function itself <code>async</code> (it must return nothing or a cleanup function). Use <code>.then()</code>, or define an async function inside and call it.</li>
<li>Always handle the error case. A rejected promise with no <code>.catch</code> leaves the user staring at "Loading…" forever.</li>
</ul>
<div class="ts-note"><p>Type the data once: <code>const [products, setProducts] = useState&lt;Product[] | null&gt;(null)</code> and <code>useState&lt;string | null&gt;(null)</code> for the error message. In a <code>catch</code> the error is <code>unknown</code>; read the message with <code>err instanceof Error ? err.message : String(err)</code>.</p></div>

<h3>Refetch when an input changes</h3>
<p>Put the input in the dependency array. When the user picks another category, the effect runs again with the new value:</p>
<div data-example="refetch"></div>

<h2>4. Retrying</h2>
<p>To retry, give the effect a reason to run again: a counter in state that a <b>Try again</b> button increments, and that's listed as a dependency.</p>

<h2>5. Race conditions</h2>
<p>Requests don't always come back in the order you sent them. Type "n" then quickly "nova": if the slow "n" request finishes last, its results overwrite the correct ones. Every effect run should <b>ignore the result of an older run</b>. The cleanup function is the perfect place to mark it as stale:</p>
<div data-example="race"></div>
<p>Each run has its own <code>ignore</code> variable. When the query changes, React runs the previous run's cleanup, which sets <b>its</b> <code>ignore</code> to true, so its late response is dropped. The same trick stops a response from updating state after the component is gone. In real projects, fetching libraries such as TanStack Query handle this, plus caching, for you.</p>

<h2>6. You might not need an effect</h2>
<p>Effects are an escape hatch. Two common misuses:</p>
<ul>
<li><b>Derived data in an effect.</b> <code>useEffect(() =&gt; setTotal(price * qty), [price, qty])</code> renders once with a stale total, then again. Just compute it: <code>const total = price * qty</code>.</li>
<li><b>Event logic in an effect.</b> "When the user clicks Buy, send the order" is an <i>event</i>. Put it in the click handler. An effect like <code>useEffect(() =&gt; { if (submitted) placeOrder(items); }, [submitted, items])</code> sends a second order the moment <code>items</code> changes.</li>
</ul>
<div class="tip">Ask: "Does this code run <b>because the component is on screen</b>?" Then it's an effect. "Does it run <b>because the user did something</b>?" Then it's an event handler.</div>
`,
  examples: {
    title: `import { useEffect, useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = "Cart (" + count + ") | ShopVerse";
  }, [count]);

  return (
    <div className="p-6 space-y-3">
      <p>Look at this frame's document.title: Cart ({count}) | ShopVerse</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}`,
    clock: `import { useEffect, useState } from "react";

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);       // cleanup: stop the timer
  }, []);
  return <p className="font-mono text-2xl">{now.toLocaleTimeString()}</p>;
}

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div className="p-6 space-y-3">
      <button onClick={() => setShow(!show)} className="rounded border px-3 py-1">
        {show ? "Hide" : "Show"} clock
      </button>
      {show && <Clock />}
    </div>
  );
}`,
    resize: `import { useEffect, useState } from "react";

export default function App() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    function onResize() {
      setWidth(window.innerWidth);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return <p className="p-6">This preview is {width}px wide. Resize the window to see it change.</p>;
}`,
    fetch: `import { useEffect, useState } from "react";
import { fetchProducts, formatPrice } from "shopverse";

export default function App() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts({ category: "Audio" })
      .then((res) => setProducts(res.items))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p role="alert" className="p-6 text-red-600">{error}</p>;
  if (!products) return <p className="p-6 text-slate-500">Loading products...</p>;
  return (
    <ul className="p-6 space-y-1">
      {products.map((p) => (
        <li key={p.id} className="flex justify-between max-w-xs">
          <span>{p.name}</span><span className="font-medium">{formatPrice(p.price)}</span>
        </li>
      ))}
    </ul>
  );
}`,
    refetch: `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState("Phones");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    fetchProducts({ category }).then((res) => {
      if (!ignore) {
        setItems(res.items);
        setLoading(false);
      }
    });
    return () => { ignore = true; };
  }, [category]);           // runs again whenever category changes

  return (
    <div className="p-6 space-y-3">
      <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded border px-2 py-1">
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      {loading ? <p className="text-slate-500">Loading...</p> : (
        <ul className="list-disc pl-5">{items.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      )}
    </div>
  );
}`,
    race: `import { useEffect, useState } from "react";
import { searchProducts } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query) { setResults([]); return; }
    let ignore = false;
    searchProducts(query).then((items) => {
      if (!ignore) setResults(items);   // only the latest run may update state
    });
    return () => { ignore = true; };    // this run is now outdated
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..."
        className="rounded border px-3 py-2" />
      <ul className="list-disc pl-5">{results.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </div>
  );
}`,
  },
  challenges: [
    {
      id: "w6-01",
      title: "Cart count in the tab title",
      difficulty: 1,
      prompt: `<p>The page has a button <b>Add to cart</b> and shows <b>Items in cart: 0</b>. Keep the browser tab's title in sync with the count, in the format <b>Cart (0) | ShopVerse</b>, from the very first render.</p>`,
      hint: ["Use <code>useEffect</code> with <code>count</code> as a dependency.", "<code>document.title = \"Cart (\" + count + \") | ShopVerse\";</code>"],
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div className="p-6 space-y-3">
      <p>Items in cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
      },
      tests: `
test("sets the title on the first render", () => {
  document.title = "";
  render(<App />);
  expect(document.title).toBe("Cart (0) | ShopVerse");
});
test("updates the title when the count changes", async () => {
  document.title = "";
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(screen.getByText("Items in cart: 2")).toBeInTheDocument();
  expect(document.title).toBe("Cart (2) | ShopVerse");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = "Cart (" + count + ") | ShopVerse";
  }, [count]);

  return (
    <div className="p-6 space-y-3">
      <p>Items in cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";

export default function App() {
  const [count, setCount] = useState<number>(0);

  useEffect((): void => {
    document.title = \`Cart (\${count}) | ShopVerse\`;
  }, [count]);

  return (
    <div className="p-6 space-y-3">
      <p>Items in cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
          },
          note: "The tab title lives outside React, so keeping it in sync is exactly what effects are for. With <code>[count]</code>, it runs after the first render and after every change to the count.",
        },
        {
          label: "React 19: render a <title>",
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div className="p-6 space-y-3">
      <title>{"Cart (" + count + ") | ShopVerse"}</title>
      <p>Items in cart: {count}</p>
      <button onClick={() => setCount(count + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
        Add to cart
      </button>
    </div>
  );
}
`,
          },
          note: "Preview of World 12: React 19 lets you render <code>&lt;title&gt;</code> anywhere and moves it into the document head for you, no effect needed. Pass it a single string.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Items in cart: {count}</p>
      <button onClick={() => { setCount(count + 1); document.title = "Cart (" + (count + 1) + ") | ShopVerse"; }}>Add to cart</button>
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w6-02",
      title: "Load the categories once",
      difficulty: 2,
      prompt: `<p>When the page appears, load the categories with <code>fetchCategories()</code> from <code>"shopverse"</code>.</p>
<ul>
<li>While loading, show <b>Loading categories...</b></li>
<li>Then show a list with one <code>&lt;li&gt;</code> per category.</li>
<li>Fetch <b>exactly once</b>, not after every render.</li>
</ul>`,
      hint: ["State starts as <code>null</code>; render the loading text while it's null.", "<code>useEffect(() =&gt; { fetchCategories().then(setCategories); }, [])</code>: the empty array means once."],
      files: {
        "App.jsx": `import { useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState(null);

  if (!categories) return <p className="p-6 text-slate-500">Loading categories...</p>;
  return (
    <ul className="p-6 list-disc pl-10">
      {categories.map((c) => <li key={c}>{c}</li>)}
    </ul>
  );
}
`,
      },
      tests: `
test("shows the loading text first", () => {
  render(<App />);
  expect(screen.getByText("Loading categories...")).toBeInTheDocument();
});
test("shows all 8 categories", async () => {
  render(<App />);
  expect(await screen.findAllByRole("listitem")).toHaveLength(8);
  expect(screen.getByText("Audio")).toBeInTheDocument();
  expect(screen.queryByText("Loading categories...")).toBeNull();
});
test("fetches exactly once", async () => {
  render(<App />);
  await screen.findAllByRole("listitem");
  await sleep(150);
  expect(api.calls("fetchCategories")).toHaveLength(1);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  if (!categories) return <p className="p-6 text-slate-500">Loading categories...</p>;
  return (
    <ul className="p-6 list-disc pl-10">
      {categories.map((c) => <li key={c}>{c}</li>)}
    </ul>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState<string[] | null>(null);

  useEffect(() => {
    fetchCategories().then((list: string[]) => setCategories(list));
  }, []);

  if (!categories) return <p className="p-6 text-slate-500">Loading categories...</p>;
  return (
    <ul className="p-6 list-disc pl-10">
      {categories.map((c) => <li key={c}>{c}</li>)}
    </ul>
  );
}
`,
          },
          note: "<code>.then(setCategories)</code> passes the setter directly as the callback. The type <code>string[] | null</code> covers both \"not loaded yet\" and \"loaded\".",
        },
        {
          label: "async function inside the effect",
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      const list = await fetchCategories();
      if (!ignore) setCategories(list);
    }
    load();
    return () => { ignore = true; };
  }, []);

  if (!categories) return <p className="p-6 text-slate-500">Loading categories...</p>;
  return <ul className="p-6 list-disc pl-10">{categories.map((c) => <li key={c}>{c}</li>)}</ul>;
}
`,
          },
          note: "The effect itself can't be <code>async</code>, but it can define and call an async function. The <code>ignore</code> flag avoids setting state after the component is gone.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchCategories } from "shopverse";

export default function App() {
  const [categories, setCategories] = useState(null);
  useEffect(() => {
    fetchCategories().then(setCategories);
  });
  if (!categories) return <p>Loading categories...</p>;
  return <ul>{categories.map((c) => <li key={c}>{c}</li>)}</ul>;
}
`,
          },
        },
      ],
      explain: "The trap has no dependency array: each fetch stores a new array, which re-renders, which runs the effect again, which fetches again. It never stops.",
    },
    {
      id: "w6-03",
      title: "Deal countdown",
      difficulty: 2,
      prompt: `<p>Finish the exported <code>Countdown</code> component. It takes <code>seconds</code> (default 10) and <code>interval</code> (milliseconds per tick, default 1000).</p>
<ul>
<li>It shows <b>Deal ends in 10s</b>, counting down by one every <code>interval</code> ms.</li>
<li>At zero it shows <b>Deal ended</b> and stops.</li>
<li>Use <code>setInterval</code>, and <b>clear it</b> when the countdown ends or the component is removed.</li>
</ul>`,
      hint: ["Keep the remaining seconds in state, starting at <code>seconds</code>.", "In the effect: <code>const id = setInterval(() =&gt; setLeft((l) =&gt; l - 1), interval); return () =&gt; clearInterval(id);</code>", "Stop at zero: make <code>left === 0</code> a dependency and return early when it's true."],
      files: {
        "App.jsx": `import { useState } from "react";

export function Countdown({ seconds = 10, interval = 1000 }) {
  const [left, setLeft] = useState(seconds);
  return <p className="font-mono">Deal ends in {left}s</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <Countdown seconds={10} />
    </div>
  );
}
`,
      },
      tests: `
test("starts at the given number of seconds", () => {
  render(<mod.Countdown seconds={3} interval={1000} />);
  expect(screen.getByText("Deal ends in 3s")).toBeInTheDocument();
});
test("counts down and shows Deal ended", async () => {
  render(<mod.Countdown seconds={3} interval={20} />);
  expect(await screen.findByText("Deal ended", {}, { timeout: 2000 })).toBeInTheDocument();
});
test("stops at zero", async () => {
  render(<mod.Countdown seconds={2} interval={20} />);
  await screen.findByText("Deal ended", {}, { timeout: 2000 });
  await sleep(120);
  expect(screen.getByText("Deal ended")).toBeInTheDocument();
  expect(screen.queryByText(/-\\d/)).toBeNull();
});
test("clears the interval when removed", () => {
  const active = new Set();
  const targets = [globalThis, window].filter((t, i, a) => a.indexOf(t) === i);
  const saved = targets.map((t) => [t.setInterval, t.clearInterval]);
  targets.forEach((t, i) => {
    const [si, ci] = saved[i];
    t.setInterval = (f, ms, ...rest) => { const id = si.call(t, f, ms, ...rest); active.add(id); return id; };
    t.clearInterval = (id) => { active.delete(id); return ci.call(t, id); };
  });
  try {
    const { unmount } = render(<mod.Countdown seconds={5} interval={1000} />);
    unmount();
    expect(active.size).toBe(0);
  } finally {
    targets.forEach((t, i) => { t.setInterval = saved[i][0]; t.clearInterval = saved[i][1]; });
  }
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";

export function Countdown({ seconds = 10, interval = 1000 }) {
  const [left, setLeft] = useState(seconds);
  const done = left <= 0;

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setLeft((l) => l - 1), interval);
    return () => clearInterval(id);
  }, [done, interval]);

  if (done) return <p className="font-mono text-slate-500">Deal ended</p>;
  return <p className="font-mono text-red-600">Deal ends in {left}s</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <Countdown seconds={10} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";

type Props = { seconds?: number; interval?: number };

export function Countdown({ seconds = 10, interval = 1000 }: Props) {
  const [left, setLeft] = useState<number>(seconds);
  const done = left <= 0;

  useEffect(() => {
    if (done) return;
    const id: ReturnType<typeof setInterval> = setInterval(() => setLeft((l) => l - 1), interval);
    return () => clearInterval(id);
  }, [done, interval]);

  if (done) return <p className="font-mono text-slate-500">Deal ended</p>;
  return <p className="font-mono text-red-600">Deal ends in {left}s</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <Countdown seconds={10} />
    </div>
  );
}
`,
          },
          note: "The interval only depends on <code>done</code>, not on <code>left</code>, so it isn't recreated every second; the updater <code>(l) =&gt; l - 1</code> reads the latest value. When <code>done</code> flips to true, the cleanup clears the interval. <code>ReturnType&lt;typeof setInterval&gt;</code> is the portable timer-id type.",
        },
        {
          label: "one timeout per tick",
          files: {
            "App.jsx": `import { useEffect, useState } from "react";

export function Countdown({ seconds = 10, interval = 1000 }) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft(left - 1), interval);
    return () => clearTimeout(id);
  }, [left, interval]);

  return <p className="font-mono">{left > 0 ? "Deal ends in " + left + "s" : "Deal ended"}</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <Countdown seconds={10} />
    </div>
  );
}
`,
          },
          note: "Here the effect depends on <code>left</code>, so each tick schedules the next one with a fresh <code>setTimeout</code>. Simpler to reason about, at the cost of one timer per second.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";

export function Countdown({ seconds = 10, interval = 1000 }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), interval);
  }, [interval]);
  return <p>{left > 0 ? "Deal ends in " + left + "s" : "Deal ended"}</p>;
}

export default function App() {
  return <Countdown />;
}
`,
          },
        },
      ],
      explain: "The trap never clears its interval. It keeps firing after the deal ends and even after the component is gone, and in StrictMode you'd get two of them.",
    },
    {
      id: "w6-04",
      title: "Track the window width",
      difficulty: 2,
      prompt: `<p>Show <b>Window width: 1024px</b> using <code>window.innerWidth</code>, and keep it up to date by listening to the window's <code>resize</code> event. Remove the listener when the component is removed.</p>`,
      hint: ["Start the state with <code>window.innerWidth</code>.", "In an effect with <code>[]</code>: add a named handler, and return <code>() =&gt; window.removeEventListener(\"resize\", onResize)</code> with that <b>same</b> function."],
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
    },
    {
      id: "w6-05",
      title: "Close the cart with Escape",
      difficulty: 2,
      prompt: `<p>A button <b>Open cart</b> opens a panel with <code>role="dialog"</code> and <code>aria-label="Cart"</code>, containing the heading <b>Your cart</b> and a <b>Close</b> button. The Close button works already.</p>
<p>Make the <kbd>Escape</kbd> key close the panel too. Listen for <code>keydown</code> on <code>window</code> or <code>document</code>, but <b>only while the panel is open</b>: remove the listener when it closes.</p>`,
      hint: ["Put the listener in a <code>CartPanel</code> component that's only rendered while open, or in an effect that depends on <code>open</code>.", "<code>if (e.key === \"Escape\") onClose();</code>, and return a cleanup that removes the same handler."],
      files: {
        "App.jsx": `import { useState } from "react";

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded bg-blue-600 px-4 py-2 text-white">Open cart</button>
      {open && (
        <div role="dialog" aria-label="Cart" className="mt-4 w-72 rounded-xl border bg-white p-4 shadow-lg">
          <h2 className="font-semibold">Your cart</h2>
          <p className="text-sm text-slate-500">2 items</p>
          <button onClick={() => setOpen(false)} className="mt-3 rounded border px-3 py-1">Close</button>
        </div>
      )}
    </div>
  );
}
`,
      },
      tests: `
test("Open cart shows the panel and Close hides it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Open cart" }));
  expect(screen.getByRole("dialog", { name: "Cart" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("Escape closes the panel", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Open cart" }));
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("other keys do not close it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Open cart" }));
  await user.keyboard("a");
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});
test("the keydown listener is removed when the panel closes", async () => {
  const added = [], removed = [];
  const targets = [window, document];
  const saved = targets.map((t) => [t.addEventListener, t.removeEventListener]);
  targets.forEach((t, i) => {
    t.addEventListener = function (type, h, o) { if (type === "keydown") added.push(h); return saved[i][0].call(this, type, h, o); };
    t.removeEventListener = function (type, h, o) { if (type === "keydown") removed.push(h); return saved[i][1].call(this, type, h, o); };
  });
  try {
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Open cart" }));
    expect(added.length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(added.every((h) => removed.includes(h))).toBe(true);
  } finally {
    targets.forEach((t, i) => { t.addEventListener = saved[i][0]; t.removeEventListener = saved[i][1]; });
  }
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";

function CartPanel({ onClose }) {
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div role="dialog" aria-label="Cart" className="mt-4 w-72 rounded-xl border bg-white p-4 shadow-lg">
      <h2 className="font-semibold">Your cart</h2>
      <p className="text-sm text-slate-500">2 items</p>
      <button onClick={onClose} className="mt-3 rounded border px-3 py-1">Close</button>
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded bg-blue-600 px-4 py-2 text-white">Open cart</button>
      {open && <CartPanel onClose={() => setOpen(false)} />}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";

function CartPanel({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div role="dialog" aria-label="Cart" className="mt-4 w-72 rounded-xl border bg-white p-4 shadow-lg">
      <h2 className="font-semibold">Your cart</h2>
      <p className="text-sm text-slate-500">2 items</p>
      <button onClick={onClose} className="mt-3 rounded border px-3 py-1">Close</button>
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded bg-blue-600 px-4 py-2 text-white">Open cart</button>
      {open && <CartPanel onClose={() => setOpen(false)} />}
    </div>
  );
}
`,
          },
          note: "Moving the panel into its own component ties the listener to the panel's life: it's added when the panel mounts and removed when it unmounts. Note the type: a native listener receives a DOM <code>KeyboardEvent</code>, not React's <code>React.KeyboardEvent</code>.",
        },
        {
          label: "effect that depends on open",
          files: {
            "App.jsx": `import { useEffect, useState } from "react";

export default function App() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded bg-blue-600 px-4 py-2 text-white">Open cart</button>
      {open && (
        <div role="dialog" aria-label="Cart" className="mt-4 w-72 rounded-xl border bg-white p-4 shadow-lg">
          <h2 className="font-semibold">Your cart</h2>
          <p className="text-sm text-slate-500">2 items</p>
          <button onClick={() => setOpen(false)} className="mt-3 rounded border px-3 py-1">Close</button>
        </div>
      )}
    </div>
  );
}
`,
          },
          note: "Here one component keeps everything; the early <code>return</code> means no listener exists while the panel is closed, and changing <code>open</code> to false runs the cleanup.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";

export default function App() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }, []);
  return (
    <div>
      <button onClick={() => setOpen(true)}>Open cart</button>
      {open && (
        <div role="dialog" aria-label="Cart">
          <h2>Your cart</h2>
          <button onClick={() => setOpen(false)}>Close</button>
        </div>
      )}
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w6-06",
      title: "A product page",
      difficulty: 2,
      prompt: `<p>Finish the exported <code>ProductPage</code> component. It takes an <code>id</code> prop and loads that product with <code>fetchProduct(id)</code> from <code>"shopverse"</code>:</p>
<ul>
<li>while loading: <b>Loading...</b></li>
<li>loaded: an <code>&lt;h1&gt;</code> with the product name and its price via <code>formatPrice(price)</code>, e.g. <b>$699.00</b></li>
<li>failed: an element with <code>role="alert"</code> showing the error message (e.g. <b>Product 999 not found</b>)</li>
<li>when the <code>id</code> prop changes, load the new product</li>
</ul>`,
      hint: ["Three pieces of state: <code>product</code>, <code>error</code>, and whether it's loading (or treat <code>product === null</code> as loading).", "Put <code>id</code> in the dependency array so a new id triggers a new fetch.", "Reset the old product/error at the start of the effect so the previous one doesn't linger."],
      files: {
        "App.jsx": `import { useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

export function ProductPage({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);

  if (error) return <p role="alert" className="text-red-600">{error}</p>;
  if (!product) return <p className="text-slate-500">Loading...</p>;
  return (
    <article className="space-y-1">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-lg">{formatPrice(product.price)}</p>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductPage id={1} />
    </div>
  );
}
`,
      },
      tests: `
test("shows Loading... first", () => {
  render(<mod.ProductPage id={1} />);
  expect(screen.getByText("Loading...")).toBeInTheDocument();
});
test("shows the product name and price", async () => {
  render(<mod.ProductPage id={1} />);
  expect(await screen.findByRole("heading", { level: 1, name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByText("$699.00")).toBeInTheDocument();
});
test("shows an error for a missing product", async () => {
  render(<mod.ProductPage id={999} />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Product 999 not found");
});
test("loads the new product when the id changes", async () => {
  const { rerender } = render(<mod.ProductPage id={1} />);
  await screen.findByRole("heading", { name: "Nova X1 Smartphone" });
  rerender(<mod.ProductPage id={7} />);
  expect(await screen.findByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(api.calls("fetchProduct")).toHaveLength(2);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

export function ProductPage({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    setProduct(null);
    setError(null);
    fetchProduct(id)
      .then((p) => { if (!ignore) setProduct(p); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [id]);

  if (error) return <p role="alert" className="text-red-600">{error}</p>;
  if (!product) return <p className="text-slate-500">Loading...</p>;
  return (
    <article className="space-y-1">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-lg">{formatPrice(product.price)}</p>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductPage id={1} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

type Product = { id: number; name: string; price: number };

export function ProductPage({ id }: { id: number }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    setProduct(null);
    setError(null);
    fetchProduct(id)
      .then((p: Product) => { if (!ignore) setProduct(p); })
      .catch((err: unknown) => { if (!ignore) setError(err instanceof Error ? err.message : String(err)); });
    return () => { ignore = true; };
  }, [id]);

  if (error) return <p role="alert" className="text-red-600">{error}</p>;
  if (!product) return <p className="text-slate-500">Loading...</p>;
  return (
    <article className="space-y-1">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-lg">{formatPrice(product.price)}</p>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductPage id={1} />
    </div>
  );
}
`,
          },
          note: "<code>[id]</code> makes a new id trigger a new fetch, and resetting state at the start shows \"Loading...\" instead of the previous product. The <code>ignore</code> flag protects against an old response arriving late.",
        },
        {
          label: "key resets the component",
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

function ProductDetails({ id }) {
  const [state, setState] = useState({ status: "loading" });
  useEffect(() => {
    let ignore = false;
    fetchProduct(id).then(
      (product) => !ignore && setState({ status: "done", product }),
      (err) => !ignore && setState({ status: "error", message: err.message })
    );
    return () => { ignore = true; };
  }, [id]);

  if (state.status === "error") return <p role="alert" className="text-red-600">{state.message}</p>;
  if (state.status === "loading") return <p className="text-slate-500">Loading...</p>;
  return (
    <article>
      <h1 className="text-2xl font-bold">{state.product.name}</h1>
      <p>{formatPrice(state.product.price)}</p>
    </article>
  );
}

export function ProductPage({ id }) {
  return <ProductDetails key={id} id={id} />;
}

export default function App() {
  return <div className="p-6"><ProductPage id={1} /></div>;
}
`,
          },
          note: "Giving the inner component <code>key={id}</code> makes React throw away its state whenever the id changes, so no manual reset is needed. One <code>status</code> field also makes impossible combinations (loading <i>and</i> error) impossible.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchProduct, formatPrice } from "shopverse";

export function ProductPage({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    fetchProduct(id).then(setProduct).catch((e) => setError(e.message));
  }, []);
  if (error) return <p role="alert">{error}</p>;
  if (!product) return <p>Loading...</p>;
  return <article><h1>{product.name}</h1><p>{formatPrice(product.price)}</p></article>;
}

export default function App() {
  return <ProductPage id={1} />;
}
`,
          },
        },
      ],
      explain: "The trap uses <code>[]</code> even though the effect reads <code>id</code>, so it never notices a new id: a missing dependency.",
    },
    {
      id: "w6-07",
      title: "Loading, error and Try again",
      difficulty: 3,
      prompt: `<p>Load the Audio products with <code>fetchProducts({ category: "Audio" })</code> (the result's <code>items</code> are the products) and handle every state:</p>
<ul>
<li>loading: <b>Loading products...</b></li>
<li>success: one <code>&lt;li&gt;</code> per product name</li>
<li>failure: an element with <code>role="alert"</code> saying <b>Could not load products: Network error</b> (the error's message after the colon) and a button <b>Try again</b> that loads again</li>
</ul>`,
      hint: ["Keep a <code>reloadKey</code> number in state and list it as a dependency; Try again increments it.", "At the start of the effect set loading to true and clear the error."],
      files: {
        "App.jsx": `import { useState } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState(null);

  if (!items) return <p className="p-6 text-slate-500">Loading products...</p>;
  return (
    <ul className="p-6 list-disc pl-10">
      {items.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}
`,
      },
      tests: `
test("shows the loading text, then the four Audio products", async () => {
  render(<App />);
  expect(screen.getByText("Loading products...")).toBeInTheDocument();
  expect(await screen.findAllByRole("listitem")).toHaveLength(4);
  expect(screen.getByText("BassPro Headphones")).toBeInTheDocument();
});
test("asks the server for the Audio category", async () => {
  render(<App />);
  await screen.findAllByRole("listitem");
  expect(api.calls("fetchProducts")[0].args.category).toBe("Audio");
});
test("shows an error when the request fails", async () => {
  api.failNext("Network error");
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load products: Network error");
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});
test("Try again loads the products", async () => {
  api.failNext("Network error");
  render(<App />);
  await screen.findByRole("alert");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findAllByRole("listitem")).toHaveLength(4);
  expect(screen.queryByRole("alert")).toBeNull();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProducts({ category: "Audio" })
      .then((res) => { if (!ignore) setItems(res.items); })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [reloadKey]);

  if (loading) return <p className="p-6 text-slate-500">Loading products...</p>;
  if (error) {
    return (
      <div className="p-6 space-y-3">
        <p role="alert" className="text-red-600">Could not load products: {error}</p>
        <button onClick={() => setReloadKey((k) => k + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
          Try again
        </button>
      </div>
    );
  }
  return (
    <ul className="p-6 list-disc pl-10">
      {items.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";

type Product = { id: number; name: string };

export default function App() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    fetchProducts({ category: "Audio" })
      .then((res: { items: Product[] }) => { if (!ignore) setItems(res.items); })
      .catch((err: unknown) => { if (!ignore) setError(err instanceof Error ? err.message : String(err)); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [reloadKey]);

  if (loading) return <p className="p-6 text-slate-500">Loading products...</p>;
  if (error) {
    return (
      <div className="p-6 space-y-3">
        <p role="alert" className="text-red-600">Could not load products: {error}</p>
        <button onClick={() => setReloadKey((k) => k + 1)} className="rounded bg-blue-600 px-4 py-2 text-white">
          Try again
        </button>
      </div>
    );
  }
  return (
    <ul className="p-6 list-disc pl-10">
      {items.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}
`,
          },
          note: "<code>reloadKey</code> holds no meaningful data: it exists only to change, so that the effect runs again. <code>.finally</code> turns loading off on both success and failure.",
        },
        {
          label: "one status object",
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "shopverse";

export default function App() {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    let ignore = false;
    setState({ status: "loading" });
    fetchProducts({ category: "Audio" }).then(
      (res) => !ignore && setState({ status: "success", items: res.items }),
      (err) => !ignore && setState({ status: "error", message: err.message })
    );
    return () => { ignore = true; };
  }, [attempt]);

  if (state.status === "loading") return <p className="p-6">Loading products...</p>;
  if (state.status === "error") {
    return (
      <div className="p-6 space-y-2">
        <p role="alert" className="text-red-600">Could not load products: {state.message}</p>
        <button onClick={() => setAttempt(attempt + 1)} className="rounded border px-3 py-1">Try again</button>
      </div>
    );
  }
  return <ul className="p-6 list-disc pl-10">{state.items.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;
}
`,
          },
          note: "A single <code>status</code> field (<i>loading / success / error</i>) can't end up in a contradictory state such as loading with an error. TypeScript users model this as a discriminated union.",
        },
      ],
    },
    {
      id: "w6-08",
      title: "Refetch when the category changes",
      difficulty: 2,
      prompt: `<p>Show a <code>&lt;select&gt;</code> labelled <b>Category</b> with the option <b>All</b> followed by every name in <code>categories</code> (from <code>"shopverse"</code>). Whenever the choice changes, ask the server with <code>fetchProducts({ category })</code> (pass no category for All) and show the result's <code>total</code> as <b>24 products</b>.</p>
<p>Filter on the server, not by filtering a list in the browser.</p>`,
      hint: ["Put <code>category</code> in the dependency array.", "<code>fetchProducts(category === \"All\" ? {} : { category })</code>"],
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState("All");
  const [total, setTotal] = useState(null);

  useEffect(() => {
    fetchProducts({}).then((res) => setTotal(res.total));
  }, []);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="ml-2 rounded border px-2 py-1">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <p>{total === null ? "Loading..." : total + " products"}</p>
    </div>
  );
}
`,
      },
      tests: `
test("shows 24 products for All", async () => {
  render(<App />);
  expect(await screen.findByText("24 products")).toBeInTheDocument();
});
test("shows 4 products for Audio", async () => {
  render(<App />);
  await screen.findByText("24 products");
  await user.selectOptions(screen.getByLabelText("Category"), "Audio");
  expect(await screen.findByText("4 products")).toBeInTheDocument();
});
test("asks the server for the chosen category", async () => {
  render(<App />);
  await screen.findByText("24 products");
  await user.selectOptions(screen.getByLabelText("Category"), "Phones");
  await screen.findByText("3 products");
  const calls = api.calls("fetchProducts");
  expect(calls[calls.length - 1].args.category).toBe("Phones");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState("All");
  const [total, setTotal] = useState(null);

  useEffect(() => {
    let ignore = false;
    setTotal(null);
    fetchProducts(category === "All" ? {} : { category }).then((res) => {
      if (!ignore) setTotal(res.total);
    });
    return () => { ignore = true; };
  }, [category]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="ml-2 rounded border px-2 py-1">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <p>{total === null ? "Loading..." : total + " products"}</p>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState<string>("All");
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    let ignore = false;
    setTotal(null);
    fetchProducts(category === "All" ? {} : { category }).then((res: { total: number }) => {
      if (!ignore) setTotal(res.total);
    });
    return () => { ignore = true; };
  }, [category]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="ml-2 rounded border px-2 py-1">
          <option>All</option>
          {categories.map((c: string) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <p>{total === null ? "Loading..." : total + " products"}</p>
    </div>
  );
}
`,
          },
          note: "The fix is one word: <code>[category]</code> instead of <code>[]</code>. The <code>ignore</code> flag stops a slow \"All\" response from overwriting a quicker \"Audio\" one if the user switches fast.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts, categories } from "shopverse";

export default function App() {
  const [category, setCategory] = useState("All");
  const [all, setAll] = useState(null);
  useEffect(() => { fetchProducts({}).then((res) => setAll(res.items)); }, []);
  const total = all && (category === "All" ? all.length : all.filter((p) => p.category === category).length);
  return (
    <div>
      <label>Category
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <p>{total === null ? "Loading..." : total + " products"}</p>
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w6-09",
      title: "Fix the search race condition",
      difficulty: 3,
      prompt: `<p>This live search (input labelled <b>Search</b>, results as list items) has a bug: every keystroke starts a <code>searchProducts(query)</code> request, and when an older request finishes <b>after</b> a newer one, its stale results replace the right ones.</p>
<p>Fix it so the list always shows the results for the <b>current</b> text. An empty query shows no results and makes no request.</p>`,
      hint: ["In the effect, declare <code>let ignore = false;</code> and only set state <code>if (!ignore)</code>.", "Return a cleanup that sets <code>ignore = true</code>. React runs it before the next search starts."],
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { searchProducts } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    searchProducts(query).then((items) => setResults(items));
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <ul className="list-disc pl-5">
        {results.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
      },
      tests: `
test("shows results for the typed text", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search"), "buds");
  expect(await screen.findByText("AirBuds Wireless")).toBeInTheDocument();
});
test("an empty query shows nothing and makes no request", async () => {
  render(<App />);
  await sleep(60);
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  expect(api.calls("searchProducts")).toHaveLength(0);
});
test("a slow, outdated response does not overwrite the latest results", async () => {
  render(<App />);
  const input = screen.getByLabelText("Search");
  api.setDelay(200);
  await user.type(input, "n");
  api.setDelay(10);
  await user.type(input, "ova");
  await sleep(400);
  const names = screen.getAllByRole("listitem").map((li) => li.textContent);
  expect(names).toEqual(["Nova X1 Smartphone", "Nova X1 Pro"]);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { searchProducts } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    let ignore = false;
    searchProducts(query).then((items) => {
      if (!ignore) setResults(items);
    });
    return () => {
      ignore = true;
    };
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <ul className="list-disc pl-5">
        {results.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";
import { searchProducts } from "shopverse";

type Product = { id: number; name: string };

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    let ignore = false;
    searchProducts(query).then((items: Product[]) => {
      if (!ignore) setResults(items);
    });
    return () => {
      ignore = true;
    };
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <ul className="list-disc pl-5">
        {results.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`,
          },
          note: "Each effect run gets its own <code>ignore</code>. Typing a new letter runs the previous run's cleanup, so its late response is thrown away, no matter when it arrives.",
        },
        {
          label: "compare with the latest query",
          files: {
            "App.jsx": `import { useEffect, useRef, useState } from "react";
import { searchProducts } from "shopverse";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const latest = useRef("");

  useEffect(() => {
    latest.current = query;
    if (!query) {
      setResults([]);
      return;
    }
    searchProducts(query).then((items) => {
      if (latest.current === query) setResults(items);
    });
  }, [query]);

  return (
    <div className="p-6 space-y-3">
      <label className="block">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 rounded border px-2 py-1" />
      </label>
      <ul className="list-disc pl-5">{results.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </div>
  );
}
`,
          },
          note: "Preview of World 7: a ref remembers the newest query across renders, and a response is only used if it belongs to that query. The cleanup version is shorter and also covers unmounting.",
        },
      ],
      explain: "In the test, the request for \"n\" takes 200 ms while the requests for \"no\", \"nov\" and \"nova\" take 10 ms. Without a guard, the slow \"n\" results arrive last and replace the correct two Nova products with every product containing an n.",
    },
    {
      id: "w6-10",
      title: "You don't need an effect for that",
      difficulty: 2,
      prompt: `<p>This cart sends the order from an effect, and it has a nasty bug: after placing the order, clicking <b>Add one more</b> sends <b>a second order</b>.</p>
<p>Move the logic where it belongs. Clicking <b>Place order</b> calls <code>placeOrder(items)</code> exactly once, then shows <b>Order #2001 confirmed</b> with the returned <code>orderId</code>. Changing the cart afterwards must not place another order. Keep the line <b>AirBuds Wireless x 1</b> and the <b>Add one more</b> button.</p>`,
      hint: ["Sending an order is a response to a click, so it belongs in the click handler.", "<code>async function handlePlace() { const res = await placeOrder(items); setOrderId(res.orderId); }</code>, and delete the effect and the <code>submitted</code> state."],
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [items, setItems] = useState([{ id: 8, qty: 1 }]);
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    if (!submitted) return;
    placeOrder(items).then((res) => setOrderId(res.orderId));
  }, [submitted, items]);

  return (
    <div className="p-6 space-y-3">
      <p>AirBuds Wireless x {items[0].qty}</p>
      <button onClick={() => setItems([{ id: 8, qty: items[0].qty + 1 }])} className="rounded border px-3 py-1">
        Add one more
      </button>
      <button onClick={() => setSubmitted(true)} className="ml-2 rounded bg-blue-600 px-4 py-2 text-white">
        Place order
      </button>
      {orderId && <p className="text-green-700">Order #{orderId} confirmed</p>}
    </div>
  );
}
`,
      },
      tests: `
test("Place order sends the cart once and confirms it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(await screen.findByText(/Order #\\d+ confirmed/)).toBeInTheDocument();
  expect(api.calls("placeOrder")).toHaveLength(1);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 8, qty: 1 }]);
});
test("changing the cart afterwards does not send another order", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Place order" }));
  await screen.findByText(/Order #\\d+ confirmed/);
  await user.click(screen.getByRole("button", { name: "Add one more" }));
  expect(screen.getByText("AirBuds Wireless x 2")).toBeInTheDocument();
  await sleep(100);
  expect(api.calls("placeOrder")).toHaveLength(1);
});
test("nothing is sent before clicking", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add one more" }));
  await sleep(60);
  expect(api.calls("placeOrder")).toHaveLength(0);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useState } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [items, setItems] = useState([{ id: 8, qty: 1 }]);
  const [orderId, setOrderId] = useState(null);

  async function handlePlace() {
    const res = await placeOrder(items);
    setOrderId(res.orderId);
  }

  return (
    <div className="p-6 space-y-3">
      <p>AirBuds Wireless x {items[0].qty}</p>
      <button onClick={() => setItems([{ id: 8, qty: items[0].qty + 1 }])} className="rounded border px-3 py-1">
        Add one more
      </button>
      <button onClick={handlePlace} className="ml-2 rounded bg-blue-600 px-4 py-2 text-white">
        Place order
      </button>
      {orderId && <p className="text-green-700">Order #{orderId} confirmed</p>}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useState } from "react";
import { placeOrder } from "shopverse";

type Line = { id: number; qty: number };

export default function App() {
  const [items, setItems] = useState<Line[]>([{ id: 8, qty: 1 }]);
  const [orderId, setOrderId] = useState<number | null>(null);

  async function handlePlace(): Promise<void> {
    const res: { orderId: number; total: number } = await placeOrder(items);
    setOrderId(res.orderId);
  }

  return (
    <div className="p-6 space-y-3">
      <p>AirBuds Wireless x {items[0].qty}</p>
      <button onClick={() => setItems([{ id: 8, qty: items[0].qty + 1 }])} className="rounded border px-3 py-1">
        Add one more
      </button>
      <button onClick={handlePlace} className="ml-2 rounded bg-blue-600 px-4 py-2 text-white">
        Place order
      </button>
      {orderId && <p className="text-green-700">Order #{orderId} confirmed</p>}
    </div>
  );
}
`,
          },
          note: "Event handlers <i>can</i> be async. The order is sent because the user clicked, so the code lives in the click handler: one click, one order.",
        },
        {
          label: "with a sending state",
          files: {
            "App.jsx": `import { useState } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [items, setItems] = useState([{ id: 8, qty: 1 }]);
  const [orderId, setOrderId] = useState(null);
  const [sending, setSending] = useState(false);

  function handlePlace() {
    setSending(true);
    placeOrder(items)
      .then((res) => setOrderId(res.orderId))
      .finally(() => setSending(false));
  }

  return (
    <div className="p-6 space-y-3">
      <p>AirBuds Wireless x {items[0].qty}</p>
      <button onClick={() => setItems([{ id: 8, qty: items[0].qty + 1 }])} className="rounded border px-3 py-1">Add one more</button>
      <button onClick={handlePlace} disabled={sending} className="ml-2 rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        Place order
      </button>
      {orderId && <p className="text-green-700">Order #{orderId} confirmed</p>}
    </div>
  );
}
`,
          },
          note: "Disabling the button while the request is in flight also prevents double orders from impatient double-clicks.",
        },
      ],
    },
    {
      id: "w6-11",
      title: "BOSS: Product reviews browser",
      difficulty: 4,
      prompt: `<p>Build a reviews browser.</p>
<ul>
<li>Three buttons named <b>Nova X1 Smartphone</b>, <b>BassPro Headphones</b> and <b>AeroBook 14</b> (product ids 1, 7 and 4) pick a product. The selected one has <code>aria-pressed="true"</code>, the others <code>"false"</code>. Nova is selected at first.</li>
<li>Show the selected product's name in an <code>&lt;h2&gt;</code> (take it from <code>products</code>; no request needed).</li>
<li>Load its reviews with <code>fetchReviews(id)</code>. While loading show <b>Loading reviews...</b> and <b>never</b> the previous product's reviews. When loaded, show each review's <code>text</code> in an <code>&lt;li&gt;</code>.</li>
<li>If loading fails, show <code>role="alert"</code> with <b>Could not load reviews: </b> followed by the error message, and a <b>Try again</b> button.</li>
<li>Switching products quickly must never show reviews of a product that's no longer selected.</li>
</ul>`,
      hint: ["App holds <code>selectedId</code>. A <code>Reviews</code> component takes <code>productId</code> and does the fetching.", "In the effect: clear the old reviews, set loading, use an <code>ignore</code> flag, and list <code>[productId, attempt]</code> as dependencies.", "Alternatively render <code>&lt;Reviews key={selectedId} … /&gt;</code> so switching products starts with fresh state."],
      files: {
        "App.jsx": `import { useState } from "react";
import { products, fetchReviews } from "shopverse";

const IDS = [1, 7, 4];

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = products.find((p) => p.id === selectedId);

  return (
    <div className="p-6 space-y-4 max-w-lg">
      <div className="flex gap-2">
        {IDS.map((id) => (
          <button key={id} onClick={() => setSelectedId(id)} className="rounded border px-3 py-1 text-sm">
            {products.find((p) => p.id === id).name}
          </button>
        ))}
      </div>
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <p className="text-slate-500">Loading reviews...</p>
    </div>
  );
}
`,
      },
      tests: `
const pick = (name) => user.click(screen.getByRole("button", { name }));
test("Nova is selected and its reviews load", async () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Nova X1 Smartphone" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "BassPro Headphones" })).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Nova X1 Smartphone");
  expect(screen.getByText("Loading reviews...")).toBeInTheDocument();
  expect(await screen.findByText(/Best phone I have owned/)).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});
test("switching product loads its reviews", async () => {
  render(<App />);
  await screen.findByText(/Best phone I have owned/);
  await pick("BassPro Headphones");
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("BassPro Headphones");
  expect(screen.getByRole("button", { name: "BassPro Headphones" })).toHaveAttribute("aria-pressed", "true");
  expect(await screen.findByText(/Deep bass, comfy fit/)).toBeInTheDocument();
  expect(screen.queryByText(/Best phone I have owned/)).toBeNull();
});
test("old reviews disappear while the new ones load", async () => {
  render(<App />);
  await screen.findByText(/Best phone I have owned/);
  api.setDelay(150);
  await pick("BassPro Headphones");
  expect(screen.queryByText(/Best phone I have owned/)).toBeNull();
  expect(screen.getByText("Loading reviews...")).toBeInTheDocument();
  expect(await screen.findByText(/Deep bass, comfy fit/)).toBeInTheDocument();
});
test("quick switching never shows stale reviews", async () => {
  render(<App />);
  await screen.findByText(/Best phone I have owned/);
  api.setDelay(200);
  await pick("BassPro Headphones");
  api.setDelay(10);
  await pick("AeroBook 14");
  await sleep(400);
  expect(screen.getByText(/Fast and light/)).toBeInTheDocument();
  expect(screen.queryByText(/Deep bass, comfy fit/)).toBeNull();
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("AeroBook 14");
});
test("shows an error and retries", async () => {
  render(<App />);
  await screen.findByText(/Best phone I have owned/);
  api.failNext("Server down");
  await pick("BassPro Headphones");
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load reviews: Server down");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText(/Deep bass, comfy fit/)).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { products, fetchReviews } from "shopverse";

const IDS = [1, 7, 4];

function Reviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setReviews([]);
    setError(null);
    setLoading(true);
    fetchReviews(productId)
      .then((list) => { if (!ignore) setReviews(list); })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [productId, attempt]);

  if (loading) return <p className="text-slate-500">Loading reviews...</p>;
  if (error) {
    return (
      <div className="space-y-2">
        <p role="alert" className="text-red-600">Could not load reviews: {error}</p>
        <button onClick={() => setAttempt((a) => a + 1)} className="rounded bg-blue-600 px-3 py-1 text-white">Try again</button>
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-lg border p-3 text-sm">
          <span className="font-medium">{r.author}</span> ({r.rating}/5): {r.text}
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const product = products.find((p) => p.id === selectedId);

  return (
    <div className="p-6 space-y-4 max-w-lg">
      <div className="flex gap-2">
        {IDS.map((id) => (
          <button
            key={id}
            aria-pressed={id === selectedId}
            onClick={() => setSelectedId(id)}
            className={"rounded border px-3 py-1 text-sm " + (id === selectedId ? "border-blue-600 bg-blue-600 text-white" : "")}
          >
            {products.find((p) => p.id === id).name}
          </button>
        ))}
      </div>
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <Reviews productId={selectedId} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useState } from "react";
import { products, fetchReviews } from "shopverse";

type Product = { id: number; name: string };
type Review = { id: number; productId: number; author: string; rating: number; text: string };

const IDS = [1, 7, 4];

function Reviews({ productId }: { productId: number }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setReviews([]);
    setError(null);
    setLoading(true);
    fetchReviews(productId)
      .then((list: Review[]) => { if (!ignore) setReviews(list); })
      .catch((err: unknown) => { if (!ignore) setError(err instanceof Error ? err.message : String(err)); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [productId, attempt]);

  if (loading) return <p className="text-slate-500">Loading reviews...</p>;
  if (error) {
    return (
      <div className="space-y-2">
        <p role="alert" className="text-red-600">Could not load reviews: {error}</p>
        <button onClick={() => setAttempt((a) => a + 1)} className="rounded bg-blue-600 px-3 py-1 text-white">Try again</button>
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-lg border p-3 text-sm">
          <span className="font-medium">{r.author}</span> ({r.rating}/5): {r.text}
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState<number>(1);
  const product = products.find((p: Product) => p.id === selectedId) as Product;

  return (
    <div className="p-6 space-y-4 max-w-lg">
      <div className="flex gap-2">
        {IDS.map((id) => (
          <button
            key={id}
            aria-pressed={id === selectedId}
            onClick={() => setSelectedId(id)}
            className={"rounded border px-3 py-1 text-sm " + (id === selectedId ? "border-blue-600 bg-blue-600 text-white" : "")}
          >
            {(products.find((p: Product) => p.id === id) as Product).name}
          </button>
        ))}
      </div>
      <h2 className="text-xl font-semibold">{product.name}</h2>
      <Reviews productId={selectedId} />
    </div>
  );
}
`,
          },
          note: "Everything from this world in one place: the effect depends on <code>[productId, attempt]</code>, clears stale data at the start of each run, handles errors, and its cleanup flag throws away answers that arrive after the user moved on. <code>aria-pressed</code> tells assistive tech which toggle button is active.",
        },
        {
          label: "reset with key and a status object",
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { products, fetchReviews } from "shopverse";

const IDS = [1, 7, 4];

function Reviews({ productId }) {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setState({ status: "loading" });
    fetchReviews(productId).then(
      (list) => !ignore && setState({ status: "done", list }),
      (err) => !ignore && setState({ status: "error", message: err.message })
    );
    return () => { ignore = true; };
  }, [productId, attempt]);

  if (state.status === "loading") return <p>Loading reviews...</p>;
  if (state.status === "error") {
    return (
      <div>
        <p role="alert" className="text-red-600">Could not load reviews: {state.message}</p>
        <button onClick={() => setAttempt(attempt + 1)} className="rounded border px-3 py-1">Try again</button>
      </div>
    );
  }
  return <ul className="list-disc pl-5">{state.list.map((r) => <li key={r.id}>{r.text}</li>)}</ul>;
}

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  return (
    <div className="p-6 space-y-4">
      <div className="flex gap-2">
        {IDS.map((id) => (
          <button key={id} aria-pressed={id === selectedId} onClick={() => setSelectedId(id)} className="rounded border px-3 py-1 text-sm aria-pressed:bg-blue-600 aria-pressed:text-white">
            {products.find((p) => p.id === id).name}
          </button>
        ))}
      </div>
      <h2 className="text-xl font-semibold">{products.find((p) => p.id === selectedId).name}</h2>
      <Reviews key={selectedId} productId={selectedId} />
    </div>
  );
}
`,
          },
          note: "<code>key={selectedId}</code> gives each product a brand-new <code>Reviews</code> instance, so old state can't leak across products. Tailwind's <code>aria-pressed:</code> variant styles the selected button straight from the attribute.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useEffect, useState } from "react";
import { products, fetchReviews } from "shopverse";

const IDS = [1, 7, 4];

export default function App() {
  const [selectedId, setSelectedId] = useState(1);
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setError(null);
    fetchReviews(selectedId).then(setReviews).catch((e) => setError(e.message));
  }, [selectedId, attempt]);
  return (
    <div>
      {IDS.map((id) => (
        <button key={id} aria-pressed={id === selectedId} onClick={() => setSelectedId(id)}>{products.find((p) => p.id === id).name}</button>
      ))}
      <h2>{products.find((p) => p.id === selectedId).name}</h2>
      {error ? (
        <div><p role="alert">Could not load reviews: {error}</p><button onClick={() => setAttempt(attempt + 1)}>Try again</button></div>
      ) : !reviews ? <p>Loading reviews...</p> : <ul>{reviews.map((r) => <li key={r.id}>{r.text}</li>)}</ul>}
    </div>
  );
}
`,
          },
        },
      ],
      explain: "The trap forgets two things: it keeps showing the previous product's reviews while the next ones load, and it has no <code>ignore</code> flag, so a slow response for a product you already left can overwrite the right one.",
    },
  ],
});
