RQ.world({
  id: 7,
  title: "Refs & the DOM",
  icon: "crosshair",
  tagline: "Reach the real DOM (focus, select, scroll, measure) and keep values that shouldn't re-render.",
  keywords: ["useRef", "ref={…}", ".current", "focus()", "scrollIntoView", "ref callback", "ref as a prop", "useImperativeHandle"],
  lesson: `
<p>React normally owns the page: you describe the UI and React updates the DOM for you. Sometimes you need to step outside that model.
Examples are focusing an input, scrolling to a section, measuring an element, or remembering a timer id. <b>Refs</b> are React's escape hatch for those jobs.</p>

<h2>1. What a ref is</h2>
<p><code>useRef(initialValue)</code> returns a plain object, <code>{ current: initialValue }</code>. React gives you <b>the same object on every render</b>, so whatever you put in <code>.current</code> survives re-renders.</p>
<table>
<tr><th></th><th>State (<code>useState</code>)</th><th>Ref (<code>useRef</code>)</th></tr>
<tr><td>Survives re-renders</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Changing it re-renders the component</td><td><b>Yes</b></td><td><b>No</b></td></tr>
<tr><td>How you change it</td><td><code>setX(newValue)</code></td><td><code>ref.current = newValue</code> (a normal mutation)</td></tr>
<tr><td>Use it for</td><td>Anything shown on screen</td><td>DOM nodes, timer ids, counters you don't display, previous values</td></tr>
</table>
<div data-example="refVsState"></div>
<p>Click <b>Ref +1</b> a few times: nothing changes on screen, but the Console tab shows the count growing. Then click <b>State +1</b>: the component re-renders.</p>

<h2>2. Refs to DOM elements</h2>
<p>Pass a ref to a JSX element's <code>ref</code> attribute. After React creates the element, it puts the real DOM node in <code>ref.current</code>, and it sets it back to <code>null</code> when the element is removed.</p>
<div data-example="focus"></div>
<ul>
<li>Create the ref with <code>useRef(null)</code>: there's no DOM node during the first render yet.</li>
<li>Use the node in <b>event handlers</b> or <b>effects</b>, never while rendering: during render the DOM may not exist or may be out of date.</li>
<li>DOM methods you'll use most: <code>focus()</code>, <code>blur()</code>, <code>select()</code>, <code>scrollIntoView()</code>, <code>getBoundingClientRect()</code>, and <code>play()</code> / <code>pause()</code> on media.</li>
</ul>

<h3>Focus when the component appears</h3>
<p>To act on the DOM right after it appears, use an effect (World 6). Effects run after React has updated the page, so <code>ref.current</code> is set.</p>
<div data-example="autofocus"></div>
<div class="tip">For a simple "focus this on mount", the <code>autoFocus</code> attribute does the same: <code>&lt;input autoFocus /&gt;</code>. The ref + effect version is the general tool, and it also works for focusing later in response to something.</div>

<h3>Select text and scroll</h3>
<div data-example="selectScroll"></div>

<h3>Measuring an element</h3>
<p>Size and position only exist after the browser lays the page out. Read them in an effect, or in <code>useLayoutEffect</code> when the measurement decides what to render before the user sees the screen (for example, positioning a tooltip).</p>
<div data-example="measure"></div>

<h2>3. Values that shouldn't re-render: timer ids, counters</h2>
<p>A timer id is needed later (to stop the timer) but is never shown on screen, so it's a perfect fit for a ref.</p>
<div data-example="timer"></div>
<div class="warn"><b>Why not a normal variable?</b> <code>let id;</code> inside the component is re-created as <code>undefined</code> on every render. If anything re-renders between Start and Stop, the id is lost and the timer can never be stopped. Variables outside the component are shared by every copy of the component. A ref belongs to one component instance and survives renders.</div>
<div class="warn"><b>Clean up.</b> If a component that started a timer is removed, the timer keeps running. Clear it in an effect cleanup: <code>useEffect(() =&gt; () =&gt; clearInterval(idRef.current), [])</code>.</div>

<h2>4. Ref callbacks</h2>
<p>Instead of a ref object, <code>ref</code> can take a <b>function</b>. React calls it with the DOM node when the element appears. In React 19 the function can return a <b>cleanup</b> function, which runs when the element is removed.</p>
<div data-example="callbackRef"></div>
<p>Use a callback when you need to react to the node itself: measure it as soon as it exists, attach an observer, or keep refs to a <i>list</i> of items (a <code>Map</code> of id → node).</p>

<h2>5. Passing a ref to your own component</h2>
<p>In <b>React 19</b>, <code>ref</code> is an ordinary prop for function components. Accept it and pass it on to the element that should receive it:</p>
<div data-example="refProp"></div>
<div class="info"><b>Older code: forwardRef.</b> Before React 19 a component couldn't receive <code>ref</code> as a prop, so it was wrapped: <code>const SearchInput = forwardRef(function SearchInput(props, ref) { … })</code>. You'll see this a lot in existing projects and libraries. It still works, but new code doesn't need it.</div>

<h3>useImperativeHandle: expose a small API instead of the DOM node</h3>
<p>Sometimes a parent shouldn't get the whole DOM node, only a couple of actions. <code>useImperativeHandle(ref, () =&gt; ({ … }))</code> decides what <code>ref.current</code> will be.</p>
<div data-example="imperative"></div>
<div class="tip">Reach for this rarely. Most of the time, props such as <code>isOpen</code> or <code>selectedIndex</code> are clearer than calling methods on a child.</div>

<h2>6. Rules and common mistakes</h2>
<ul>
<li><b>Don't read or write <code>ref.current</code> during render</b> (in the component body or the JSX). The value isn't tracked, so the screen won't update, and render must stay pure. Do it in event handlers and effects. (One exception: lazily initialising a ref the first time, <code>if (ref.current === null) ref.current = createThing()</code>.)</li>
<li><b>If it's shown on screen, it's state.</b> A ref that changes what you see won't update the screen.</li>
<li><b>Don't manipulate DOM that React manages</b>, for example removing children React rendered. Stick to focus, scroll, measure and media, or use refs on elements React leaves empty (for maps, charts and similar widgets).</li>
<li>Refs are an escape hatch. If you can describe something with props and state, do that instead.</li>
</ul>

<div class="ts-note"><p>Give DOM refs the element type and <code>null</code> as the start value: <code>const inputRef = useRef&lt;HTMLInputElement&gt;(null)</code>. <code>inputRef.current</code> is then <code>HTMLInputElement | null</code>, so write <code>inputRef.current?.focus()</code>.
For timers: <code>useRef&lt;ReturnType&lt;typeof setInterval&gt; | null&gt;(null)</code> (or <code>number | null</code> with <code>window.setInterval</code>).
A component that accepts a ref types it as a prop: <code>{ ref?: Ref&lt;HTMLInputElement&gt; }</code> (import the <code>Ref</code> type from <code>"react"</code>). With <code>useImperativeHandle</code>, describe the exposed API: <code>type GalleryHandle = { next(): void }</code> and <code>ref?: Ref&lt;GalleryHandle&gt;</code>.</p></div>
`,
  examples: {
    refVsState: `import { useRef, useState } from "react";

export default function App() {
  const clicksRef = useRef(0);
  const [stateClicks, setStateClicks] = useState(0);

  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        <button
          className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white"
          onClick={() => setStateClicks(stateClicks + 1)}
        >
          State +1
        </button>
        <button
          className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium"
          onClick={() => {
            clicksRef.current += 1;
            console.log("ref clicks:", clicksRef.current);
          }}
        >
          Ref +1
        </button>
      </div>
      <p>State clicks: {stateClicks}</p>
    </div>
  );
}`,
    focus: `import { useRef } from "react";

export default function App() {
  const inputRef = useRef(null);

  return (
    <div className="flex gap-2 p-6">
      <input
        ref={inputRef}
        placeholder="Search products"
        className="rounded-lg border border-slate-300 px-3 py-2"
      />
      <button
        onClick={() => inputRef.current.focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus search
      </button>
    </div>
  );
}`,
    autofocus: `import { useEffect, useRef } from "react";

export default function App() {
  const emailRef = useRef(null);

  useEffect(() => {
    emailRef.current.focus(); // runs once, after the input exists
  }, []);

  return (
    <form className="max-w-sm space-y-2 p-6">
      <label className="block text-sm font-medium">
        Email
        <input ref={emailRef} type="email" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>
    </form>
  );
}`,
    selectScroll: `import { useRef } from "react";

export default function App() {
  const codeRef = useRef(null);
  const faqRef = useRef(null);

  return (
    <div className="space-y-4 p-6">
      <div className="flex gap-2">
        <input ref={codeRef} readOnly value="SUMMER15" className="rounded-lg border border-slate-300 px-3 py-2 font-mono" />
        <button
          onClick={() => { codeRef.current.focus(); codeRef.current.select(); }}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          Select code
        </button>
        <button
          onClick={() => faqRef.current.scrollIntoView({ behavior: "smooth" })}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          Go to FAQ
        </button>
      </div>
      <div className="h-96 rounded-lg bg-slate-100 p-4 text-slate-500">A long page...</div>
      <section ref={faqRef} className="rounded-lg bg-blue-50 p-4">
        <h2 className="font-semibold">FAQ</h2>
        <p>Delivery takes 2 to 5 days.</p>
      </section>
    </div>
  );
}`,
    measure: `import { useLayoutEffect, useRef, useState } from "react";

export default function App() {
  const boxRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const rect = boxRef.current.getBoundingClientRect();
    setSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
  }, []);

  return (
    <div className="p-6">
      <div ref={boxRef} className="w-64 rounded-xl bg-blue-600 p-6 text-white">
        Product banner
      </div>
      <p className="mt-2 text-sm text-slate-500">
        The banner is {size.width} x {size.height} pixels.
      </p>
    </div>
  );
}`,
    timer: `import { useEffect, useRef, useState } from "react";

export default function App() {
  const [seconds, setSeconds] = useState(0);
  const idRef = useRef(null);

  function start() {
    if (idRef.current !== null) return; // already running
    idRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }
  function stop() {
    clearInterval(idRef.current);
    idRef.current = null;
  }

  useEffect(() => stop, []); // stop the timer if the component is removed

  return (
    <div className="space-y-3 p-6">
      <p className="text-3xl font-bold tabular-nums">{seconds}s</p>
      <div className="flex gap-2">
        <button onClick={start} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Start</button>
        <button onClick={stop} className="rounded-lg border border-slate-300 px-3 py-1.5">Stop</button>
      </div>
    </div>
  );
}`,
    callbackRef: `import { useState } from "react";

export default function App() {
  const [width, setWidth] = useState(null);

  return (
    <div className="p-6">
      <p
        ref={(node) => {
          if (node) setWidth(Math.round(node.getBoundingClientRect().width));
          return () => console.log("paragraph removed");
        }}
        className="inline-block rounded-lg bg-slate-100 px-4 py-2"
      >
        Free shipping on orders over $50
      </p>
      <p className="mt-2 text-sm text-slate-500">Measured width: {width} px</p>
    </div>
  );
}`,
    refProp: `import { useRef } from "react";

// React 19: "ref" arrives like any other prop
function SearchInput({ label, ref }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input ref={ref} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}

export default function App() {
  const searchRef = useRef(null);
  return (
    <div className="flex items-end gap-2 p-6">
      <SearchInput label="Search products" ref={searchRef} />
      <button
        onClick={() => searchRef.current.focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus
      </button>
    </div>
  );
}`,
    imperative: `import { useImperativeHandle, useRef, useState } from "react";

function Counter({ ref }) {
  const [count, setCount] = useState(0);
  useImperativeHandle(ref, () => ({
    reset: () => setCount(0),
  }), []);
  return (
    <button onClick={() => setCount(count + 1)} className="rounded-lg border border-slate-300 px-3 py-1.5">
      Clicked {count} times
    </button>
  );
}

export default function App() {
  const counterRef = useRef(null);
  return (
    <div className="flex gap-2 p-6">
      <Counter ref={counterRef} />
      <button onClick={() => counterRef.current.reset()} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
        Reset from parent
      </button>
    </div>
  );
}`,
  },
  challenges: [
    {
      id: "w7-01",
      title: "Focus the search box",
      difficulty: 1,
      prompt: `<p>The ShopVerse header has a search input (label <b>Search products</b>) and a button <b>Focus search</b>. Make the button move the keyboard focus into the input.</p>`,
      hint: ["Create a ref with <code>useRef(null)</code> and attach it: <code>&lt;input ref={searchRef} … /&gt;</code>.", "In the button's <code>onClick</code>, call <code>searchRef.current.focus()</code>."],
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <input
        aria-label="Search products"
        placeholder="Search products"
        className="w-64 rounded-lg border border-slate-300 px-3 py-2"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">
        Focus search
      </button>
    </div>
  );
}
`,
      },
      tests: `
test("the input starts without focus", () => {
  render(<App />);
  expect(screen.getByLabelText("Search products")).not.toHaveFocus();
});
test("clicking Focus search focuses the input", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Focus search" }));
  expect(screen.getByLabelText("Search products")).toHaveFocus();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useRef } from "react";

export default function App() {
  const searchRef = useRef(null);

  return (
    <div className="flex gap-2 p-6">
      <input
        ref={searchRef}
        aria-label="Search products"
        placeholder="Search products"
        className="w-64 rounded-lg border border-slate-300 px-3 py-2"
      />
      <button
        onClick={() => searchRef.current.focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus search
      </button>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useRef } from "react";

export default function App() {
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex gap-2 p-6">
      <input
        ref={searchRef}
        aria-label="Search products"
        placeholder="Search products"
        className="w-64 rounded-lg border border-slate-300 px-3 py-2"
      />
      <button
        onClick={() => searchRef.current?.focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus search
      </button>
    </div>
  );
}
`,
          },
          note: "<code>searchRef.current</code> is the real <code>&lt;input&gt;</code> element, so any DOM method works on it. In TypeScript it may be <code>null</code>, hence <code>?.</code>.",
        },
        {
          label: "document.getElementById (avoid)",
          files: {
            "App.jsx": `export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <input
        id="search"
        aria-label="Search products"
        placeholder="Search products"
        className="w-64 rounded-lg border border-slate-300 px-3 py-2"
      />
      <button
        onClick={() => document.getElementById("search").focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus search
      </button>
    </div>
  );
}
`,
          },
          note: "Looking the element up with <code>document.getElementById</code> also works, but avoid it in React: ids must be unique on the whole page, so the component breaks if it's rendered twice. A ref always points to <i>this</i> component's input.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <input autoFocus aria-label="Search products" />
      <button>Focus search</button>
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w7-02",
      title: "Ready to type",
      difficulty: 1,
      prompt: `<p>On the checkout page, the <b>Coupon code</b> input should already have focus when the page appears, so customers can start typing right away.</p>`,
      hint: ["Attach a ref to the input.", "Call <code>focus()</code> inside <code>useEffect(() =&gt; { … }, [])</code>: effects run after the input exists."],
      files: {
        "App.jsx": `export default function App() {
  return (
    <form className="flex gap-2 p-6">
      <input
        aria-label="Coupon code"
        placeholder="Coupon code"
        className="rounded-lg border border-slate-300 px-3 py-2 uppercase"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">Apply</button>
    </form>
  );
}
`,
      },
      tests: `
test("the coupon input has focus as soon as the page renders", () => {
  render(<App />);
  expect(screen.getByLabelText("Coupon code")).toHaveFocus();
});
test("the Apply button is still there", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument();
});`,
      solutions: [
        {
          label: "ref + effect",
          files: {
            "App.jsx": `import { useEffect, useRef } from "react";

export default function App() {
  const couponRef = useRef(null);

  useEffect(() => {
    couponRef.current.focus();
  }, []);

  return (
    <form className="flex gap-2 p-6">
      <input
        ref={couponRef}
        aria-label="Coupon code"
        placeholder="Coupon code"
        className="rounded-lg border border-slate-300 px-3 py-2 uppercase"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">Apply</button>
    </form>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useRef } from "react";

export default function App() {
  const couponRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    couponRef.current?.focus();
  }, []);

  return (
    <form className="flex gap-2 p-6">
      <input
        ref={couponRef}
        aria-label="Coupon code"
        placeholder="Coupon code"
        className="rounded-lg border border-slate-300 px-3 py-2 uppercase"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">Apply</button>
    </form>
  );
}
`,
          },
          note: "The empty dependency array runs the effect once, right after the first render.",
        },
        {
          label: "autoFocus attribute",
          files: {
            "App.jsx": `export default function App() {
  return (
    <form className="flex gap-2 p-6">
      <input
        autoFocus
        aria-label="Coupon code"
        placeholder="Coupon code"
        className="rounded-lg border border-slate-300 px-3 py-2 uppercase"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">Apply</button>
    </form>
  );
}
`,
          },
          note: "React handles <code>autoFocus</code> itself and focuses the element when it's added to the page. It's the shortest option for focus-on-mount. The ref + effect version also works for focusing later, for example when a dialog opens.",
        },
      ],
    },
    {
      id: "w7-03",
      title: "Select the coupon",
      difficulty: 2,
      prompt: `<p>The order confirmation shows a read-only input labelled <b>Your coupon</b> with the value <code>WELCOME10</code>. Clicking the button <b>Select code</b> should:</p>
<ul><li>focus the input and select all of its text (so the customer can press Ctrl+C), and</li>
<li>show the text <b>Press Ctrl+C to copy</b> below it (it isn't shown before the click).</li></ul>`,
      hint: ["Call <code>focus()</code> and then <code>select()</code> on the input's ref.", "The hint text is shown on screen, so it belongs in <b>state</b>, not in a ref."],
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="space-y-2 p-6">
      <div className="flex gap-2">
        <input
          readOnly
          aria-label="Your coupon"
          value="WELCOME10"
          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
        />
        <button className="rounded-lg border border-slate-300 px-3 py-2">Select code</button>
      </div>
    </div>
  );
}
`,
      },
      tests: `
