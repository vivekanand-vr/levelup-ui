import type { Challenge } from "../../types";

const app = `import { useState } from "react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import { products } from "shopverse";
import productsReducer, {
  productRemoved,
  productsReceived,
  productUpdated,
  selectAllProducts,
  selectProductById,
  selectProductCount,
} from "./productsSlice";

const makeStore = () => configureStore({ reducer: { products: productsReducer } });

function Featured({ id }) {
  const product = useSelector((state) => selectProductById(state, id));
  if (!product) return null;
  return (
    <p className="rounded-lg bg-amber-50 p-3 text-sm">
      Featured: {product.name} ({product.stock > 0 ? product.stock + " in stock" : "sold out"})
    </p>
  );
}

function Catalogue() {
  const dispatch = useDispatch();
  const list = useSelector(selectAllProducts);
  const count = useSelector(selectProductCount);

  return (
    <main className="space-y-3 p-4">
      <div className="flex gap-2">
        <button onClick={() => dispatch(productsReceived(products.slice(0, 6)))} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white">
          Load catalogue
        </button>
        <button onClick={() => dispatch(productsReceived(products.slice(0, 3)))} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
          Load phones only
        </button>
      </div>
      <p className="font-semibold">{count} products</p>
      <Featured id={2} />
      <ul className="divide-y divide-slate-200">
        {list.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-2">
            <span className="flex-1">{p.name}</span>
            <span className="text-sm text-slate-500">{p.stock > 0 ? p.stock + " in stock" : "Sold out"}</span>
            <button
              aria-label={"Mark " + p.name + " sold out"}
              onClick={() => dispatch(productUpdated({ id: p.id, changes: { stock: 0 } }))}
              className="text-sm text-amber-700"
            >
              Sold out
            </button>
            <button aria-label={"Remove " + p.name} onClick={() => dispatch(productRemoved(p.id))} className="text-sm text-red-600">
              Remove
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <Catalogue />
    </Provider>
  );
}
`;

const solution = (received: string, updated: string) => `import { createEntityAdapter, createSlice } from "@reduxjs/toolkit";

// Stores products as { ids: [1, 2, …], entities: { 1: {…}, 2: {…} } }
const productsAdapter = createEntityAdapter();

const productsSlice = createSlice({
  name: "products",
  initialState: productsAdapter.getInitialState(),
  reducers: {
    productsReceived: ${received},
    productUpdated: ${updated},
    productRemoved: productsAdapter.removeOne,
  },
});

export const { productsReceived, productUpdated, productRemoved } = productsSlice.actions;
export default productsSlice.reducer;

// Ready-made selectors, given where the slice lives in the store
export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectTotal: selectProductCount,
} = productsAdapter.getSelectors((state) => state.products);
`;

