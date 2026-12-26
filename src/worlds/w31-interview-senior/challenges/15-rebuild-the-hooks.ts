import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-15",
  title: "Rebuild React's hooks",
  difficulty: 4,
  companies: ["Microsoft", "Uber", "Walmart"],
  prompt: `<p>Write a tiny React in <code>mini.js</code>, without importing React. It has no elements: a component is a function that returns any value.</p>
<ul>
<li><code>mount(component)</code> calls the component and returns an object whose <code>output</code> is always its latest return value, with a method <code>unmount()</code>.</li>
<li><code>useState(initial)</code> returns <code>[value, setValue]</code>. <code>initial</code> may be a function, called once. <code>setValue</code> takes a value or a function of the previous one, and calls the component again at once, unless the value is the same (<code>Object.is</code>). It is always the same function.</li>
<li><code>useMemo(create, deps)</code> and <code>useCallback(callback, deps)</code> work as in React.</li>
<li>Several mounted components do not share anything. A hook called outside a component throws <b>Hooks can only be called inside a component</b>.</li>
</ul>
<p><code>App.jsx</code> shows your version at work.</p>`,
  hint: [
    `Every mounted component has an array of hooks and a counter. Each call of a hook takes the next place in the array; before each call of the component the counter goes back to 0. That is why hooks must not be inside an <code>if</code>.`,
    `A variable <code>current</code> outside of all functions says which component is running. <code>useCallback(f, deps)</code> is <code>useMemo(() =&gt; f, deps)</code>.`,
  ],
  files: {
    "App.jsx": `import { useEffect, useReducer, useState } from "react";
import * as mini from "./mini";

function Counter() {
  const [count, setCount] = mini.useState(0);
  const double = mini.useMemo(() => count * 2, [count]);
  return { text: \`\${count} doubled is \${double}\`, increment: () => setCount((c) => c + 1) };
}

export default function App() {
  const [counter] = useState(() => mini.mount(Counter));
  const [, refresh] = useReducer((n) => n + 1, 0);
  useEffect(() => () => counter?.unmount(), [counter]);
  return (
    <main className="space-y-3 p-6">
      <p>{counter?.output?.text ?? "Not built yet"}</p>
      <button
        onClick={() => {
          counter?.output?.increment();
          refresh();
        }}
      >
        Add one
      </button>
    </main>
  );
}
`,
    "mini.js": `export function mount(component) {
  // TODO
}

export function useState(initial) {}

export function useMemo(create, deps) {}

export function useCallback(callback, deps) {}

export function useEffect(effect, deps) {}
`,
  },
  tests: `
import { mount, useCallback, useMemo, useState } from "./mini";
test("useState keeps values and renders again", () => {
  let renders = 0, set;
  const c = mount(() => { renders++; const [a, setA] = useState(1); const [b] = useState("x"); set = setA; return a + b; });
  expect(c.output).toBe("1x");
  set(5);
  expect(c.output).toBe("5x");
  set((n) => n + 1);
  set((n) => n + 1);
  expect(c.output).toBe("7x");
  expect(renders).toBe(4);
  set(7);
  expect(renders).toBe(4);
});
test("the first value can be a function, and the setter stays the same", () => {
  const init = fn(() => 3);
  const setters = new Set();
  const c = mount(() => { const [n, set] = useState(init); setters.add(set); return { n, set }; });
  c.output.set(4);
  expect(c.output.n).toBe(4);
  expect(init).toHaveBeenCalledTimes(1);
  expect(setters.size).toBe(1);
});
test("useMemo calculates only when a dependency changes", () => {
  const create = fn((a) => ({ a }));
  let setA, setB;
  const c = mount(() => { const [a, sa] = useState(1); const [b, sb] = useState(NaN); setA = sa; setB = sb; return useMemo(() => create(a, b), [a, b]); });
  const first = c.output;
  setA(1);
  setB(NaN);
  expect(c.output).toBe(first);
  setA(2);
  expect(c.output).toEqual({ a: 2 });
  expect(create).toHaveBeenCalledTimes(2);
});
test("useCallback keeps the function, without dependencies it does not", () => {
  let set;
  const c = mount(() => { const [n, s] = useState(0); set = s; return { kept: useCallback(() => n, []), fresh: useCallback(() => n) }; });
  const before = c.output;
  set(1);
  expect(c.output.kept).toBe(before.kept);
  expect(c.output.kept()).toBe(0);
  expect(c.output.fresh).not.toBe(before.fresh);
});
test("components are independent, and hooks need one", () => {
  const Counter = () => useState(0);
  const a = mount(Counter), b = mount(Counter);
  a.output[1](9);
  expect([a.output[0], b.output[0]]).toEqual([9, 0]);
  expect(() => useState(0)).toThrow("Hooks can only be called inside a component");
});`,
  followUps: [
    {
      title: "useEffect",
      prompt: `<ul>
<li><code>useEffect(effect, deps)</code> runs after the component has returned: the first time, and whenever a dependency has changed. Without <code>deps</code> it runs every time.</li>
<li>The function an effect returns is its cleanup. It runs before the same effect runs again, and on <code>unmount()</code>.</li>
<li>An effect may call <code>setValue</code>. The component runs again after all effects of this round are done. After <code>unmount()</code> a setter does nothing.</li>
</ul>`,
      tests: `
import { useEffect } from "./mini";
test("effects run after the component, with cleanups", () => {
  const log = [];
  let setA, setB;
  const c = mount(() => {
    const [a, sa] = useState(1), [, sb] = useState(0);
    setA = sa;
    setB = sb;
    log.push("render");
    useEffect(() => { log.push("run " + a); return () => log.push("clean " + a); }, [a]);
  });
  expect(log).toEqual(["render", "run 1"]);
  setB(1);
  expect(log).toEqual(["render", "run 1", "render"]);
  setA(2);
  expect(log.slice(3)).toEqual(["render", "clean 1", "run 2"]);
  c.unmount();
  expect(log.at(-1)).toBe("clean 2");
  setA(3);
  expect(log.at(-1)).toBe("clean 2");
});
test("without dependencies it runs every time, with [] once", () => {
  const every = fn(() => {}), once = fn(() => {});
  let set;
  mount(() => { set = useState(0)[1]; useEffect(every); useEffect(once, []); });
  set(1);
  set(2);
  expect(every).toHaveBeenCalledTimes(3);
  expect(once).toHaveBeenCalledTimes(1);
});
test("an effect can set state", () => {
  const log = [];
  const c = mount(() => {
    const [n, set] = useState(0);
    useEffect(() => { log.push("first " + n); if (n < 2) set(n + 1); }, [n]);
    useEffect(() => { log.push("second " + n); }, [n]);
    return n;
  });
  expect(c.output).toBe(2);
  expect(log).toEqual(["first 0", "second 0", "first 1", "second 1", "first 2", "second 2"]);
});`,
    },
  ],
  solutions: [
    {
      label: "an array of hooks per component",
      files: {
        "mini.js": `let current = null; // the component that is running right now

function sameDeps(before, after) {
  return !!before && !!after && before.length === after.length && before.every((dep, i) => Object.is(dep, after[i]));
}

/** The next place in the running component's list of hooks. */
function nextHook(create) {
  if (!current) throw new Error("Hooks can only be called inside a component");
  const instance = current;
  const index = instance.index++;
  instance.hooks[index] ??= create(instance);
  return instance.hooks[index];
}

export function mount(component) {
  const instance = {
    hooks: [],
    index: 0,
    pendingEffects: [],
    output: undefined,
    mounted: true,
    update,
    unmount() {
      instance.mounted = false;
      for (const hook of instance.hooks) hook.cleanup?.();
    },
  };
  let busy = false;
  let again = false;

  function renderOnce() {
    const outer = current;
    current = instance;
    instance.index = 0;
    try {
      instance.output = component();
    } finally {
      current = outer;
    }
    for (const hook of instance.pendingEffects.splice(0)) {
      hook.cleanup?.();
      const cleanup = hook.effect();
      hook.cleanup = typeof cleanup === "function" ? cleanup : undefined;
    }
  }

  function update() {
    if (!instance.mounted) return;
    again = true;
    if (busy) return; // called from an effect: the loop below goes round once more
    busy = true;
    try {
      while (again) {
        again = false;
        renderOnce();
      }
    } finally {
      busy = false;
    }
  }

  update();
  return instance;
}

export function useState(initial) {
  const hook = nextHook((instance) => {
    const created = { value: typeof initial === "function" ? initial() : initial };
    created.set = (next) => {
      const value = typeof next === "function" ? next(created.value) : next;
      if (!instance.mounted || Object.is(value, created.value)) return;
      created.value = value;
      instance.update();
    };
    return created;
  });
  return [hook.value, hook.set];
}

export function useMemo(create, deps) {
  const hook = nextHook(() => ({}));
  if (!sameDeps(hook.deps, deps)) {
    hook.value = create();
    hook.deps = deps;
  }
  return hook.value;
}

export function useCallback(callback, deps) {
  return useMemo(() => callback, deps);
}

export function useEffect(effect, deps) {
  const hook = nextHook(() => ({}));
  if (sameDeps(hook.deps, deps)) return;
  hook.deps = deps;
  hook.effect = effect;
  current.pendingEffects.push(hook);
}
`,
      },
      note: `React keeps the hooks in a linked list instead of an array, collects several state changes into one render, and runs effects after the browser has painted. The idea is the same.`,
    },
  ],
  traps: [
    {
      label: "one list of hooks for all components",
      files: {
        "mini.js": `let hooks = [], i = 0, run = () => {}, inside = false;
const same = (a, b) => a && b && a.every((x, k) => Object.is(x, b[k]));
export function mount(c) { hooks = []; const o = { unmount() {} }; run = () => { i = 0; inside = true; o.output = c(); inside = false; }; run(); return o; }
const next = (mk) => { if (!inside) throw new Error("Hooks can only be called inside a component"); return (hooks[i++] ??= mk()); };
export function useState(x) { const h = next(() => { const s = { v: typeof x === "function" ? x() : x }; s.set = (n) => { const v = typeof n === "function" ? n(s.v) : n; if (!Object.is(v, s.v)) { s.v = v; run(); } }; return s; }); return [h.v, h.set]; }
export function useMemo(f, d) { const h = next(() => ({})); if (!same(h.d, d)) { h.v = f(); h.d = d; } return h.v; }
export const useCallback = (f, d) => useMemo(() => f, d);
export function useEffect() {}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> why hooks depend on their order, and why a callback sees old values. Companies asked for one hook each: useEffect at Microsoft, useCallback at Uber, useMemo at Walmart. Together they need the same thirty lines around them.`,
};