test("the copy hint is hidden at first", () => {
  render(<App />);
  expect(screen.queryByText("Press Ctrl+C to copy")).toBeNull();
});
test("Select code focuses the input", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Select code" }));
  expect(screen.getByLabelText("Your coupon")).toHaveFocus();
});
test("Select code selects the whole code", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Select code" }));
  const input = screen.getByLabelText("Your coupon");
  expect(input.selectionStart).toBe(0);
  expect(input.selectionEnd).toBe("WELCOME10".length);
});
test("the copy hint appears after the click", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Select code" }));
  expect(screen.getByText("Press Ctrl+C to copy")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useRef, useState } from "react";

export default function App() {
  const codeRef = useRef(null);
  const [selected, setSelected] = useState(false);

  function selectCode() {
    codeRef.current.focus();
    codeRef.current.select();
    setSelected(true);
  }

  return (
    <div className="space-y-2 p-6">
      <div className="flex gap-2">
        <input
          ref={codeRef}
          readOnly
          aria-label="Your coupon"
          value="WELCOME10"
          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
        />
        <button onClick={selectCode} className="rounded-lg border border-slate-300 px-3 py-2">
          Select code
        </button>
      </div>
      {selected && <p className="text-sm text-slate-500">Press Ctrl+C to copy</p>}
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useRef, useState } from "react";

export default function App() {
  const codeRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState(false);

  function selectCode() {
    codeRef.current?.focus();
    codeRef.current?.select();
    setSelected(true);
  }

  return (
    <div className="space-y-2 p-6">
      <div className="flex gap-2">
        <input
          ref={codeRef}
          readOnly
          aria-label="Your coupon"
          value="WELCOME10"
          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
        />
        <button onClick={selectCode} className="rounded-lg border border-slate-300 px-3 py-2">
          Select code
        </button>
      </div>
      {selected && <p className="text-sm text-slate-500">Press Ctrl+C to copy</p>}
    </div>
  );
}
`,
          },
          note: "Two kinds of memory side by side: the ref reaches the DOM node, and state holds what's displayed.",
        },
        {
          label: "setSelectionRange",
          files: {
            "App.jsx": `import { useRef, useState } from "react";

export default function App() {
  const codeRef = useRef(null);
  const [selected, setSelected] = useState(false);

  return (
    <div className="space-y-2 p-6">
      <div className="flex gap-2">
        <input
          ref={codeRef}
          readOnly
          aria-label="Your coupon"
          value="WELCOME10"
          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
        />
        <button
          onClick={() => {
            const input = codeRef.current;
            input.focus();
            input.setSelectionRange(0, input.value.length);
            setSelected(true);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          Select code
        </button>
      </div>
      {selected ? <p className="text-sm text-slate-500">Press Ctrl+C to copy</p> : null}
    </div>
  );
}
`,
          },
          note: "<code>setSelectionRange(start, end)</code> can select just part of the text. <code>select()</code> is the shortcut for \"everything\".",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useRef } from "react";

export default function App() {
  const codeRef = useRef(null);
  const shown = useRef(false);
  return (
    <div className="space-y-2 p-6">
      <input ref={codeRef} readOnly aria-label="Your coupon" value="WELCOME10" />
      <button onClick={() => { codeRef.current.focus(); codeRef.current.select(); shown.current = true; }}>Select code</button>
      {shown.current && <p>Press Ctrl+C to copy</p>}
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w7-04",
      title: "Jump to reviews",
      difficulty: 2,
      prompt: `<p>Product pages are long. Add a button <b>Jump to reviews</b> at the top that smoothly scrolls the reviews <code>&lt;section&gt;</code> into view: call <code>scrollIntoView({ behavior: "smooth" })</code> on the <b>section element</b> (the one containing the <b>Reviews</b> heading).</p>
<p>The scroll must only happen when the button is clicked, not when the page renders.</p>`,
      hint: ["Put the ref on the <code>&lt;section&gt;</code>, not on the heading.", "<code>reviewsRef.current.scrollIntoView({ behavior: \"smooth\" })</code>"],
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="space-y-6 p-6">
      <button className="rounded-lg border border-slate-300 px-3 py-2">Jump to reviews</button>

      <article className="space-y-2">
        <h1 className="text-2xl font-bold">BassPro Headphones</h1>
        <p className="h-96 text-slate-600">Deep bass, 30 hours of battery and a foldable design.</p>
      </article>

      <section className="rounded-xl bg-slate-50 p-4">
        <h2 className="font-semibold">Reviews</h2>
        <p>Deep bass, comfy fit. (5 stars)</p>
        <p>Good but a bit heavy. (3 stars)</p>
      </section>
    </div>
  );
}
`,
      },
      tests: `
async function withScrollSpy(run) {
  const calls = [];
  const proto = HTMLElement.prototype;
  const had = Object.prototype.hasOwnProperty.call(proto, "scrollIntoView");
  const orig = proto.scrollIntoView;
  proto.scrollIntoView = function (options) { calls.push({ el: this, options }); };
  try { await run(calls); }
  finally { if (had) proto.scrollIntoView = orig; else delete proto.scrollIntoView; }
}
test("nothing scrolls before the click", async () => {
  await withScrollSpy(async (calls) => {
    render(<App />);
    expect(calls).toHaveLength(0);
  });
});
test("clicking the button scrolls the reviews section", async () => {
  await withScrollSpy(async (calls) => {
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Jump to reviews" }));
    const section = screen.getByRole("heading", { name: "Reviews" }).closest("section");
    expect(calls).toHaveLength(1);
    expect(calls[0].el).toBe(section);
  });
});
test("the scroll is smooth", async () => {
  await withScrollSpy(async (calls) => {
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Jump to reviews" }));
    expect(calls[0] && calls[0].options).toEqual({ behavior: "smooth" });
  });
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useRef } from "react";

export default function App() {
  const reviewsRef = useRef(null);

  return (
    <div className="space-y-6 p-6">
      <button
        onClick={() => reviewsRef.current.scrollIntoView({ behavior: "smooth" })}
        className="rounded-lg border border-slate-300 px-3 py-2"
      >
        Jump to reviews
      </button>

      <article className="space-y-2">
        <h1 className="text-2xl font-bold">BassPro Headphones</h1>
        <p className="h-96 text-slate-600">Deep bass, 30 hours of battery and a foldable design.</p>
      </article>

      <section ref={reviewsRef} className="rounded-xl bg-slate-50 p-4">
        <h2 className="font-semibold">Reviews</h2>
        <p>Deep bass, comfy fit. (5 stars)</p>
        <p>Good but a bit heavy. (3 stars)</p>
      </section>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useRef } from "react";

export default function App() {
  const reviewsRef = useRef<HTMLElement>(null);

  return (
    <div className="space-y-6 p-6">
      <button
        onClick={() => reviewsRef.current?.scrollIntoView({ behavior: "smooth" })}
        className="rounded-lg border border-slate-300 px-3 py-2"
      >
        Jump to reviews
      </button>

      <article className="space-y-2">
        <h1 className="text-2xl font-bold">BassPro Headphones</h1>
        <p className="h-96 text-slate-600">Deep bass, 30 hours of battery and a foldable design.</p>
      </article>

      <section ref={reviewsRef} className="rounded-xl bg-slate-50 p-4">
        <h2 className="font-semibold">Reviews</h2>
        <p>Deep bass, comfy fit. (5 stars)</p>
        <p>Good but a bit heavy. (3 stars)</p>
      </section>
    </div>
  );
}
`,
          },
          note: "A <code>&lt;section&gt;</code> is an <code>HTMLElement</code> (there's no special <code>HTMLSectionElement</code> type).",
        },
        {
          label: "a named handler",
          files: {
            "App.jsx": `import { useRef } from "react";

export default function App() {
  const reviewsRef = useRef(null);

  function jump(e) {
    e.preventDefault();
    reviewsRef.current.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="space-y-6 p-6">
      <button type="button" onClick={jump} className="rounded-lg border border-slate-300 px-3 py-2">
        Jump to reviews
      </button>

      <article className="space-y-2">
        <h1 className="text-2xl font-bold">BassPro Headphones</h1>
        <p className="h-96 text-slate-600">Deep bass, 30 hours of battery and a foldable design.</p>
      </article>

      <section id="reviews" ref={reviewsRef} className="scroll-mt-4 rounded-xl bg-slate-50 p-4">
        <h2 className="font-semibold">Reviews</h2>
        <p>Deep bass, comfy fit. (5 stars)</p>
        <p>Good but a bit heavy. (3 stars)</p>
      </section>
    </div>
  );
}
`,
          },
          note: "Without JavaScript, <code>&lt;a href=\"#reviews\"&gt;</code> plus the CSS rule <code>scroll-behavior: smooth</code> (Tailwind: <code>scroll-smooth</code> on <code>&lt;html&gt;</code>) gives a similar result. The ref version works anywhere, even inside scrollable panels and without ids.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useRef } from "react";

export default function App() {
  const headingRef = useRef(null);
  return (
    <div className="space-y-6 p-6">
      <button onClick={() => headingRef.current.scrollIntoView({ behavior: "smooth" })}>Jump to reviews</button>
      <section>
        <h2 ref={headingRef}>Reviews</h2>
      </section>
    </div>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w7-05",
      title: "Count hovers quietly",
      difficulty: 2,
      prompt: `<p>Analytics wants to know how many times a customer hovered over a product tile before buying. <code>ProductTile</code> (in the starter) counts mouse-enters on its <code>&lt;article&gt;</code> and passes the count to <code>onBuy(count)</code> when <b>Buy</b> is clicked.</p>
<p>It works, but it stores the count in <b>state</b>, so every hover re-renders the tile even though the count is never shown. Change it so hovering <b>doesn't re-render</b> the tile, while <code>onBuy</code> still receives the correct count.</p>
<p>Keep the <code>onRender?.()</code> line at the top: the tests use it to count renders.</p>`,
      hint: ["A value that is remembered but never displayed is what <code>useRef</code> is for.", "<code>hoversRef.current += 1</code> in the handler, and <code>onBuy(hoversRef.current)</code>."],
      files: {
        "App.jsx": `import { useState } from "react";

export function ProductTile({ name, onBuy, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const [hovers, setHovers] = useState(0);

  return (
    <article
      onMouseEnter={() => setHovers(hovers + 1)}
      className="w-64 space-y-3 rounded-xl border border-slate-200 p-4"
    >
      <h3 className="font-semibold">{name}</h3>
      <button onClick={() => onBuy(hovers)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
        Buy
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductTile name="AirBuds Wireless" onBuy={(n) => console.log("Hovered", n, "times before buying")} />
    </div>
  );
}
`,
      },
      tests: `
test("onBuy receives the number of hovers", () => {
  const onBuy = fn();
  render(<mod.ProductTile name="AirBuds Wireless" onBuy={onBuy} />);
  const tile = screen.getByRole("article");
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  fireEvent.click(screen.getByRole("button", { name: "Buy" }));
  expect(onBuy).toHaveBeenCalledWith(3);
});
test("hovering does not re-render the tile", () => {
  const onRender = fn();
  render(<mod.ProductTile name="AirBuds Wireless" onBuy={fn()} onRender={onRender} />);
  const tile = screen.getByRole("article");
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  expect(onRender).toHaveBeenCalledTimes(1);
});
test("the count survives a re-render caused by the parent", () => {
  const onBuy = fn();
  const { rerender } = render(<mod.ProductTile name="AirBuds Wireless" onBuy={onBuy} />);
  const tile = screen.getByRole("article");
  fireEvent.mouseEnter(tile);
  fireEvent.mouseEnter(tile);
  rerender(<mod.ProductTile name="AirBuds Wireless" onBuy={onBuy} />);
  fireEvent.mouseEnter(screen.getByRole("article"));
  fireEvent.click(screen.getByRole("button", { name: "Buy" }));
  expect(onBuy).toHaveBeenLastCalledWith(3);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { useRef } from "react";

export function ProductTile({ name, onBuy, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const hoversRef = useRef(0);

  return (
    <article
      onMouseEnter={() => { hoversRef.current += 1; }}
      className="w-64 space-y-3 rounded-xl border border-slate-200 p-4"
    >
      <h3 className="font-semibold">{name}</h3>
      <button onClick={() => onBuy(hoversRef.current)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
        Buy
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductTile name="AirBuds Wireless" onBuy={(n) => console.log("Hovered", n, "times before buying")} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useRef } from "react";

type ProductTileProps = {
  name: string;
  onBuy: (hovers: number) => void;
  onRender?: () => void;
};

export function ProductTile({ name, onBuy, onRender }: ProductTileProps) {
  onRender?.(); // keep this line: the tests count renders with it
  const hoversRef = useRef(0);

  return (
    <article
      onMouseEnter={() => { hoversRef.current += 1; }}
      className="w-64 space-y-3 rounded-xl border border-slate-200 p-4"
    >
      <h3 className="font-semibold">{name}</h3>
      <button onClick={() => onBuy(hoversRef.current)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
        Buy
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <ProductTile name="AirBuds Wireless" onBuy={(n) => console.log("Hovered", n, "times before buying")} />
    </div>
  );
}
`,
          },
          note: "Mutating <code>hoversRef.current</code> doesn't tell React anything, so no re-render happens, and the value is still there on the next render. <code>useRef(0)</code> infers the type <code>number</code>.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `export function ProductTile({ name, onBuy, onRender }) {
  onRender?.();
  let hovers = 0;
  return (
    <article onMouseEnter={() => { hovers += 1; }}>
      <h3>{name}</h3>
      <button onClick={() => onBuy(hovers)}>Buy</button>
    </article>
  );
}
export default function App() {
  return <ProductTile name="AirBuds Wireless" onBuy={() => {}} />;
}
`,
          },
        },
      ],
      explain: "A plain <code>let hovers = 0</code> looks like it works until the tile re-renders for any other reason (a parent update, new props): the function runs again and the count starts over at 0. That's what the third test checks.",
    },
    {
      id: "w7-06",
      title: "Autosave the order note",
      difficulty: 3,
      prompt: `<p><code>NoteEditor</code> has a textarea labelled <b>Order note</b>. Call <code>onSave(text)</code> <b>300 ms after the customer stops typing</b>, once, with the full text. Each new keystroke within those 300 ms restarts the wait (this is called <i>debouncing</i>).</p>
<ul>
<li>Typing <code>abc</code> quickly results in exactly one call: <code>onSave("abc")</code>.</li>
<li>Nothing is saved if the customer never types.</li>
<li>If the editor is removed from the page while a save is waiting, the save is cancelled.</li>
</ul>`,
      hint: [
        "Keep the timeout id in a ref: <code>const timeoutRef = useRef(null)</code>.",
        "On every change: <code>clearTimeout(timeoutRef.current)</code>, then <code>timeoutRef.current = setTimeout(() =&gt; onSave(value), 300)</code>.",
        "Cancel on unmount: <code>useEffect(() =&gt; () =&gt; clearTimeout(timeoutRef.current), [])</code>.",
      ],
      files: {
        "App.jsx": `import { useState } from "react";

export function NoteEditor({ onSave }) {
  const [text, setText] = useState("");

  // TODO: call onSave(text) 300 ms after the user stops typing

  return (
    <label className="block max-w-md text-sm font-medium">
      Order note
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="mt-1 block w-full rounded-lg border border-slate-300 p-2"
      />
    </label>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <NoteEditor onSave={(text) => console.log("Saved:", text)} />
    </div>
  );
}
`,
      },
      tests: `
test("saves once, about 300 ms after typing stops", async () => {
  const onSave = fn();
  render(<mod.NoteEditor onSave={onSave} />);
  await user.type(screen.getByLabelText("Order note"), "abc");
  expect(onSave).not.toHaveBeenCalled();
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1), { timeout: 2000 });
  expect(onSave).toHaveBeenCalledWith("abc");
  await sleep(450);
  expect(onSave).toHaveBeenCalledTimes(1);
});
test("each keystroke restarts the wait", async () => {
  const onSave = fn();
  render(<mod.NoteEditor onSave={onSave} />);
  const box = screen.getByLabelText("Order note");
  await user.type(box, "ab");
  await sleep(120);
  await user.type(box, "c");
  await sleep(120);
  expect(onSave).not.toHaveBeenCalled();
  await waitFor(() => expect(onSave).toHaveBeenCalledWith("abc"), { timeout: 2000 });
  expect(onSave).toHaveBeenCalledTimes(1);
});
test("nothing is saved without typing", async () => {
  const onSave = fn();
  render(<mod.NoteEditor onSave={onSave} />);
  await sleep(450);
  expect(onSave).not.toHaveBeenCalled();
});
test("a pending save is cancelled when the editor is removed", async () => {
  const onSave = fn();
  const { unmount } = render(<mod.NoteEditor onSave={onSave} />);
  await user.type(screen.getByLabelText("Order note"), "x");
  unmount();
  await sleep(450);
  expect(onSave).not.toHaveBeenCalled();
});`,
      solutions: [
        {
          label: "timeout id in a ref",
          files: {
            "App.jsx": `import { useEffect, useRef, useState } from "react";

