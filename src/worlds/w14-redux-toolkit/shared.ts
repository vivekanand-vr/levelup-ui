/** Code reused by several World 14 challenges (the cart slice and the cart UI). */

/** The cart reducers, written in w14-03 and given in later challenges. */
export const cartReducers = `    itemAdded(state, action) {
      const { id, name, price } = action.payload;
      const line = state.items.find((i) => i.id === id);
      if (line) line.qty += 1;
      else state.items.push({ id, name, price, qty: 1 });
    },
    itemRemoved(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    quantityChanged(state, action) {
      const { id, qty } = action.payload;
      if (qty <= 0) state.items = state.items.filter((i) => i.id !== id);
      else {
        const line = state.items.find((i) => i.id === id);
        if (line) line.qty = qty;
      }
    },
    cartCleared(state) {
      state.items = [];
    },`;

/** cartSlice.js with the reducers above. `extra` is added inside createSlice (e.g. extraReducers). */
export const cartSlice = (extra = "", head = "") => `import { createSlice } from "@reduxjs/toolkit";
${head}
const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] }, // items: [{ id, name, price, qty }]
  reducers: {
${cartReducers}
  },${extra}
});

export const { itemAdded, itemRemoved, quantityChanged, cartCleared } = cartSlice.actions;
export default cartSlice.reducer;
`;

/** The plain selectors written in w14-04. */
export const cartSelectors = `export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) => state.cart.items.reduce((n, i) => n + i.qty, 0);
export const selectCartTotal = (state) => state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);`;

/** A list of the first three products with "Add … to cart" buttons (needs useDispatch, products and itemAdded in scope). */
export const productList = `function ProductList() {
  const dispatch = useDispatch();
  return (
    <ul className="space-y-2">
      {products.slice(0, 3).map((p) => (
        <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
          {p.name}
          <button
            aria-label={"Add " + p.name + " to cart"}
            onClick={() => dispatch(itemAdded(p))}
            className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white"
          >
            Add to cart
          </button>
        </li>
      ))}
    </ul>
  );
}`;
