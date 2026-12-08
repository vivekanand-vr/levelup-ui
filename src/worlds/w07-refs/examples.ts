import type { Examples } from "../types";

export const examples: Examples = {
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
};