export function NoteEditor({ onSave }) {
  const [text, setText] = useState("");
  const timeoutRef = useRef(null);

  // cancel a waiting save if the editor is removed
  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  function handleChange(e) {
    const value = e.target.value;
    setText(value);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => onSave(value), 300);
  }

  return (
    <label className="block max-w-md text-sm font-medium">
      Order note
      <textarea
        value={text}
        onChange={handleChange}
        className="mt-1 block w-full rounded-lg border border-slate-300 p-2"
      />
    </label>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <NoteEditor onSave={(text) => console.log("Saved:", text)} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

type NoteEditorProps = { onSave: (text: string) => void };

export function NoteEditor({ onSave }: NoteEditorProps) {
  const [text, setText] = useState("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  function handleChange(e: ChangeEvent<HTMLTextAreaElement>) {
    const value = e.target.value;
    setText(value);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => onSave(value), 300);
  }

  return (
    <label className="block max-w-md text-sm font-medium">
      Order note
      <textarea
        value={text}
        onChange={handleChange}
        className="mt-1 block w-full rounded-lg border border-slate-300 p-2"
      />
    </label>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <NoteEditor onSave={(text) => console.log("Saved:", text)} />
    </div>
  );
}
`,
          },
          note: "The value is read from the event (<code>value</code>), not from <code>text</code>: the state variable still holds the old text until the next render. <code>ReturnType&lt;typeof setTimeout&gt;</code> works in browsers and Node alike.",
        },
        {
          label: "an effect with cleanup",
          files: {
            "App.jsx": `import { useEffect, useRef, useState } from "react";

