import type { Challenge } from "../../types";
import { cartSlice, productList } from "../../w14-redux-toolkit/shared";
import { withStore } from "../shared";

const listeners = (body: string, imports = "createListenerMiddleware, isAnyOf") => `import { ${imports} } from "@reduxjs/toolkit";
import { cartCleared, itemAdded, itemRemoved, quantityChanged } from "./cartSlice";
import { saveCart } from "./server";

export const listener = createListenerMiddleware();

${body}
`;
const store = (middleware: string) => `import { configureStore, createSlice } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import { listener } from "./listeners";

const uiSlice = createSlice({
  name: "ui",
  initialState: { menuOpen: false },
  reducers: { menuToggled: (state) => void (state.menuOpen = !state.menuOpen) },
});
export const { menuToggled } = uiSlice.actions;

export const makeStore = () =>
  configureStore({
    reducer: { cart: cartReducer, ui: uiSlice.reducer },${middleware}
  });
`;
const middleware = `
    // prepend: listeners run first, before the check for serializable actions
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listener.middleware),`;
const effect = (start: string) => `listener.startListening({
  matcher: isAnyOf(itemAdded, itemRemoved, quantityChanged, cartCleared),
  effect: async (action, { getState, cancelActiveListeners, delay }) => {
${start}    await saveCart(getState().cart.items);
  },
});`;

export const challenge: Challenge = {
  id: "w27-03",
  title: "Autosave the cart",
  difficulty: 3,
  prompt: `<p>Every change of the cart must be saved with <code>saveCart(items)</code>, whichever page made it. But a shopper who clicks five times in a second should cause <b>one</b> request, not five.</p>
<ul>
<li>In <code>listeners.js</code>, start a listener for all four cart actions. When the cart has been quiet for <b>300 ms</b>, save its current items.</li>
<li>In <code>store.js</code>, add the listener middleware to the store.</li>
<li>Other actions, such as <code>menuToggled</code>, save nothing.</li>
</ul>`,
  hint: [
    "<code>listener.startListening({ matcher: isAnyOf(itemAdded, …), effect: async (action, listenerApi) =&gt; { … } })</code>",
    "In the effect: <code>cancelActiveListeners(); await delay(300);</code> then read <code>getState().cart.items</code>. A newer action cancels the older effect while it waits.",
    "In the store: <code>middleware: (getDefaultMiddleware) =&gt; getDefaultMiddleware().prepend(listener.middleware)</code>.",
  ],
  files: {
    "listeners.js": listeners("// TODO: save the cart 300 ms after its last change"),
    "store.js": store("\n    // TODO: add listener.middleware"),
    "server.js": `// A pretend server. \`saved\` lists every cart it received.
export const saved = [];
export async function saveCart(items) {
  saved.push(items);
  console.log("saved " + items.length + " line(s)");
}
`,
    "cartSlice.js": cartSlice(),
    "App.jsx": withStore(
      `import { useDispatch } from "react-redux";
import { products } from "shopverse";
import { itemAdded } from "./cartSlice";`,
      `      <div className="p-4">
        <ProductList />
      </div>`,
      `\n${productList}\n`,
    ),
  },
  entry: "App.jsx",
  tests: `
import { makeStore, menuToggled } from "./store";
import { cartCleared, itemAdded, itemRemoved, quantityChanged } from "./cartSlice";
import { saved } from "./server";
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699 };
const mouse = { id: 12, name: "Wireless Mouse", price: 29 };
test("a burst of changes is saved once, with the final cart", async () => {
  saved.length = 0;
  const store = makeStore();
  store.dispatch(itemAdded(phone));
  await sleep(100);
  store.dispatch(itemAdded(phone));
  await sleep(100);
  store.dispatch(itemAdded(mouse));
  await sleep(180);
  expect(saved).toHaveLength(0);
  await waitFor(() => expect(saved).toHaveLength(1));
  expect(saved[0].map((i) => [i.id, i.qty])).toEqual([[1, 2], [12, 1]]);
  await sleep(350);
  expect(saved).toHaveLength(1);
});
test("every kind of cart change is saved", async () => {
  const store = makeStore();
  store.dispatch(itemAdded(phone));
  await sleep(400);
  for (const action of [quantityChanged({ id: 1, qty: 4 }), itemRemoved(1), cartCleared()]) {
    saved.length = 0;
    store.dispatch(action);
    await sleep(400);
    expect(saved).toHaveLength(1);
  }
});
test("other actions save nothing", async () => {
  saved.length = 0;
  const store = makeStore();
  store.dispatch(menuToggled());
  await sleep(400);
  expect(saved).toHaveLength(0);
});`,
  solutions: [
    {
      label: "cancelActiveListeners + delay",
      files: {
        "listeners.js": listeners(effect(`    cancelActiveListeners(); // a newer change replaces the one that is waiting
    await delay(300);
`)),
        "store.js": store(middleware),
      },
      note: "<code>delay</code> stops the effect when it is cancelled, which a <code>setTimeout</code> would not. No component knows about saving, so a new page cannot forget it.",
    },
  ],
  traps: [
    {
      label: "a delay without cancelling: five saves",
      files: { "listeners.js": listeners(effect("    await delay(300);\n")), "store.js": store(middleware) },
    },
  ],
};
