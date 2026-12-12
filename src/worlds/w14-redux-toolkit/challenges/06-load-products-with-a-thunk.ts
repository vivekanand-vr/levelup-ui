import type { Challenge } from "../../types";

const app = `import { useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { formatPrice } from "shopverse";
import productsReducer, { loadProducts } from "./productsSlice";

const makeStore = () => configureStore({ reducer: { products: productsReducer } });

function CategoryPicker() {
  const dispatch = useDispatch();
  const current = useSelector((state) => state.products.category);
  return (
    <div className="flex gap-2">
      {["Phones", "Audio", "Books"].map((c) => (
        <button
          key={c}
          aria-pressed={c === current}
          onClick={() => dispatch(loadProducts(c))}
          className="rounded-full border border-slate-300 px-3 py-1 text-sm aria-pressed:bg-blue-600 aria-pressed:text-white"
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function ProductList() {
  const dispatch = useDispatch();
  const { items, status, error, category } = useSelector((state) => state.products);

  if (status === "idle") return <p className="text-slate-500">Pick a category</p>;
  if (status === "loading") return <p className="text-slate-500">Loading products…</p>;
  if (status === "failed") {
    return (
      <div role="alert" className="space-y-2 rounded-lg bg-red-50 p-3 text-red-700">
        <p>{error}</p>
        <button onClick={() => dispatch(loadProducts(category))} className="text-sm font-medium underline">
          Try again
        </button>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-slate-200">
      {items.map((p) => (
        <li key={p.id} className="flex justify-between py-2">
          <span>{p.name}</span>
          <span className="text-slate-500">{formatPrice(p.price)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <main className="space-y-4 p-4">
        <CategoryPicker />
        <ProductList />
      </main>
    </Provider>
  );
}
`;

const solution = `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchProducts } from "shopverse";

export const loadProducts = createAsyncThunk("products/load", async (category) => {
  const { items } = await fetchProducts({ category });
  return items; // becomes action.payload of loadProducts.fulfilled
});

const productsSlice = createSlice({
  name: "products",
  initialState: { items: [], status: "idle", error: null, category: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.category = action.meta.arg; // the argument loadProducts was called with
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export default productsSlice.reducer;
`;

