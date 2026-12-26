import type { Challenge } from "../../types";
import { withStore } from "../shared";

const slice = (options: string) => `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchProduct } from "shopverse";

export const loadProduct = createAsyncThunk("products/load", (id) => fetchProduct(id)${options});

const productsSlice = createSlice({
  name: "products",
  initialState: { byId: {} }, // byId[id]: { status: "loading" | "ready" | "failed", product }
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProduct.pending, (state, action) => {
        state.byId[action.meta.arg] = { status: "loading" };
      })
      .addCase(loadProduct.fulfilled, (state, action) => {
        state.byId[action.meta.arg] = { status: "ready", product: action.payload };
      })
      .addCase(loadProduct.rejected, (state, action) => {
        state.byId[action.meta.arg] = { status: "failed" };
      });
  },
});

export default productsSlice.reducer;
`;

export const challenge: Challenge = {
  id: "w27-04",
  title: "Don't ask twice",
  difficulty: 2,
  prompt: `<p>Three components on the page show the same product, and each one dispatches <code>loadProduct(id)</code> when it appears. That makes three identical requests.</p>
<p>Give the thunk in <code>productsSlice.js</code> a <code>condition</code>, so it does <b>nothing</b> when the product is already loaded or is being loaded. A product whose loading <b>failed</b> may be requested again.</p>`,
  hint: [
    "The options are the third argument: <code>createAsyncThunk(\"products/load\", (id) =&gt; …, { condition: (id, { getState }) =&gt; … })</code>.",
    "Return <code>false</code> to skip. Look at <code>getState().products.byId[id]?.status</code>.",
  ],
  files: {
    "productsSlice.js": slice(" /* TODO: a condition */"),
    "ProductName.jsx": `import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadProduct } from "./productsSlice";

export default function ProductName({ id }) {
  const entry = useSelector((state) => state.products.byId[id]);
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(loadProduct(id));
  }, [id, dispatch]);

  if (entry?.status === "failed") return <button onClick={() => dispatch(loadProduct(id))}>Try again</button>;
  return <span>{entry?.product?.name ?? "…"}</span>;
}
`,
    "store.js": `import { configureStore } from "@reduxjs/toolkit";
import productsReducer from "./productsSlice";

export const makeStore = () => configureStore({ reducer: { products: productsReducer } });
`,
    "App.jsx": withStore(
      `import ProductName from "./ProductName";`,
      `      <div className="space-y-2 p-4">
        <h1 className="text-xl font-bold"><ProductName id={7} /></h1>
        <p>You are looking at: <ProductName id={7} /></p>
        <p>Goes well with: <ProductName id={12} /></p>
        <button className="rounded bg-blue-600 px-3 py-1 text-white">Buy <ProductName id={7} /></button>
      </div>`,
    ),
  },
  entry: "App.jsx",
  tests: `
import { makeStore } from "./store";
import { loadProduct } from "./productsSlice";
test("one request per product, however many components need it", async () => {
  render(<App />);
  expect(await screen.findAllByText("BassPro Headphones")).toHaveLength(3);
  expect(await screen.findByText("Wireless Mouse")).toBeInTheDocument();
  expect(api.calls("fetchProduct").map((c) => c.args[0]).sort((a, b) => a - b)).toEqual([7, 12]);
});
test("a loaded product is not loaded again", async () => {
  const store = makeStore();
  await store.dispatch(loadProduct(1));
  const before = store.getState();
  await store.dispatch(loadProduct(1));
  expect(api.calls("fetchProduct")).toHaveLength(1);
  expect(store.getState()).toBe(before);
});
test("after a failure it may be tried again", async () => {
  const store = makeStore();
  api.failNext();
  await store.dispatch(loadProduct(1));
  expect(store.getState().products.byId[1].status).toBe("failed");
  await store.dispatch(loadProduct(1));
  expect(store.getState().products.byId[1].product.name).toBe("Nova X1 Smartphone");
});`,
  solutions: [
    {
      label: "condition",
      files: {
        "productsSlice.js": slice(`, {
  // false: do nothing at all, not even a pending action
  condition: (id, { getState }) => {
    const status = getState().products.byId[id]?.status;
    return status !== "loading" && status !== "ready";
  },
}`),
      },
      note: "The rule lives in the thunk, so every caller is covered. RTK Query does this for you (and more: expiry, refetching), which is why most apps use it for server data. <code>condition</code> stays useful for thunks that are not simple requests.",
    },
  ],
  traps: [
    {
      label: "only checking for loaded data",
      files: { "productsSlice.js": slice(`, { condition: (id, { getState }) => !getState().products.byId[id]?.product }`) },
    },
    {
      label: "never trying again after a failure",
      files: { "productsSlice.js": slice(`, { condition: (id, { getState }) => !getState().products.byId[id] }`) },
    },
  ],
};
