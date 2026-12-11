import type { Challenge } from "../../types";
import { SOLUTION } from "../project";
import { broken, ticket } from "../ticket";

export const challenge: Challenge = ticket({
  stage: 3,
  title: "The cart is a Redux store",
  difficulty: 3,
  story: "As a shopper, I can have a cart that remembers what I add while I move between pages.",
  context: `<p>The root layout already wraps the whole app in <code>&lt;StoreProvider&gt;</code>. Server Components cannot read a Redux store, so the cart lives in the browser, and client components reach it through the provider. Write three files:</p>
<ul>
<li><code>lib/cartSlice.js</code> (World 14): the slice <code>cart</code> with <code>{ items: [] }</code>, items <code>{ id, name, price, stock, qty }</code>. <code>itemAdded(product)</code> takes <code>{ id, name, price, stock }</code> (adds <code>qty: 1</code>, or raises it, never above <code>stock</code>; a product with no stock is not added). <code>quantityChanged({ id, qty })</code> (clamped to <code>stock</code>; <code>qty</code> 0 or less removes the line), <code>itemRemoved(id)</code>, <code>cartCleared()</code>. Selectors on the whole state: <code>selectCartItems</code>, <code>selectCartCount</code> (total quantity), <code>selectCartTotal</code>, <code>selectQtyInCart(state, id)</code> (0 when absent).</li>
<li><code>lib/store.js</code>: <code>makeStore(preloadedState)</code> returns a <b>new</b> store each call.</li>
<li><code>components/StoreProvider.jsx</code> (a Client Component): creates one store when it mounts, and provides it with <code>react-redux</code>'s <code>Provider</code>.</li>
</ul>`,
  criteria: [
    "The slice reducer, actions and selectors behave as described, and every action keeps the old state unchanged.",
    "<code>makeStore()</code> gives <code>{ cart: { items: [] } }</code>; every call is a new store; <code>makeStore({ cart: … })</code> starts from that state.",
    "Components inside <code>&lt;StoreProvider&gt;</code> can use <code>useSelector</code> and <code>useDispatch</code>. Two providers on one page have <b>separate</b> carts.",
  ],
  entry: "lib/cartSlice.js",
  hint: [
    "The reducers are World 14's cart slice with one more rule: <code>Math.min(stock, …)</code>.",
    "<code>const [store] = useState(() =&gt; makeStore());</code> creates the store once per provider; a store at module level would be shared by every <code>StoreProvider</code>.",
  ],
  tests: `
import reducer, { cartCleared, itemAdded, itemRemoved, quantityChanged, selectCartCount, selectCartItems, selectCartTotal, selectQtyInCart } from "./lib/cartSlice";
import { makeStore } from "./lib/store";
import StoreProvider from "./components/StoreProvider";
import { useDispatch, useSelector } from "react-redux";
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699, stock: 3 };
const mouse = { id: 12, name: "Wireless Mouse", price: 29, stock: 210 };
const init = () => reducer(undefined, { type: "@@init" });
const state = (actions) => ({ cart: actions.reduce(reducer, init()) });
test("the cart starts empty", () => {
  expect(init()).toEqual({ items: [] });
});
test("itemAdded adds a line with qty 1 and keeps the stock; adding again raises the qty", () => {
  expect(reducer(init(), itemAdded(phone)).items).toEqual([{ ...phone, qty: 1 }]);
  expect(reducer(reducer(init(), itemAdded(phone)), itemAdded(phone)).items[0].qty).toBe(2);
});
test("the quantity never goes above the stock, and a product with no stock is not added", () => {
  const full = [1, 2, 3, 4, 5].reduce((s) => reducer(s, itemAdded(phone)), init());
  expect(full.items[0].qty).toBe(3);
  expect(reducer(init(), itemAdded({ id: 3, name: "Pixelite 8", price: 549, stock: 0 })).items).toEqual([]);
});
test("quantityChanged sets the quantity, clamps it to the stock, and 0 removes the line", () => {
  const s = state([itemAdded(phone), itemAdded(mouse)]);
  expect(reducer(s.cart, quantityChanged({ id: 12, qty: 5 })).items[1].qty).toBe(5);
  expect(reducer(s.cart, quantityChanged({ id: 1, qty: 99 })).items[0].qty).toBe(3);
  expect(reducer(s.cart, quantityChanged({ id: 1, qty: 0 })).items.map((i) => i.id)).toEqual([12]);
  expect(reducer(s.cart, quantityChanged({ id: 99, qty: 2 }))).toEqual(s.cart);
});
test("itemRemoved and cartCleared; the old state is never changed", () => {
  const before = state([itemAdded(phone), itemAdded(mouse)]);
  const frozen = JSON.stringify(before);
  expect(reducer(before.cart, itemRemoved(1)).items.map((i) => i.id)).toEqual([12]);
  expect(reducer(before.cart, cartCleared())).toEqual({ items: [] });
  expect(JSON.stringify(before)).toBe(frozen);
});
test("the selectors", () => {
  const s = state([itemAdded(phone), itemAdded(phone), itemAdded(mouse)]);
  expect(selectCartItems(s)).toHaveLength(2);
  expect(selectCartCount(s)).toBe(3);
  expect(selectCartTotal(s)).toBe(1427);
  expect(selectQtyInCart(s, 1)).toBe(2);
  expect(selectQtyInCart(s, 5)).toBe(0);
});
test("makeStore builds a fresh store every time, and accepts a starting state", () => {
  const a = makeStore();
  expect(a.getState()).toEqual({ cart: { items: [] } });
  a.dispatch(itemAdded(phone));
  expect(makeStore().getState().cart.items).toEqual([]);
  expect(makeStore({ cart: { items: [{ ...mouse, qty: 4 }] } }).getState().cart.items[0].qty).toBe(4);
});
function Probe({ label }) {
  const count = useSelector(selectCartCount);
  const dispatch = useDispatch();
  return <button onClick={() => dispatch(itemAdded(phone))}>{label}: {count}</button>;
}
test("StoreProvider gives its children a store, one per provider", async () => {
  render(<><StoreProvider><Probe label="A" /></StoreProvider><StoreProvider><Probe label="B" /></StoreProvider></>);
  await user.click(screen.getByRole("button", { name: "A: 0" }));
  expect(screen.getByRole("button", { name: "A: 1" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "B: 0" })).toBeInTheDocument();
});`,
  note: "The same slice as World 14, with the stock rule, in a Next.js project: the store factory and the provider are the pattern the Redux docs recommend for the App Router, where a module-level store would be shared by every request on the server.",
  traps: [
    {
      label: "the stock is ignored",
      files: broken(3, "lib/cartSlice.js", "if (line) line.qty = Math.min(stock, line.qty + 1);", "if (line) line.qty += 1;"),
    },
    {
      label: "one store for every provider",
      files: {
        ...SOLUTION[3],
        "components/StoreProvider.jsx": SOLUTION[3]["components/StoreProvider.jsx"]
          .replace('import { makeStore } from "@/lib/store";', 'import { makeStore } from "@/lib/store";\n\nconst shared = makeStore();')
          .replace("const [store] = useState(() => makeStore());", "const [store] = useState(shared);"),
      },
    },
  ],
  explain: "<p>Ticket 3 of 7. The store exists; nothing uses it yet. Next: the buttons and the header.</p>",
});
