import type { Challenge } from "../../types";

const counterSlice = `import { createSlice } from "@reduxjs/toolkit";

export const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    incremented(state) {
      state.value += 1;
    },
  },
});

export const { incremented } = counterSlice.actions;
export default counterSlice.reducer;
`;

const counter = `function Counter() {
  const value = useSelector((state) => state.counter.value);
  const dispatch = useDispatch();
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
      <span className="font-semibold">Count: {value}</span>
      <button
        onClick={() => dispatch(incremented())}
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Increase
      </button>
    </div>
  );
}`;

export const challenge: Challenge = {
  id: "w14-02",
  title: "Plug in the store",
  difficulty: 1,
  prompt: `<p>The slice and the <code>Counter</code> component are done, but nothing connects them. Two steps:</p>
<ol>
<li>In <code>store.js</code>, make <code>makeStore()</code> return a new store from <code>configureStore</code>, with the counter reducer under the key <code>counter</code>. Every call returns a <b>fresh</b> store.</li>
<li>In <code>App.jsx</code>, create one store when <code>App</code> mounts and wrap <code>&lt;Counter /&gt;</code> in <code>&lt;Provider store={…}&gt;</code>. Two <code>&lt;App /&gt;</code>s on one page must not share a count.</li>
</ol>`,
  hint: [
    "<code>return configureStore({ reducer: { counter: counterReducer } });</code>",
    "<code>useSelector</code> and <code>useDispatch</code> find the store through <code>&lt;Provider&gt;</code>. Without it they throw.",
    "Create the store once per <code>App</code>: <code>const [store] = useState(makeStore);</code>. A store created at module level would be shared by every <code>App</code>.",
  ],
  files: {
    "store.js": `import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./counterSlice";

export function makeStore() {
  // TODO: return configureStore({ … }) with counterReducer under the key "counter"
}
`,
    "App.jsx": `import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { incremented } from "./counterSlice";
import { makeStore } from "./store";

${counter}

export default function App() {
  // TODO: create a store with makeStore() once, and wrap <Counter /> in <Provider store={…}>
  return <Counter />;
}
`,
    "counterSlice.js": counterSlice,
  },
  entry: "App.jsx",
  tests: `
import { makeStore } from "./store";
import { incremented } from "./counterSlice";
test("makeStore() builds a store with the counter state", () => {
  const store = makeStore();
  expect(store.getState()).toEqual({ counter: { value: 0 } });
  store.dispatch(incremented());
  expect(store.getState().counter.value).toBe(1);
});
test("every makeStore() call returns a fresh store", () => {
  const a = makeStore();
  a.dispatch(incremented());
  expect(makeStore().getState().counter.value).toBe(0);
});
test("the app shows and updates the count", async () => {
  render(<App />);
  expect(screen.getByText("Count: 0")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(screen.getByText("Count: 1")).toBeInTheDocument();
});
test("each App has its own store", async () => {
  render(<><App /><App /></>);
  await user.click(screen.getAllByRole("button", { name: "Increase" })[0]);
  expect(screen.getAllByText("Count: 1")).toHaveLength(1);
  expect(screen.getAllByText("Count: 0")).toHaveLength(1);
});`,
  solutions: [
    {
      label: "useState",
      files: {
        "store.js": `import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./counterSlice";

export function makeStore() {
  return configureStore({
    reducer: { counter: counterReducer },
  });
}
`,
        "App.jsx": `import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { incremented } from "./counterSlice";
import { makeStore } from "./store";

${counter}

export default function App() {
  // The initializer runs once, on the first render; later renders keep the same store.
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <Counter />
    </Provider>
  );
}
`,
      },
      ts: {
        "store.ts": `import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import counterReducer from "./counterSlice";

export function makeStore() {
  return configureStore({
    reducer: { counter: counterReducer },
  });
}

// Types inferred from the store itself, so they stay correct as slices are added
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

// Typed hooks: use these in components instead of the plain ones
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
`,
        "App.tsx": `import { useState } from "react";
import { Provider } from "react-redux";
import { incremented } from "./counterSlice";
import { makeStore, useAppDispatch, useAppSelector } from "./store";

function Counter() {
  const value = useAppSelector((state) => state.counter.value); // state is typed as RootState
  const dispatch = useAppDispatch();
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
      <span className="font-semibold">Count: {value}</span>
      <button
        onClick={() => dispatch(incremented())}
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Increase
      </button>
    </div>
  );
}

export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <Counter />
    </Provider>
  );
}
`,
      },
      note: "Exporting a <code>makeStore()</code> factory instead of one store lets every test, and every server request in frameworks like Next.js, start from a clean store. In TypeScript mode, see how <code>RootState</code>, <code>AppDispatch</code> and the typed hooks are derived from it.",
    },
    {
      label: "useRef",
      files: {
        "store.js": `import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./counterSlice";

export const makeStore = () => configureStore({ reducer: { counter: counterReducer } });
`,
        "App.jsx": `import { useRef } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { incremented } from "./counterSlice";
import { makeStore } from "./store";

${counter}

export default function App() {
  const storeRef = useRef(null);
  if (!storeRef.current) storeRef.current = makeStore(); // create it on the first render only
  return (
    <Provider store={storeRef.current}>
      <Counter />
    </Provider>
  );
}
`,
      },
      note: "The pattern from the Redux docs for Next.js: a ref that is filled on the first render. <code>useState(makeStore)</code> does the same in one line.",
    },
  ],
  traps: [
    {
      label: "no Provider",
      files: {
        "store.js": `import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./counterSlice";

export const makeStore = () => configureStore({ reducer: { counter: counterReducer } });
`,
      },
    },
    {
      label: "one store for every App",
      files: {
        "store.js": `import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./counterSlice";

export const makeStore = () => configureStore({ reducer: { counter: counterReducer } });
`,
        "App.jsx": `import { Provider, useDispatch, useSelector } from "react-redux";
import { incremented } from "./counterSlice";
import { makeStore } from "./store";

${counter}

const store = makeStore();

export default function App() {
  return (
    <Provider store={store}>
      <Counter />
    </Provider>
  );
}
`,
      },
    },
    {
      label: "a new store on every render",
      files: {
        "store.js": `import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./counterSlice";

export const makeStore = () => configureStore({ reducer: { counter: counterReducer } });
`,
        "App.jsx": `import { useReducer } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { incremented } from "./counterSlice";
import { makeStore } from "./store";

${counter}

export default function App() {
  const [, rerender] = useReducer((n) => n + 1, 0);
  return (
    <div onClick={rerender}>
      <Provider store={makeStore()}>
        <Counter />
      </Provider>
    </div>
  );
}
`,
      },
    },
  ],
  explain:
    "<code>&lt;Provider&gt;</code> puts the store in React context; <code>useSelector</code> and <code>useDispatch</code> read it from there. Creating the store <i>during</i> render (without <code>useState</code> or a ref) would throw the whole state away on every re-render.",
};