export const challenge: Challenge = {
  id: "w14-08",
  title: "Normalise with an entity adapter",
  difficulty: 3,
  prompt: `<p>Store the catalogue <b>normalised</b>: an <code>ids</code> array plus an <code>entities</code> lookup by id, so finding or updating one product does not scan a list. Use <code>createEntityAdapter</code> in <code>productsSlice.js</code>:</p>
<ul>
<li>The initial state comes from the adapter, so the slice state is <code>{ ids: [], entities: {} }</code>.</li>
<li><code>productsReceived(products)</code> <b>replaces</b> the whole catalogue.</li>
<li><code>productUpdated({ id, changes })</code> changes only the given fields; <code>productRemoved(id)</code> removes one.</li>
<li>Export the selectors <code>selectAllProducts</code>, <code>selectProductById(state, id)</code> and <code>selectProductCount</code>. They take the whole store state; the slice lives at <code>state.products</code>.</li>
</ul>
<p>The page shows <b>6 products</b>, rows like <b>12 in stock</b> or <b>Sold out</b>, and a featured product.</p>`,
  hint: [
    "<code>const productsAdapter = createEntityAdapter();</code> then <code>initialState: productsAdapter.getInitialState()</code>.",
    "Adapter methods are ready-made case reducers: <code>productsReceived: productsAdapter.setAll</code>. <code>addMany</code> would keep the old products.",
    "<code>updateOne</code> takes <code>{ id, changes }</code>; <code>productsAdapter.getSelectors((state) =&gt; state.products)</code> returns <code>selectAll</code>, <code>selectById</code> and <code>selectTotal</code>.",
  ],
  files: {
    "productsSlice.js": `import { createEntityAdapter, createSlice } from "@reduxjs/toolkit";

// TODO: create the adapter and use it for the initial state, the reducers and the selectors

const productsSlice = createSlice({
  name: "products",
  initialState: { list: [] },
  reducers: {
    productsReceived(state, action) {
      state.list = action.payload;
    },
    productUpdated() {},
    productRemoved() {},
  },
});

export const { productsReceived, productUpdated, productRemoved } = productsSlice.actions;
export default productsSlice.reducer;

export const selectAllProducts = (state) => state.products.list;
export const selectProductById = (state, id) => undefined;
export const selectProductCount = (state) => 0;
`,
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
import reducer, { productRemoved, productsReceived, productUpdated, selectAllProducts, selectProductById, selectProductCount } from "./productsSlice";
import { products } from "shopverse";
const init = () => reducer(undefined, { type: "@@init" });
const wrap = (s) => ({ products: s });
const mark = (name) => user.click(screen.getByRole("button", { name: "Mark " + name + " sold out" }));
test("the state is normalised: ids and entities", () => {
  expect(init()).toEqual({ ids: [], entities: {} });
  const s = reducer(init(), productsReceived(products.slice(0, 3)));
  expect(s.ids).toEqual([1, 2, 3]);
  expect(s.entities[2].name).toBe("Nova X1 Pro");
});
test("productsReceived replaces the catalogue", () => {
  let s = reducer(init(), productsReceived(products.slice(0, 6)));
  s = reducer(s, productsReceived(products.slice(4, 7)));
  expect(selectAllProducts(wrap(s)).map((p) => p.id)).toEqual([5, 6, 7]);
  expect(selectProductCount(wrap(s))).toBe(3);
});
test("productUpdated changes only the given fields; productRemoved removes one", () => {
  let s = reducer(init(), productsReceived(products.slice(0, 3)));
  s = reducer(s, productUpdated({ id: 2, changes: { stock: 0 } }));
  const pro = selectProductById(wrap(s), 2);
  expect([pro.id, pro.name, pro.price, pro.stock]).toEqual([2, "Nova X1 Pro", 999, 0]);
  s = reducer(s, productRemoved(1));
  expect(selectAllProducts(wrap(s)).map((p) => p.id)).toEqual([2, 3]);
  expect(selectProductById(wrap(s), 1)).toBeUndefined();
});
test("the catalogue on screen", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Load catalogue" }));
  expect(screen.getByText("6 products")).toBeInTheDocument();
  expect(screen.getByText("Featured: Nova X1 Pro (12 in stock)")).toBeInTheDocument();
  await mark("Nova X1 Pro");
  expect(screen.getByText("Featured: Nova X1 Pro (sold out)")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Remove AeroBook 14" }));
  expect(screen.getByText("5 products")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Load phones only" }));
  expect(screen.getByText("3 products")).toBeInTheDocument();
  expect(screen.getByText("Featured: Nova X1 Pro (12 in stock)")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "adapter methods as reducers",
      files: { "productsSlice.js": solution("productsAdapter.setAll", "productsAdapter.updateOne") },
      ts: {
        "productsSlice.ts": `import { createEntityAdapter, createSlice } from "@reduxjs/toolkit";

export type Product = { id: number; name: string; price: number; stock: number };

// The type parameter tells the adapter what it stores; ids are taken from product.id
const productsAdapter = createEntityAdapter<Product>();

const productsSlice = createSlice({
  name: "products",
  initialState: productsAdapter.getInitialState(),
  reducers: {
    productsReceived: productsAdapter.setAll,
    productUpdated: productsAdapter.updateOne,
    productRemoved: productsAdapter.removeOne,
  },
});

export const { productsReceived, productUpdated, productRemoved } = productsSlice.actions;
export default productsSlice.reducer;

type StateWithProducts = { products: ReturnType<typeof productsSlice.reducer> };

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectTotal: selectProductCount,
} = productsAdapter.getSelectors((state: StateWithProducts) => state.products);
`,
      },
      note: "Adapter methods have the <code>(state, action)</code> signature of a case reducer, so they can be used directly. Their selectors are memoised for you.",
    },
    {
      label: "calling the adapter inside reducers",
      files: {
        "productsSlice.js": solution(
          `(state, action) => {
      productsAdapter.setAll(state, action.payload);
    }`,
          `(state, action) => {
      const { id, changes } = action.payload;
      // entities is a lookup, so one product is one property access away
      if (state.entities[id]) Object.assign(state.entities[id], changes);
    }`,
        ),
      },
      note: "Inside your own case reducer, adapter methods accept the draft and the data (<code>setAll(state, products)</code>). And with <code>entities</code> keyed by id, a manual update is a direct lookup, no <code>find</code> needed.",
    },
  ],
  traps: [
    {
      label: "addMany keeps the old catalogue",
      files: { "productsSlice.js": solution("productsAdapter.addMany", "productsAdapter.updateOne") },
    },
    {
      label: "setOne replaces the whole product",
      files: {
        "productsSlice.js": solution(
          "productsAdapter.setAll",
          `(state, action) => {
      productsAdapter.setOne(state, { id: action.payload.id, ...action.payload.changes });
    }`,
        ),
      },
    },
  ],
  explain:
    "A normalised store keeps each product exactly once, by id. Lists are arrays of ids, so updating a product updates it everywhere it is shown. <code>createEntityAdapter</code> writes the bookkeeping (<code>ids</code> order, <code>entities</code> lookup) and the selectors for you.",
};
