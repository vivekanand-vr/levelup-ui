import type { Examples } from "../types";

export const examples: Examples = {
  counter: `import { useState } from "react";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";

// 1. A slice: initial state + reducers. Action creators come for free.
const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    incremented(state) {
      state.value += 1; // looks like mutation; Immer turns it into a new state
    },
    incrementedBy(state, action) {
      state.value += action.payload;
    },
  },
});
const { incremented, incrementedBy } = counterSlice.actions;

// 2. A store made of slices
const makeStore = () => configureStore({ reducer: { counter: counterSlice.reducer } });

// 3. Components read with useSelector and change with useDispatch
function Counter() {
  const value = useSelector((state) => state.counter.value);
  const dispatch = useDispatch();
  return (
    <div className="flex items-center gap-3 p-6">
      <span className="text-xl font-bold">Count: {value}</span>
      <button onClick={() => dispatch(incremented())} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">
        +1
      </button>
      <button onClick={() => dispatch(incrementedBy(10))} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
        +10
      </button>
    </div>
  );
}

// 4. <Provider> makes the store available to every component inside
export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <Counter />
    </Provider>
  );
}`,
  actions: {
    code: `counterSlice.actions.incrementedBy(10);
// → { type: "counter/incrementedBy", payload: 10 }

store.dispatch(incrementedBy(10)); // runs the incrementedBy case reducer
store.getState();                   // → { counter: { value: 10 } }`,
    norun: true,
  },
  immer: {
    code: `reducers: {
  // ✓ change the draft…
  itemAdded(state, action) {
    state.items.push(action.payload);
  },
  // ✓ …or return a whole new state
  cartCleared() {
    return { items: [] };
  },

  // ✗ both at once: an arrow without braces RETURNS the result of the assignment
  incremented: (state) => state.value++,
  // ✗ reassigning the parameter changes a local variable, not the state
  reset(state) {
    state = { items: [] };
  },
  // ✗ filter returns a new array; assign it, or nothing changes
  itemRemoved(state, action) {
    state.items.filter((i) => i.id !== action.payload);
  },
}`,
    norun: true,
  },
  selectors: `import { useState } from "react";
import { configureStore, createSelector, createSlice } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import { formatPrice, products } from "shopverse";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    itemAdded(state, action) {
      const line = state.items.find((i) => i.id === action.payload.id);
      if (line) line.qty += 1;
      else state.items.push({ id: action.payload.id, name: action.payload.name, price: action.payload.price, qty: 1 });
    },
  },
});
const { itemAdded } = cartSlice.actions;

// Plain selectors for values that already exist or are primitives
const selectItems = (state) => state.cart.items;
const selectCount = (state) => state.cart.items.reduce((n, i) => n + i.qty, 0);

// A memoised selector for a derived OBJECT: rebuilt only when the items change
const selectSummary = createSelector([selectItems], (items) => ({
  lines: items.length,
  total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
}));

function Summary() {
  const count = useSelector(selectCount);
  const { lines, total } = useSelector(selectSummary);
  return <p className="font-semibold">{count} items in {lines} lines · {formatPrice(total)}</p>;
}

function Shop() {
  const dispatch = useDispatch();
  return (
    <div className="space-y-3 p-6">
      {products.slice(0, 3).map((p) => (
        <button key={p.id} onClick={() => dispatch(itemAdded(p))} className="mr-2 rounded-lg border border-slate-300 px-3 py-1 text-sm">
          + {p.name}
        </button>
      ))}
      <Summary />
    </div>
  );
}

export default function App() {
  const [store] = useState(() => configureStore({ reducer: { cart: cartSlice.reducer } }));
  return (
    <Provider store={store}>
      <Shop />
    </Provider>
  );
}`,
  thunk: `import { useEffect, useState } from "react";
import { configureStore, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "shopverse";

// The async work lives in the thunk…
const loadCategories = createAsyncThunk("categories/load", async () => {
  return await fetchCategories(); // the return value becomes the fulfilled action's payload
});

// …and the slice reacts to its pending / fulfilled / rejected actions
const categoriesSlice = createSlice({
  name: "categories",
  initialState: { list: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadCategories.pending, (state) => {
        state.status = "loading";
      })
      .addCase(loadCategories.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(loadCategories.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

function Categories() {
  const dispatch = useDispatch();
  const { list, status, error } = useSelector((state) => state.categories);

  useEffect(() => {
    if (status === "idle") dispatch(loadCategories());
  }, [status, dispatch]);

  if (status === "failed") return <p role="alert" className="text-red-600">{error}</p>;
  if (status !== "succeeded") return <p className="text-slate-500">Loading categories…</p>;
  return (
    <ul className="flex flex-wrap gap-2">
      {list.map((c) => <li key={c} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{c}</li>)}
    </ul>
  );
}

export default function App() {
  const [store] = useState(() => configureStore({ reducer: { categories: categoriesSlice.reducer } }));
  return (
    <Provider store={store}>
      <div className="p-6">
        <Categories />
      </div>
    </Provider>
  );
}`,
  entities: {
    code: `const productsAdapter = createEntityAdapter();

const productsSlice = createSlice({
  name: "products",
  initialState: productsAdapter.getInitialState(), // { ids: [], entities: {} }
  reducers: {
    productsReceived: productsAdapter.setAll,      // replace everything
    productAdded: productsAdapter.addOne,
    productUpdated: productsAdapter.updateOne,     // payload: { id, changes }
    productRemoved: productsAdapter.removeOne,     // payload: id
  },
});

// state.products → { ids: [1, 2], entities: { 1: { id: 1, … }, 2: { id: 2, … } } }

export const { selectAll, selectById, selectTotal } =
  productsAdapter.getSelectors((state) => state.products);`,
    norun: true,
  },
  typed: {
    code: `// store.ts
import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import cartReducer from "./cartSlice";

export const makeStore = () => configureStore({ reducer: { cart: cartReducer } });

// Inferred from the store, so they stay right as slices are added
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

// Use these instead of the plain hooks: state is RootState, dispatch accepts thunks
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

// cartSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type CartState = { items: { id: number; name: string; price: number; qty: number }[] };
const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    itemRemoved(state, action: PayloadAction<number>) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
  },
});`,
    ts: true,
    norun: true,
  },
  testing: {
    code: `// store.js: a factory, not a single store
export const makeStore = (preloadedState) =>
  configureStore({ reducer: { cart: cartReducer }, preloadedState });

// App.jsx: one store per mounted app
export default function App() {
  const [store] = useState(() => makeStore());
  return <Provider store={store}><Shop /></Provider>;
}

// a test: its own store, starting from exactly the state it needs
const store = makeStore({ cart: { items: [{ id: 1, name: "Nova X1", price: 699, qty: 2 }] } });
render(<Provider store={store}><Shop /></Provider>);
expect(screen.getByText("Cart (2)")).toBeInTheDocument();`,
    norun: true,
  },
};
