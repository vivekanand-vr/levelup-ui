import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w14-01",
  title: "Your first slice",
  difficulty: 1,
  prompt: `<p><code>App.jsx</code> is finished: it creates a store and shows a counter. Write the slice in <code>counterSlice.js</code> with <code>createSlice</code>:</p>
<ul>
<li><code>name: "counter"</code> and the initial state <code>{ value: 0 }</code> (already there).</li>
<li><code>incremented</code> adds 1, <code>decremented</code> subtracts 1, and <code>incrementedBy</code> adds its payload, so <code>incrementedBy(5)</code> adds 5.</li>
<li>Export the three action creators by name and the reducer as the default export.</li>
</ul>
<p>The page shows <b>Count: 0</b> and the buttons <b>Decrease</b>, <b>Increase</b> and <b>Add 5</b>.</p>`,
  hint: [
    "Each case reducer receives <code>(state, action)</code>. Immer lets you write <code>state.value += 1</code>.",
    "The payload of <code>incrementedBy(5)</code> is <code>action.payload</code>.",
    "Use a block body: <code>incremented: (state) =&gt; { state.value += 1; }</code>. An arrow without braces <i>returns</i> the result of <code>state.value++</code>.",
  ],
  files: {
    "counterSlice.js": `import { createSlice } from "@reduxjs/toolkit";

export const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    // TODO: incremented, decremented and incrementedBy (the payload is the amount)
  },
});

export const { incremented, decremented, incrementedBy } = counterSlice.actions;
export default counterSlice.reducer;
`,
    "App.jsx": `import { useState } from "react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import counterReducer, { decremented, incremented, incrementedBy } from "./counterSlice";

const makeStore = () => configureStore({ reducer: { counter: counterReducer } });

function Counter() {
  const value = useSelector((state) => state.counter.value);
  const dispatch = useDispatch();
  const button = "rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50";

  return (
    <div className="flex flex-col items-start gap-3 p-6">
      <p className="text-2xl font-bold">Count: {value}</p>
      <div className="flex gap-2">
        <button className={button} onClick={() => dispatch(decremented())}>Decrease</button>
        <button className={button} onClick={() => dispatch(incremented())}>Increase</button>
        <button className={button} onClick={() => dispatch(incrementedBy(5))}>Add 5</button>
      </div>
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
  entry: "App.jsx",
  tests: `
import reducer, { decremented, incremented, incrementedBy } from "./counterSlice";
const init = () => reducer(undefined, { type: "@@init" });
test("the reducer starts at 0", () => {
  expect(init()).toEqual({ value: 0 });
});
test("incremented, decremented and incrementedBy update the value", () => {
  let s = init();
  s = reducer(s, incremented());
  s = reducer(s, incremented());
  s = reducer(s, decremented());
  s = reducer(s, incrementedBy(5));
  expect(s).toEqual({ value: 6 });
  expect(reducer({ value: 10 }, incrementedBy(-3))).toEqual({ value: 7 });
});
test("action types are named after the slice", () => {
  expect(incremented().type).toBe("counter/incremented");
  expect(incrementedBy(3)).toEqual({ type: "counter/incrementedBy", payload: 3 });
});
test("the buttons update the count", async () => {
  render(<App />);
  expect(screen.getByText("Count: 0")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Increase" }));
  await user.click(screen.getByRole("button", { name: "Increase" }));
  await user.click(screen.getByRole("button", { name: "Decrease" }));
  await user.click(screen.getByRole("button", { name: "Add 5" }));
  expect(screen.getByText("Count: 6")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "mutating syntax (Immer)",
      files: {
        "counterSlice.js": `import { createSlice } from "@reduxjs/toolkit";

export const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    incremented(state) {
      state.value += 1;
    },
    decremented(state) {
      state.value -= 1;
    },
    incrementedBy(state, action) {
      state.value += action.payload;
    },
  },
});

export const { incremented, decremented, incrementedBy } = counterSlice.actions;
export default counterSlice.reducer;
`,
      },
      ts: {
        "counterSlice.ts": `import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type CounterState = { value: number };

const initialState: CounterState = { value: 0 };

export const counterSlice = createSlice({
  name: "counter",
  initialState,
  reducers: {
    incremented(state) {
      state.value += 1;
    },
    decremented(state) {
      state.value -= 1;
    },
    // PayloadAction<number> types action.payload, and the action creator: incrementedBy(5)
    incrementedBy(state, action: PayloadAction<number>) {
      state.value += action.payload;
    },
  },
});

export const { incremented, decremented, incrementedBy } = counterSlice.actions;
export default counterSlice.reducer;
`,
      },
      note: "It <i>looks</i> like mutation, but <code>createSlice</code> runs every case reducer through Immer: you change a draft, and Immer builds a new, frozen state object from your changes. The old state is never touched.",
    },
    {
      label: "returning new state",
      files: {
        "counterSlice.js": `import { createSlice } from "@reduxjs/toolkit";

export const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    incremented: (state) => ({ value: state.value + 1 }),
    decremented: (state) => ({ value: state.value - 1 }),
    incrementedBy: (state, action) => ({ value: state.value + action.payload }),
  },
});

export const { incremented, decremented, incrementedBy } = counterSlice.actions;
export default counterSlice.reducer;
`,
      },
      note: "Returning a brand-new state is allowed too, as in a classic reducer. Do one or the other: change the draft <b>or</b> return a new value, never both.",
    },
  ],
  traps: [
    {
      label: "an arrow function that returns the mutation",
      files: {
        "counterSlice.js": `import { createSlice } from "@reduxjs/toolkit";

export const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    incremented: (state) => state.value++,
    decremented: (state) => state.value--,
    incrementedBy: (state, action) => { state.value += action.payload; },
  },
});

export const { incremented, decremented, incrementedBy } = counterSlice.actions;
export default counterSlice.reducer;
`,
      },
    },
    {
      label: "reading the payload from the wrong place",
      files: {
        "counterSlice.js": `import { createSlice } from "@reduxjs/toolkit";

export const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    incremented(state) { state.value += 1; },
    decremented(state) { state.value -= 1; },
    incrementedBy(state, action) { state.value += action.amount; },
  },
});

export const { incremented, decremented, incrementedBy } = counterSlice.actions;
export default counterSlice.reducer;
`,
      },
    },
  ],
  explain:
    "A slice bundles a piece of state, the reducers that change it and the matching action creators. <code>incrementedBy(5)</code> creates <code>{ type: \"counter/incrementedBy\", payload: 5 }</code>; dispatching it runs your case reducer.",
};