export function NoteEditor({ onSave }) {
  const [text, setText] = useState("");
  const typed = useRef(false);

  useEffect(() => {
    if (!typed.current) return; // don't save the empty note on mount
    const id = setTimeout(() => onSave(text), 300);
    return () => clearTimeout(id); // a new keystroke (or unmount) cancels the previous timer
  }, [text]);

  return (
    <label className="block max-w-md text-sm font-medium">
      Order note
      <textarea
        value={text}
        onChange={(e) => { typed.current = true; setText(e.target.value); }}
        className="mt-1 block w-full rounded-lg border border-slate-300 p-2"
      />
    </label>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <NoteEditor onSave={(text) => console.log("Saved:", text)} />
    </div>
  );
}
`,
          },
          note: "Here the effect's cleanup does the cancelling, so no id needs to be stored. The ref only remembers whether the customer has typed yet. World 9 turns this pattern into a reusable <code>useDebounce</code> hook.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export function NoteEditor({ onSave }) {
  const [text, setText] = useState("");
  let timeoutId;
  return (
    <label>
      Order note
      <textarea
        value={text}
        onChange={(e) => {
          const value = e.target.value;
          setText(value);
          clearTimeout(timeoutId);
          timeoutId = setTimeout(() => onSave(value), 300);
        }}
      />
    </label>
  );
}
export default function App() {
  return <NoteEditor onSave={() => {}} />;
}
`,
          },
        },
      ],
      explain: "The trap: storing the id in <code>let timeoutId</code>. Every keystroke calls <code>setText</code>, the component re-renders, and the new render has a fresh <code>timeoutId</code> that is <code>undefined</code>. <code>clearTimeout</code> then clears nothing, so typing <code>abc</code> saves three times.",
    },
    {
      id: "w7-07",
      title: "A search box that accepts a ref",
      difficulty: 2,
      prompt: `<p><code>App</code> creates a ref, passes it to <code>&lt;SearchInput ref={inputRef} /&gt;</code> and focuses it from the <b>Focus search</b> button. That fails right now, because <code>SearchInput</code> ignores the ref.</p>
<p>Update <code>SearchInput.jsx</code> so the ref ends up on its <code>&lt;input&gt;</code>. Use the React 19 way: <code>ref</code> arrives as a normal prop.</p>`,
      hint: ["Destructure it: <code>function SearchInput({ label, ref })</code>.", "Pass it on: <code>&lt;input ref={ref} … /&gt;</code>."],
      files: {
        "App.jsx": `import { useRef } from "react";
import SearchInput from "./SearchInput";

export default function App() {
  const inputRef = useRef(null);

  return (
    <div className="flex items-end gap-2 p-6">
      <SearchInput label="Search products" ref={inputRef} />
      <button
        onClick={() => inputRef.current.focus()}
        className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white"
      >
        Focus search
      </button>
    </div>
  );
}
`,
        "SearchInput.jsx": `export default function SearchInput({ label }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input className="mt-1 block w-64 rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}
`,
      },
      tests: `
import SearchInput from "./SearchInput";
test("the ref points to the input element", () => {
  const ref = React.createRef();
  render(<SearchInput label="Find" ref={ref} />);
  expect(ref.current).toBe(screen.getByLabelText("Find"));
});
test("the label still works", () => {
  render(<SearchInput label="Find a product" />);
  expect(screen.getByLabelText("Find a product").tagName).toBe("INPUT");
});
test("Focus search focuses the input", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Focus search" }));
  expect(screen.getByLabelText("Search products")).toHaveFocus();
});`,
      solutions: [
        {
          label: "ref as a prop (React 19)",
          files: {
            "SearchInput.jsx": `export default function SearchInput({ label, ref }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input ref={ref} className="mt-1 block w-64 rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}
`,
          },
          ts: {
            "SearchInput.tsx": `import type { Ref } from "react";

type SearchInputProps = {
  label: string;
  ref?: Ref<HTMLInputElement>;
};

export default function SearchInput({ label, ref }: SearchInputProps) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input ref={ref} className="mt-1 block w-64 rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}
`,
          },
          note: "That's all React 19 needs. <code>Ref&lt;HTMLInputElement&gt;</code> accepts both ref objects and ref callbacks.",
        },
        {
          label: "forwardRef (React 18 and older)",
          files: {
            "SearchInput.jsx": `import { forwardRef } from "react";

const SearchInput = forwardRef(function SearchInput({ label }, ref) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input ref={ref} className="mt-1 block w-64 rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
});

export default SearchInput;
`,
          },
          note: "In older React versions <code>ref</code> wasn't a prop, so components were wrapped in <code>forwardRef</code>, which passes the ref as a second argument. You'll meet this in existing codebases and libraries; it still works in React 19.",
        },
      ],
      traps: [
        {
          files: {
            "SearchInput.jsx": `import { useRef } from "react";

export default function SearchInput({ label }) {
  const ref = useRef(null);
  return (
    <label>
      {label}
      <input ref={ref} />
    </label>
  );
}
`,
          },
        },
      ],
    },
    {
      id: "w7-08",
      title: "Gallery remote control",
      difficulty: 3,
      prompt: `<p><code>Gallery</code> shows one product image at a time and the text <b>Image 1 of 4</b>. The parent wants two buttons, <b>Next image</b> and <b>Back to first</b>, that control the gallery through a ref: <code>galleryRef.current.next()</code> and <code>galleryRef.current.reset()</code>.</p>
<p>Use <code>useImperativeHandle</code> in <code>Gallery.jsx</code> so the ref exposes exactly those two functions (not the DOM node):</p>
<ul><li><code>next()</code> moves to the next image, wrapping from the last one back to the first.</li>
<li><code>reset()</code> goes back to the first image.</li></ul>
<p><code>App.jsx</code> is already done.</p>`,
      hint: [
        "Keep the current index in state inside <code>Gallery</code>.",
        "<code>useImperativeHandle(ref, () =&gt; ({ next, reset }), [])</code>, with <code>ref</code> taken from the props.",
        "Wrap around with <code>setIndex((i) =&gt; (i + 1) % images.length)</code>.",
      ],
      files: {
        "App.jsx": `import { useRef } from "react";
import Gallery from "./Gallery";

const images = ["Front view", "Side view", "Back view", "In the box"];

export default function App() {
  const galleryRef = useRef(null);

  return (
    <div className="space-y-3 p-6">
      <Gallery images={images} ref={galleryRef} />
      <div className="flex gap-2">
        <button onClick={() => galleryRef.current.next()} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
          Next image
        </button>
        <button onClick={() => galleryRef.current.reset()} className="rounded-lg border border-slate-300 px-3 py-1.5">
          Back to first
        </button>
      </div>
    </div>
  );
}
`,
        "Gallery.jsx": `export default function Gallery({ images }) {
  const index = 0;

  return (
    <figure className="w-72 rounded-xl border border-slate-200 p-4">
      <div className="grid h-40 place-items-center rounded-lg bg-slate-100 text-slate-600">{images[index]}</div>
      <figcaption className="mt-2 text-sm text-slate-500">
        Image {index + 1} of {images.length}
      </figcaption>
    </figure>
  );
}
`,
      },
      tests: `
import Gallery from "./Gallery";
const imgs = ["A", "B", "C"];
test("the ref exposes next() and reset(), not a DOM node", () => {
  const ref = React.createRef();
  render(<Gallery images={imgs} ref={ref} />);
  expect(typeof ref.current.next).toBe("function");
  expect(typeof ref.current.reset).toBe("function");
  expect(ref.current.tagName).toBeUndefined();
});
test("Next image moves forward", async () => {
  render(<App />);
  expect(screen.getByText("Image 1 of 4")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Next image" }));
  await user.click(screen.getByRole("button", { name: "Next image" }));
  expect(screen.getByText("Image 3 of 4")).toBeInTheDocument();
  expect(screen.getByText("Back view")).toBeInTheDocument();
});
test("next() wraps from the last image to the first", async () => {
  render(<App />);
  for (let i = 0; i < 4; i++) await user.click(screen.getByRole("button", { name: "Next image" }));
  expect(screen.getByText("Image 1 of 4")).toBeInTheDocument();
});
test("Back to first resets", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Next image" }));
  await user.click(screen.getByRole("button", { name: "Back to first" }));
  expect(screen.getByText("Image 1 of 4")).toBeInTheDocument();
  expect(screen.getByText("Front view")).toBeInTheDocument();
});
test("calling the methods directly works too", () => {
  const ref = React.createRef();
  render(<Gallery images={imgs} ref={ref} />);
  act(() => ref.current.next());
  expect(screen.getByText("Image 2 of 3")).toBeInTheDocument();
  act(() => ref.current.reset());
  expect(screen.getByText("Image 1 of 3")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "Gallery.jsx": `import { useImperativeHandle, useState } from "react";

export default function Gallery({ images, ref }) {
  const [index, setIndex] = useState(0);

  useImperativeHandle(ref, () => ({
    next: () => setIndex((i) => (i + 1) % images.length),
    reset: () => setIndex(0),
  }), [images.length]);

  return (
    <figure className="w-72 rounded-xl border border-slate-200 p-4">
      <div className="grid h-40 place-items-center rounded-lg bg-slate-100 text-slate-600">{images[index]}</div>
      <figcaption className="mt-2 text-sm text-slate-500">
        Image {index + 1} of {images.length}
      </figcaption>
    </figure>
  );
}
`,
          },
          ts: {
            "Gallery.tsx": `import { useImperativeHandle, useState } from "react";
import type { Ref } from "react";

export type GalleryHandle = {
  next: () => void;
  reset: () => void;
};

type GalleryProps = {
  images: string[];
  ref?: Ref<GalleryHandle>;
};

export default function Gallery({ images, ref }: GalleryProps) {
  const [index, setIndex] = useState(0);

  useImperativeHandle(ref, () => ({
    next: () => setIndex((i) => (i + 1) % images.length),
    reset: () => setIndex(0),
  }), [images.length]);

  return (
    <figure className="w-72 rounded-xl border border-slate-200 p-4">
      <div className="grid h-40 place-items-center rounded-lg bg-slate-100 text-slate-600">{images[index]}</div>
      <figcaption className="mt-2 text-sm text-slate-500">
        Image {index + 1} of {images.length}
      </figcaption>
    </figure>
  );
}
`,
          },
          note: "The updater form <code>setIndex((i) =&gt; …)</code> always uses the latest index, so the exposed functions never go stale. In TypeScript, the parent writes <code>useRef&lt;GalleryHandle&gt;(null)</code>.",
        },
        {
          label: "lifting state up instead",
          files: {
            "App.jsx": `import { useState } from "react";
import Gallery from "./Gallery";

const images = ["Front view", "Side view", "Back view", "In the box"];

export default function App() {
  const [index, setIndex] = useState(0);

  return (
    <div className="space-y-3 p-6">
      <Gallery images={images} index={index} />
      <div className="flex gap-2">
        <button onClick={() => setIndex((i) => (i + 1) % images.length)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">
          Next image
        </button>
        <button onClick={() => setIndex(0)} className="rounded-lg border border-slate-300 px-3 py-1.5">
          Back to first
        </button>
      </div>
    </div>
  );
}
`,
            "Gallery.jsx": `import { useImperativeHandle, useState } from "react";

export default function Gallery({ images, index: controlled, ref }) {
  const [own, setOwn] = useState(0);
  const index = controlled ?? own;

  useImperativeHandle(ref, () => ({
    next: () => setOwn((i) => (i + 1) % images.length),
    reset: () => setOwn(0),
  }), [images.length]);

  return (
    <figure className="w-72 rounded-xl border border-slate-200 p-4">
      <div className="grid h-40 place-items-center rounded-lg bg-slate-100 text-slate-600">{images[index]}</div>
      <figcaption className="mt-2 text-sm text-slate-500">
        Image {index + 1} of {images.length}
      </figcaption>
    </figure>
  );
}
`,
          },
          note: "Often the cleaner design is to skip the imperative API: the parent owns <code>index</code> and passes it down as a prop (a <i>controlled</i> component). This version supports both styles, which is how many UI libraries do it.",
        },
      ],
    },
    {
      id: "w7-09",
      title: "BOSS: The checkout stopwatch",
      difficulty: 4,
      prompt: `<p>The warehouse team times how long packing an order takes. Build the stopwatch in <code>App.jsx</code>:</p>
<ul>
<li>A text input labelled <b>Order number</b> that has focus as soon as the page appears.</li>
<li>An element with <code>role="timer"</code> showing the elapsed seconds with one decimal and an <code>s</code>: <b>0.0s</b>, <b>1.3s</b>, … It updates at least every 100 ms while running.</li>
<li>Buttons <b>Start</b>, <b>Stop</b>, <b>Lap</b> and <b>Reset</b>.
  <ul>
  <li><b>Start</b> continues from the current time (after a Stop, it doesn't start over). Clicking Start while already running does nothing: there must never be two timers.</li>
  <li><b>Stop</b> freezes the time.</li>
  <li><b>Lap</b> adds the current time to an ordered list labelled <b>Laps</b> (<code>&lt;ol aria-label="Laps"&gt;</code>) as <b>Lap 1: 2.4s</b>, <b>Lap 2: 3.1s</b>, …</li>
  <li><b>Reset</b> stops the timer, goes back to <b>0.0s</b> and clears the laps.</li>
  </ul></li>
<li>No interval may keep running after Stop, after Reset, or after the stopwatch is removed from the page.</li>
</ul>`,
      hint: [
        "Store the interval id in a ref and guard Start with <code>if (intervalRef.current) return;</code>.",
        "Measure with <code>Date.now()</code> instead of counting ticks: remember when the current run started, plus the time banked from earlier runs.",
        "Clean up on unmount with <code>useEffect(() =&gt; () =&gt; clearInterval(intervalRef.current), [])</code>.",
      ],
      files: {
        "App.jsx": `export default function App() {
  return (
    <div className="max-w-sm space-y-4 p-6">
      <label className="block text-sm font-medium">
        Order number
        <input className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>

      <p role="timer" className="text-5xl font-bold tabular-nums">0.0s</p>

      <div className="flex gap-2">
        <button className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white">Start</button>
        <button className="rounded-lg border border-slate-300 px-3 py-1.5">Stop</button>
        <button className="rounded-lg border border-slate-300 px-3 py-1.5">Lap</button>
        <button className="rounded-lg border border-slate-300 px-3 py-1.5">Reset</button>
      </div>

      <ol aria-label="Laps" className="list-decimal pl-5 text-sm"></ol>
    </div>
  );
}
`,
      },
      tests: `
const timerText = () => screen.getByRole("timer").textContent.trim();
const seconds = () => parseFloat(timerText());
const click = (name) => user.click(screen.getByRole("button", { name }));
async function trackIntervals(run) {
  const active = new Set();
  const targets = [globalThis];
  if (typeof window !== "undefined" && window !== globalThis) targets.push(window);
  const saved = targets.map((t) => [t.setInterval, t.clearInterval]);
  targets.forEach((t, i) => {
    const [si, ci] = saved[i];
    t.setInterval = function (...a) { const id = si.apply(t, a); active.add(id); return id; };
    t.clearInterval = function (id) { active.delete(id); return ci.call(t, id); };
  });
  try { await run(active); }
  finally { targets.forEach((t, i) => { t.setInterval = saved[i][0]; t.clearInterval = saved[i][1]; }); }
}
test("the order number input is focused on load", () => {
  render(<App />);
  expect(screen.getByLabelText("Order number")).toHaveFocus();
});
test("starts at 0.0s with no laps", () => {
  render(<App />);
  expect(timerText()).toBe("0.0s");
  expect(within(screen.getByRole("list", { name: "Laps" })).queryAllByRole("listitem")).toHaveLength(0);
});
test("Start makes the time go up", async () => {
  render(<App />);
  await click("Start");
  await waitFor(() => expect(seconds()).toBeGreaterThan(0), { timeout: 2000 });
  expect(timerText()).toMatch(/^[0-9]+[.][0-9]s$/);
  await click("Stop");
});
test("Stop freezes the time", async () => {
  render(<App />);
  await click("Start");
  await sleep(250);
  await click("Stop");
  const frozen = timerText();
  await sleep(300);
  expect(timerText()).toBe(frozen);
});
test("Start after Stop continues instead of starting over", async () => {
  render(<App />);
  await click("Start");
  await sleep(300);
  await click("Stop");
  const first = seconds();
  await click("Start");
  await sleep(300);
  await click("Stop");
  expect(seconds()).toBeGreaterThanOrEqual(first + 0.2);
});
test("clicking Start twice never leaves a second timer running", async () => {
  await trackIntervals(async (active) => {
    render(<App />);
    await click("Start");
    await click("Start");
    await sleep(150);
    await click("Stop");
    expect(active.size).toBe(0);
    const frozen = timerText();
    await sleep(250);
    expect(timerText()).toBe(frozen);
  });
});
test("Lap records the current time in order", async () => {
  render(<App />);
  await click("Start");
  await sleep(250);
  await click("Lap");
  await sleep(200);
  await click("Lap");
  await click("Stop");
  const items = within(screen.getByRole("list", { name: "Laps" })).getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(items[0].textContent.trim()).toMatch(/^Lap 1: [0-9]+[.][0-9]s$/);
  expect(items[1].textContent.trim()).toMatch(/^Lap 2: [0-9]+[.][0-9]s$/);
  const t1 = parseFloat(items[0].textContent.split(":")[1]);
  const t2 = parseFloat(items[1].textContent.split(":")[1]);
  expect(t2).toBeGreaterThan(t1);
});
test("Reset stops, zeroes and clears the laps", async () => {
  await trackIntervals(async (active) => {
    render(<App />);
    await click("Start");
    await sleep(200);
    await click("Lap");
    await click("Reset");
    expect(timerText()).toBe("0.0s");
    expect(within(screen.getByRole("list", { name: "Laps" })).queryAllByRole("listitem")).toHaveLength(0);
    expect(active.size).toBe(0);
    await sleep(250);
    expect(timerText()).toBe("0.0s");
  });
});
test("removing the stopwatch stops its interval", async () => {
  await trackIntervals(async (active) => {
    const { unmount } = render(<App />);
    await click("Start");
    await sleep(100);
    unmount();
    expect(active.size).toBe(0);
  });
});`,
      solutions: [
        {
          label: "refs for the timer, state for the screen",
          files: {
            "App.jsx": `import { useEffect, useRef, useState } from "react";

export default function App() {
  const [elapsed, setElapsed] = useState(0); // ms shown on screen
  const [laps, setLaps] = useState([]);
  const intervalRef = useRef(null);  // id of the running interval
  const startedAtRef = useRef(0);    // Date.now() when the current run began
  const bankedRef = useRef(0);       // ms from earlier runs
  const orderRef = useRef(null);

  useEffect(() => {
    orderRef.current.focus();
    return () => clearInterval(intervalRef.current);
  }, []);

  function start() {
    if (intervalRef.current) return; // already running
    startedAtRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(bankedRef.current + Date.now() - startedAtRef.current);
    }, 50);
  }

  function stop() {
    if (!intervalRef.current) return;
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    bankedRef.current += Date.now() - startedAtRef.current;
    setElapsed(bankedRef.current);
  }

  function lap() {
    const now = intervalRef.current ? bankedRef.current + Date.now() - startedAtRef.current : bankedRef.current;
    setLaps((l) => [...l, now]);
  }

  function reset() {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    bankedRef.current = 0;
    setElapsed(0);
    setLaps([]);
  }

  const format = (ms) => (ms / 1000).toFixed(1) + "s";

  return (
    <div className="max-w-sm space-y-4 p-6">
      <label className="block text-sm font-medium">
        Order number
        <input ref={orderRef} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>

      <p role="timer" className="text-5xl font-bold tabular-nums">{format(elapsed)}</p>

      <div className="flex gap-2">
        <button onClick={start} className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white">Start</button>
        <button onClick={stop} className="rounded-lg border border-slate-300 px-3 py-1.5">Stop</button>
        <button onClick={lap} className="rounded-lg border border-slate-300 px-3 py-1.5">Lap</button>
        <button onClick={reset} className="rounded-lg border border-slate-300 px-3 py-1.5">Reset</button>
      </div>

      <ol aria-label="Laps" className="list-decimal pl-5 text-sm">
        {laps.map((ms, i) => (
          <li key={i}>Lap {i + 1}: {format(ms)}</li>
        ))}
      </ol>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { useEffect, useRef, useState } from "react";

export default function App() {
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef(0);
  const bankedRef = useRef(0);
  const orderRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    orderRef.current?.focus();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function start() {
    if (intervalRef.current) return;
    startedAtRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(bankedRef.current + Date.now() - startedAtRef.current);
    }, 50);
  }

  function stop() {
    if (!intervalRef.current) return;
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    bankedRef.current += Date.now() - startedAtRef.current;
    setElapsed(bankedRef.current);
  }

  function lap() {
    const now = intervalRef.current ? bankedRef.current + Date.now() - startedAtRef.current : bankedRef.current;
    setLaps((l) => [...l, now]);
  }

  function reset() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    bankedRef.current = 0;
    setElapsed(0);
    setLaps([]);
  }

  const format = (ms: number) => (ms / 1000).toFixed(1) + "s";

  return (
    <div className="max-w-sm space-y-4 p-6">
      <label className="block text-sm font-medium">
        Order number
        <input ref={orderRef} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>

      <p role="timer" className="text-5xl font-bold tabular-nums">{format(elapsed)}</p>

      <div className="flex gap-2">
        <button onClick={start} className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white">Start</button>
        <button onClick={stop} className="rounded-lg border border-slate-300 px-3 py-1.5">Stop</button>
        <button onClick={lap} className="rounded-lg border border-slate-300 px-3 py-1.5">Lap</button>
        <button onClick={reset} className="rounded-lg border border-slate-300 px-3 py-1.5">Reset</button>
      </div>

      <ol aria-label="Laps" className="list-decimal pl-5 text-sm">
        {laps.map((ms, i) => (
          <li key={i}>Lap {i + 1}: {format(ms)}</li>
        ))}
      </ol>
    </div>
  );
}
`,
          },
          note: "Counting ticks (<code>elapsed + 100</code> every 100 ms) drifts, because timers are never exactly on time and browsers slow them down in background tabs. Comparing timestamps is always accurate.",
        },
        {
          label: "state for the run, a ref only for the interval",
          files: {
            "App.jsx": `import { useEffect, useRef, useState } from "react";

