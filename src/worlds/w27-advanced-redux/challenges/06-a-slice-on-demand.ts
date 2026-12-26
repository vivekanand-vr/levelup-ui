import type { Challenge } from "../../types";
import { cartSlice } from "../../w14-redux-toolkit/shared";
import { withStore } from "../shared";

const reducer = (body: string) => `${body}
`;
const wishlistSlice = (tail: string, imports = "") => `import { createSlice } from "@reduxjs/toolkit";
${imports}
const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: [], // product ids
  reducers: {
    wishToggled(state, action) {
      const i = state.indexOf(action.payload);
      if (i === -1) state.push(action.payload);
      else state.splice(i, 1);
    },
  },
  selectors: {
    selectWishlist: (state) => state,
  },
});

export const { wishToggled } = wishlistSlice.actions;
${tail}
`;
const cart = cartSlice().replace("export default cartSlice.reducer;", "export default cartSlice;");

export const challenge: Challenge = {
  id: "w27-06",
  title: "A slice on demand",
  difficulty: 3,
  prompt: `<p>The wish list page is loaded with <code>React.lazy</code>, but its slice is in the store from the start, so every visitor downloads it. Load the slice together with the page.</p>
<ul>
<li>In <code>reducer.js</code>, build <code>rootReducer</code> with <code>combineSlices</code> from the cart slice only.</li>
<li>In <code>wishlistSlice.js</code>, inject the slice into <code>rootReducer</code>, and export <code>selectWishlist</code> from the <b>injected</b> slice.</li>
</ul>
<p>Before the wish list opens, the state is only <code>{ cart }</code>.</p>`,
  hint: [
    "<code>combineSlices(cartSlice)</code> uses the slice's name as the key: <code>export const rootReducer = combineSlices(cartSlice);</code>",
    "<code>const injected = wishlistSlice.injectInto(rootReducer);</code> then <code>export const { selectWishlist } = injected.selectors;</code>",
    "Import direction matters: <code>wishlistSlice.js</code> imports <code>reducer.js</code>, never the other way around.",
  ],
  files: {
    "reducer.js": reducer(`import { combineReducers } from "@reduxjs/toolkit";
import cartSlice from "./cartSlice";
import wishlistSlice from "./wishlistSlice";

// TODO: combineSlices, without the wish list
export const rootReducer = combineReducers({ cart: cartSlice.reducer, wishlist: wishlistSlice.reducer });`),
    "wishlistSlice.js": wishlistSlice(`// TODO: inject the slice into rootReducer
export const { selectWishlist } = wishlistSlice.selectors;
export default wishlistSlice;`),
    "Wishlist.jsx": `import { useDispatch, useSelector } from "react-redux";
import { products } from "shopverse";
import { selectWishlist, wishToggled } from "./wishlistSlice";

export default function Wishlist() {
  const ids = useSelector(selectWishlist);
  const dispatch = useDispatch();
  return (
    <section className="space-y-1">
      <h2 className="font-semibold">Wish list ({ids.length})</h2>
      {products.slice(0, 4).map((p) => (
        <label key={p.id} className="block">
          <input type="checkbox" checked={ids.includes(p.id)} onChange={() => dispatch(wishToggled(p.id))} /> {p.name}
        </label>
      ))}
    </section>
  );
}
`,
    "cartSlice.js": cart,
    "store.js": `import { configureStore } from "@reduxjs/toolkit";
import { rootReducer } from "./reducer";

export const makeStore = () => configureStore({ reducer: rootReducer });
`,
    "App.jsx": withStore(
      `import { lazy, Suspense } from "react";`,
      `      <Page />`,
      `
const Wishlist = lazy(() => import("./Wishlist"));

function Page() {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3 p-4">
      <button onClick={() => setOpen(!open)} className="rounded bg-blue-600 px-3 py-1 text-white">{open ? "Close" : "Open"} wish list</button>
      {open && (
        <Suspense fallback={<p>Loading…</p>}>
          <Wishlist />
        </Suspense>
      )}
    </div>
  );
}
`,
    ),
  },
  entry: "App.jsx",
  tests: `
import { makeStore } from "./store";
import { itemAdded } from "./cartSlice";
test("at the start the store knows only the cart", () => {
  const store = makeStore();
  store.dispatch(itemAdded({ id: 1, name: "Nova X1 Smartphone", price: 699 }));
  expect(Object.keys(store.getState())).toEqual(["cart"]);
  expect(store.getState().cart.items).toHaveLength(1);
});
test("the wish list works once its page has loaded, and survives closing", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Open wish list" }));
  expect(await screen.findByRole("heading", { name: "Wish list (0)" })).toBeInTheDocument();
  await user.click(screen.getByRole("checkbox", { name: "Pixelite 8" }));
  expect(screen.getByRole("heading", { name: "Wish list (1)" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Close wish list" }));
  await user.click(screen.getByRole("button", { name: "Open wish list" }));
  expect(await screen.findByRole("checkbox", { name: "Pixelite 8" })).toBeChecked();
});
test("the selector works before any wish list action", async () => {
  const { selectWishlist } = await import("./wishlistSlice");
  expect(selectWishlist(makeStore().getState())).toEqual([]);
  expect(selectWishlist({ cart: { items: [] } })).toEqual([]);
});`,
  solutions: [
    {
      label: "combineSlices + injectInto",
      files: {
        "reducer.js": reducer(`import { combineSlices } from "@reduxjs/toolkit";
import cartSlice from "./cartSlice";

export const rootReducer = combineSlices(cartSlice);`),
        "wishlistSlice.js": wishlistSlice(
          `
// Runs when this file is loaded, which is when the wish list page is opened
const injected = wishlistSlice.injectInto(rootReducer);
export const { selectWishlist } = injected.selectors;`,
          `import { rootReducer } from "./reducer";\n`,
        ),
      },
      note: "The new key appears in the state with the next action. Until then the injected selectors return the slice's initial state, so the page never sees <code>undefined</code>.",
    },
  ],
  traps: [
    {
      label: "the selector of the slice that was not injected",
      files: {
        "reducer.js": reducer(`import { combineSlices } from "@reduxjs/toolkit";
import cartSlice from "./cartSlice";

export const rootReducer = combineSlices(cartSlice);`),
        "wishlistSlice.js": wishlistSlice(
          `
wishlistSlice.injectInto(rootReducer);
export const { selectWishlist } = wishlistSlice.selectors;`,
          `import { rootReducer } from "./reducer";\n`,
        ),
      },
    },
  ],
};
