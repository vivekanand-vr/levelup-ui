import type { Challenge } from "../../types";
import { withStore } from "../shared";

const cart = (extra: string) => `import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [
      { id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 },
      { id: 7, name: "BassPro Headphones", price: 149, qty: 2 },
      { id: 12, name: "Wireless Mouse", price: 29, qty: 3 },
    ],
  },
  reducers: {
    itemRemoved(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
${extra}
  },
});

export const { itemRemoved, itemRestored } = cartSlice.actions;
export default cartSlice.reducer;
`;
const restored = `    itemRestored(state, action) {
      const { item, index } = action.payload;
      state.items.splice(index, 0, item);
    },`;
const listeners = (body: string) => `import { createListenerMiddleware } from "@reduxjs/toolkit";
import { itemRemoved, itemRestored } from "./cartSlice";
import { toastHidden, toastShown, undoClicked } from "./toastSlice";

export const UNDO_MS = 600; // a real shop would wait about 6 seconds

export const listener = createListenerMiddleware();

${body}
`;
const effect = (first: string) => `listener.startListening({
  actionCreator: itemRemoved,
  effect: async (action, { getOriginalState, cancelActiveListeners, condition, dispatch }) => {
    const { items } = getOriginalState().cart; // before the removal; only available before the first await
    const index = items.findIndex((i) => i.id === action.payload);
    if (index === -1) return;
${first}
    dispatch(toastShown(items[index].name + " removed"));
    // true when undoClicked arrives, false when the time is up
    if (await condition(undoClicked.match, UNDO_MS)) dispatch(itemRestored({ item: items[index], index }));
    dispatch(toastHidden());
  },
});`;

export const challenge: Challenge = {
  id: "w27-09",
  title: "Boss: undo",
  difficulty: 4,
  prompt: `<p>Removing a line from the cart should show <b><i>name</i> removed</b> with an <b>Undo</b> button for <code>UNDO_MS</code>. The components, the toast slice and the store are ready. Write the logic in one listener.</p>
<ul>
<li>In <code>cartSlice.js</code>, add a reducer <code>itemRestored</code> with the payload <code>{ item, index }</code>, which puts a line back <b>where it was</b>.</li>
<li>In <code>listeners.js</code>, react to <code>itemRemoved</code>: show the toast, then wait for <code>undoClicked</code>, but not longer than <code>UNDO_MS</code>. If it came, restore the line with its quantity. In both cases hide the toast.</li>
<li>Removing another line meanwhile <b>replaces</b> the toast: it gets its own full time, and Undo brings back only that last line.</li>
</ul>`,
  hint: [
    "When the effect runs, the line is already gone. <code>getOriginalState()</code> has the cart from before the action. Call it first, before any <code>await</code>.",
    "<code>await condition(undoClicked.match, UNDO_MS)</code> is <code>true</code> when the action came in time and <code>false</code> otherwise.",
    "<code>cancelActiveListeners()</code> at the start stops the older effect, which would otherwise hide the new toast too early.",
    "Putting a line back at a position: <code>state.items.splice(index, 0, item)</code>.",
  ],
  files: {
    "listeners.js": listeners("// TODO: when a line is removed, offer Undo"),
    "cartSlice.js": cart("    // TODO: itemRestored"),
    "toastSlice.js": `import { createAction, createSlice } from "@reduxjs/toolkit";

const toastSlice = createSlice({
  name: "toast",
  initialState: { text: null },
  reducers: {
    toastShown: (state, action) => ({ text: action.payload }),
    toastHidden: () => ({ text: null }),
  },
});

export const { toastShown, toastHidden } = toastSlice.actions;
// No reducer handles this action: it only tells the listener something
export const undoClicked = createAction("toast/undoClicked");
export default toastSlice.reducer;
`,
    "store.js": `import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import { listener } from "./listeners";
import toastReducer from "./toastSlice";

export const makeStore = () =>
  configureStore({
    reducer: { cart: cartReducer, toast: toastReducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listener.middleware),
  });
`,
    "App.jsx": withStore(
      `import { useDispatch, useSelector } from "react-redux";
import { itemRemoved } from "./cartSlice";
import { undoClicked } from "./toastSlice";`,
      `      <div className="space-y-4 p-4">
        <Cart />
        <Toast />
      </div>`,
      `
function Cart() {
  const items = useSelector((state) => state.cart.items);
  const dispatch = useDispatch();
  return (
    <ul className="max-w-sm divide-y divide-slate-200">
      {items.map((i) => (
        <li key={i.id} className="flex justify-between py-2">
          <span>{i.name} × {i.qty}</span>
          <button aria-label={"Remove " + i.name} onClick={() => dispatch(itemRemoved(i.id))} className="text-red-600">Remove</button>
        </li>
      ))}
    </ul>
  );
}

function Toast() {
  const text = useSelector((state) => state.toast.text);
  const dispatch = useDispatch();
  return (
    <div role="status">
      {text && (
        <p className="inline-flex gap-3 rounded bg-slate-800 px-4 py-2 text-white">
          {text} <button onClick={() => dispatch(undoClicked())} className="font-semibold text-blue-300">Undo</button>
        </p>
      )}
    </div>
  );
}
`,
    ),
  },
  entry: "App.jsx",
  tests: `
const lines = () => screen.queryAllByRole("listitem").map((li) => li.firstChild.textContent);
const remove = (name) => user.click(screen.getByRole("button", { name: "Remove " + name }));
const undo = () => user.click(screen.getByRole("button", { name: "Undo" }));
const toast = () => screen.getByRole("status").textContent;
const ALL = ["Nova X1 Smartphone × 1", "BassPro Headphones × 2", "Wireless Mouse × 3"];
test("Undo puts the line back where it was, with its quantity", async () => {
  render(<App />);
  await remove("BassPro Headphones");
  expect(lines()).toEqual([ALL[0], ALL[2]]);
  expect(toast()).toContain("BassPro Headphones removed");
  await undo();
  await waitFor(() => expect(lines()).toEqual(ALL));
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
});
test("without Undo the toast goes away and the line stays removed", async () => {
  render(<App />);
  await remove("Wireless Mouse");
  await sleep(350);
  expect(toast()).toContain("Wireless Mouse removed");
  await waitFor(() => expect(toast()).toBe(""));
  expect(lines()).toEqual(ALL.slice(0, 2));
});
test("a second removal replaces the toast and gets its own full time", async () => {
  render(<App />);
  await remove("Nova X1 Smartphone");
  await sleep(400);
  await remove("Wireless Mouse");
  expect(toast()).toContain("Wireless Mouse removed");
  await sleep(350);
  expect(toast()).toContain("Wireless Mouse removed");
  await undo();
  await waitFor(() => expect(lines()).toEqual(ALL.slice(1)));
  await sleep(300);
  expect(lines()).toEqual(ALL.slice(1));
});`,
  solutions: [
    {
      label: "one listener tells the whole story",
      files: { "cartSlice.js": cart(restored), "listeners.js": listeners(effect("    cancelActiveListeners();")) },
      note: "Read from top to bottom, the effect is the feature's description: show, wait, maybe restore, hide. With <code>setTimeout</code> and flags the same logic would be spread over several components.",
    },
  ],
  traps: [
    {
      label: "the old toast's timer hides the new toast",
      files: { "cartSlice.js": cart(restored), "listeners.js": listeners(effect("")) },
    },
    {
      label: "the line comes back at the end",
      files: {
        "cartSlice.js": cart(`    itemRestored(state, action) {
      state.items.push(action.payload.item);
    },`),
        "listeners.js": listeners(effect("    cancelActiveListeners();")),
      },
    },
  ],
};