export default function App() {
  const [startedAt, setStartedAt] = useState(null); // null = stopped
  const [banked, setBanked] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [laps, setLaps] = useState([]);
  const intervalRef = useRef(null);

  const elapsed = banked + (startedAt === null ? 0 : now - startedAt);
  const format = (ms) => (Math.max(0, ms) / 1000).toFixed(1) + "s";

  function clearTimer() {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }
  useEffect(() => clearTimer, []);

  function start() {
    if (intervalRef.current) return;
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    intervalRef.current = setInterval(() => setNow(Date.now()), 50);
  }
  function stop() {
    if (!intervalRef.current) return;
    clearTimer();
    setBanked(banked + Date.now() - startedAt);
    setStartedAt(null);
  }
  function lap() {
    const t = banked + (startedAt === null ? 0 : Date.now() - startedAt);
    setLaps([...laps, t]);
  }
  function reset() {
    clearTimer();
    setStartedAt(null);
    setBanked(0);
    setLaps([]);
  }

  return (
    <div className="max-w-sm space-y-4 p-6">
      <label className="block text-sm font-medium">
        Order number
        <input autoFocus className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>

      <p role="timer" className="text-5xl font-bold tabular-nums">{format(elapsed)}</p>

      <div className="flex gap-2">
        <button onClick={start} className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white">Start</button>
        <button onClick={stop} className="rounded-lg border border-slate-300 px-3 py-1.5">Stop</button>
        <button onClick={lap} className="rounded-lg border border-slate-300 px-3 py-1.5">Lap</button>
        <button onClick={reset} className="rounded-lg border border-slate-300 px-3 py-1.5">Reset</button>
      </div>

      <ol aria-label="Laps" className="list-decimal pl-5 text-sm">
        {laps.map((ms, i) => (
          <li key={i}>Lap {i + 1}: {format(ms)}</li>
        ))}
      </ol>
    </div>
  );
}
`,
          },
          note: "Here the start time and banked time are state and the display is <i>derived</i> from them on every render. Only the interval id, which is never displayed, lives in a ref. Both designs are fine; this one keeps more of the logic declarative.",
        },
      ],
      traps: [
        {
          files: {
            "App.jsx": `import { useState } from "react";

export default function App() {
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState([]);
  let intervalId = null;
  const format = (ms) => (ms / 1000).toFixed(1) + "s";
  return (
    <div>
      <label>Order number<input autoFocus /></label>
      <p role="timer">{format(elapsed)}</p>
      <button onClick={() => { intervalId = setInterval(() => setElapsed((e) => e + 100), 100); }}>Start</button>
      <button onClick={() => clearInterval(intervalId)}>Stop</button>
      <button onClick={() => setLaps([...laps, elapsed])}>Lap</button>
      <button onClick={() => { clearInterval(intervalId); setElapsed(0); setLaps([]); }}>Reset</button>
      <ol aria-label="Laps">{laps.map((ms, i) => <li key={i}>Lap {i + 1}: {format(ms)}</li>)}</ol>
    </div>
  );
}
`,
          },
        },
      ],
      explain: "The trap stores the interval id in <code>let intervalId</code>. The first tick re-renders the component, the new render's <code>intervalId</code> is <code>null</code>, and Stop clears nothing: the stopwatch can never be stopped.",
    },
  ],
});