export const challenge: Challenge = {
  id: "w14-06",
  title: "Load products with a thunk",
  difficulty: 3,
  prompt: `<p>Load products from the fake API into the store. In <code>productsSlice.js</code>:</p>
<ol>
<li><code>loadProducts(category)</code>: an async thunk made with <code>createAsyncThunk("products/load", …)</code> that calls <code>fetchProducts({ category })</code> from <code>"shopverse"</code> and returns its <code>items</code>.</li>
<li>Handle its three actions in <code>extraReducers</code>. The state is <code>{ items, status, error, category }</code>:
<ul>
<li><b>pending</b>: <code>status: "loading"</code>, clear <code>error</code>, and set <code>category</code> to the argument (<code>action.meta.arg</code>).</li>
<li><b>fulfilled</b>: <code>status: "succeeded"</code> and <b>replace</b> <code>items</code>.</li>
<li><b>rejected</b>: <code>status: "failed"</code> and <code>error</code> set to the error's message (<code>action.error.message</code>).</li>
</ul></li>
</ol>
<p><code>App.jsx</code> is finished. It shows <b>Loading products…</b>, the list, or an alert with the message and a <b>Try again</b> button.</p>`,
  hint: [
    "<code>createAsyncThunk(type, async (arg) =&gt; { … return value; })</code> dispatches <code>pending</code> before, then <code>fulfilled</code> with the returned value, or <code>rejected</code> if it throws.",
    "Thunk actions are not created by your slice, so handle them in <code>extraReducers: (builder) =&gt; { builder.addCase(loadProducts.pending, (state, action) =&gt; { … }) … }</code>.",
    "Without a <code>rejected</code> case, a failed request leaves <code>status</code> at <code>\"loading\"</code> forever.",
  ],
  files: {
    "productsSlice.js": `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchProducts } from "shopverse";

export const loadProducts = createAsyncThunk("products/load", async (category) => {
  // TODO: call fetchProducts({ category }) and return its items
  return [];
});

const productsSlice = createSlice({
  name: "products",
  initialState: { items: [], status: "idle", error: null, category: null },
  reducers: {},
  extraReducers: (builder) => {
    // TODO: builder.addCase(loadProducts.pending, …), .fulfilled and .rejected
  },
});

export default productsSlice.reducer;
`,
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
const pick = (name) => user.click(screen.getByRole("button", { name }));
test("loading, then the products of the category", async () => {
  render(<App />);
  expect(screen.getByText("Pick a category")).toBeInTheDocument();
  api.setDelay(200);
  await pick("Audio");
  expect(screen.getByText("Loading products…")).toBeInTheDocument();
  expect(await screen.findByText("BassPro Headphones")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  expect(api.calls("fetchProducts")[0].args).toEqual({ category: "Audio" });
});
test("a new category replaces the list", async () => {
  render(<App />);
  await pick("Phones");
  expect(await screen.findByText("Pixelite 8")).toBeInTheDocument();
  await pick("Books");
  expect(await screen.findByText("SQL for Beginners")).toBeInTheDocument();
  expect(screen.queryByText("Pixelite 8")).toBeNull();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});
test("a failed request shows the error, and Try again loads the same category", async () => {
  render(<App />);
  api.failNext("The store is down");
  await pick("Books");
  expect(await screen.findByRole("alert")).toHaveTextContent("The store is down");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("The Art of Cooking")).toBeInTheDocument();
  expect(api.calls("fetchProducts").map((c) => c.args.category)).toEqual(["Books", "Books"]);
});`,
  solutions: [
    {
      label: "builder.addCase",
      files: { "productsSlice.js": solution },
      ts: {
        "productsSlice.ts": `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchProducts } from "shopverse";

type Product = { id: number; name: string; price: number };
type ProductsState = {
  items: Product[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  category: string | null;
};

// The generics type the payload (Product[]) and the argument (string)
export const loadProducts = createAsyncThunk<Product[], string>("products/load", async (category) => {
  const { items } = await fetchProducts({ category });
  return items;
});

const initialState: ProductsState = { items: [], status: "idle", error: null, category: null };

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.category = action.meta.arg; // typed as string
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload; // typed as Product[]
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Something went wrong";
      });
  },
});

export default productsSlice.reducer;
`,
      },
      note: "One <code>status</code> string instead of <code>isLoading</code> / <code>isError</code> booleans: impossible combinations cannot happen. <code>action.meta.arg</code> holds the thunk's argument in all three actions.",
    },
    {
      label: "the thunk shapes its own error",
      files: {
        "productsSlice.js": `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchProducts } from "shopverse";

export const loadProducts = createAsyncThunk("products/load", async (category, { rejectWithValue }) => {
  try {
    const result = await fetchProducts({ category });
    return result.items;
  } catch (e) {
    // rejectWithValue puts our own value in action.payload of the rejected action
    return rejectWithValue(e.message);
  }
});

const productsSlice = createSlice({
  name: "products",
  initialState: { items: [], status: "idle", error: null, category: null },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(loadProducts.pending, (state, action) => {
      state.status = "loading";
      state.error = null;
      state.category = action.meta.arg;
    });
    builder.addCase(loadProducts.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    });
    builder.addCase(loadProducts.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
    });
  },
});

export default productsSlice.reducer;
`,
      },
      note: "<code>rejectWithValue</code> is how a thunk returns a custom error (for example the response body of a failed request) instead of the serialised <code>Error</code> in <code>action.error</code>.",
    },
  ],
  traps: [
    {
      label: "no rejected case",
      files: { "productsSlice.js": solution.replace(/\n      \.addCase\(loadProducts\.rejected[\s\S]*?\}\);/, ";") },
    },
    {
      label: "appending instead of replacing",
      files: { "productsSlice.js": solution.replace("state.items = action.payload;", "state.items.push(...action.payload);") },
    },
  ],
  explain:
    "Reducers must be pure, so the request lives in the thunk, and the reducers only react to its <code>pending</code>, <code>fulfilled</code> and <code>rejected</code> actions. <code>configureStore</code> adds the thunk middleware for you, which is what makes <code>dispatch(loadProducts(\"Audio\"))</code> work.",
};
