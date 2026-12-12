import type { Challenge } from "../../types";

const app = `import { useCounterStore } from "./store";

export default function App() {
  const count = useCounterStore((state) => state.count);
  const increment = useCounterStore((state) => state.increment);
  const decrement = useCounterStore((state) => state.decrement);
  const incrementBy = useCounterStore((state) => state.incrementBy);
  const reset = useCounterStore((state) => state.reset);

  return (
    <div className="space-y-3 p-4">
      <p className="text-xl font-bold">Count: {count}</p>
      <div className="flex gap-2">
        <button onClick={increment} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">Increment</button>
        <button onClick={decrement} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">Decrement</button>
        <button onClick={() => incrementBy(10)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">Add 10</button>
        <button onClick={reset} className="rounded-lg px-3 py-1.5 text-sm text-slate-500 underline">Reset</button>
      </div>
    </div>
  );
}
`;

const store = (actions: string) => `import { create } from "zustand";

// A store is created once, at module level. No Provider is needed.
export const useCounterStore = create((set) => ({
  count: 0,
${actions}
}));
`;

const good = `  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  incrementBy: (n) => set((state) => ({ count: state.count + n })),
  reset: () => set({ count: 0 }),`;

export const challenge: Challenge = {
  id: "w23-01",
  title: "A counter store",
  difficulty: 1,
  prompt: `<p><code>App.jsx</code> is finished: it reads <code>count</code> and four actions from a Zustand store and shows <b>Count: 0</b> with the buttons <b>Increment</b>, <b>Decrement</b>, <b>Add 10</b> and <b>Reset</b>. The store in <code>store.js</code> only has the <code>count</code>, so the buttons do nothing.</p>
<p>Add the actions to the store, inside the object you give to <code>create</code>:</p>
<ul>
<li><code>increment()</code> and <code>decrement()</code> change <code>count</code> by 1.</li>
<li><code>incrementBy(n)</code> adds <code>n</code>.</li>
<li><code>reset()</code> sets <code>count</code> back to 0.</li>
</ul>
<p>The hook stays exported as <code>useCounterStore</code>. The store is a module-level singleton, so the tests start each case with <code>useCounterStore.setState(useCounterStore.getInitialState(), true)</code>; you do not have to write a reset for that.</p>`,
  hint: [
    "<code>set</code> merges what you return into the state: <code>set({ count: 0 })</code> changes only <code>count</code>.",
    "When the new value depends on the old one, pass a function: <code>set((state) =&gt; ({ count: state.count + 1 }))</code>.",
    "Return a <b>new</b> object from the function. Zustand compares the result to the current state with <code>Object.is</code>; changing <code>state.count</code> and returning <code>state</code> looks like no change at all.",
  ],
  files: {
    "store.js": store(`  // TODO: increment, decrement, incrementBy(n) and reset`),
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
import { useCounterStore } from "./store";
const reset = () => useCounterStore.setState(useCounterStore.getInitialState(), true);
const count = (n) => screen.getByText("Count: " + n);
test("starts at 0", () => {
  reset();
  render(<App />);
  expect(count(0)).toBeInTheDocument();
});
test("the buttons change the count", async () => {
  reset();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Increment" }));
  await user.click(screen.getByRole("button", { name: "Increment" }));
  expect(count(2)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Decrement" }));
  expect(count(1)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Add 10" }));
  expect(count(11)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Reset" }));
  expect(count(0)).toBeInTheDocument();
});
test("the actions can be called outside React and the page follows", () => {
  reset();
  render(<App />);
  act(() => useCounterStore.getState().incrementBy(5));
  expect(useCounterStore.getState().count).toBe(5);
  expect(count(5)).toBeInTheDocument();
  act(() => useCounterStore.getState().decrement());
  expect(useCounterStore.getState().count).toBe(4);
  expect(count(4)).toBeInTheDocument();
});
test("every change produces a new state object", () => {
  reset();
  const before = useCounterStore.getState();
  act(() => before.increment());
  expect(useCounterStore.getState()).not.toBe(before);
  expect(before.count).toBe(0);
  expect(useCounterStore.getState().count).toBe(1);
});
test("the actions survive a change", () => {
  reset();
  act(() => useCounterStore.getState().increment());
  act(() => useCounterStore.getState().increment());
  act(() => useCounterStore.getState().reset());
  expect(useCounterStore.getState().count).toBe(0);
  expect(typeof useCounterStore.getState().increment).toBe("function");
});`,
  solutions: [
    {
      label: "set with a function",
      files: { "store.js": store(good) },
      ts: {
        "store.ts": `import { create } from "zustand";

interface CounterState {
  count: number;
  increment: () => void;
  decrement: () => void;
  incrementBy: (n: number) => void;
  reset: () => void;
}

// create<State>()(…): the extra pair of parentheses is needed to infer the rest
export const useCounterStore = create<CounterState>()((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  incrementBy: (n) => set((state) => ({ count: state.count + n })),
  reset: () => set({ count: 0 }),
}));
`,
      },
      note: "<code>set(partial)</code> shallow-merges the partial into the state, so the other fields (and the actions) stay. The actions live in the store next to the data, and components pick them with a selector like any other value.",
    },
    {
      label: "get instead of an updater",
      files: {
        "store.js": `import { create } from "zustand";

export const useCounterStore = create((set, get) => ({
  count: 0,
  increment: () => set({ count: get().count + 1 }),
  decrement: () => set({ count: get().count - 1 }),
  incrementBy: (n) => set({ count: get().count + n }),
  reset: () => set({ count: 0 }),
}));
`,
      },
      note: "<code>get()</code> returns the current state at the moment you call it. Both styles are equivalent for a plain value; the updater function is the more common one.",
    },
  ],
  traps: [
    {
      label: "mutating the state",
      files: {
        "store.js": store(`  increment: () => set((state) => { state.count += 1; return state; }),
  decrement: () => set((state) => { state.count -= 1; return state; }),
  incrementBy: (n) => set((state) => { state.count += n; return state; }),
  reset: () => set((state) => { state.count = 0; return state; }),`),
      },
    },
    {
      label: "forgetting to return from set",
      files: {
        "store.js": store(`  increment: () => set((state) => { ({ count: state.count + 1 }); }),
  decrement: () => set((state) => { ({ count: state.count - 1 }); }),
  incrementBy: (n) => set((state) => { ({ count: state.count + n }); }),
  reset: () => set({ count: 0 }),`),
      },
    },
  ],
  explain:
    "A Zustand store is a plain object plus <code>set</code>. React subscribes through the hook, and the hook re-renders a component when the selected value changes. Change detection uses <code>Object.is</code>, so a mutated state looks unchanged and nothing updates. Always return a new object from <code>set</code>.",
};
