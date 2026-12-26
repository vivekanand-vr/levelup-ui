import type { Challenge } from "../../types";
import { withStore } from "../shared";

const slice = (imports: string, extra: string) => `import { ${imports} } from "@reduxjs/toolkit";

const statusSlice = createSlice({
  name: "status",
  initialState: { pending: 0, error: null }, // pending: how many requests are running
  reducers: {},
${extra}
});

export default statusSlice.reducer;
`;

export const challenge: Challenge = {
  id: "w27-02",
  title: "One loading bar",
  difficulty: 2,
  prompt: `<p>The page should show <b>Loading…</b> while <b>any</b> thunk is running, and the last error of any thunk. New thunks must be covered automatically, so the slice may not name them.</p>
<p>In <code>statusSlice.js</code>, use <b>matchers</b>:</p>
<ul>
<li>A request starts: <code>pending</code> goes up by 1, and the old <code>error</code> is cleared.</li>
<li>A request ends, well or badly: <code>pending</code> goes down by 1.</li>
<li>A request fails: <code>error</code> becomes its message.</li>
</ul>`,
  hint: [
    "RTK exports ready-made matchers: <code>isPending</code>, <code>isFulfilled</code>, <code>isRejected</code>. Use them as <code>builder.addMatcher(isPending, (state) =&gt; { … })</code>.",
    "Several matchers may match one action, and all of them run. So one can count, with <code>isAnyOf(isFulfilled, isRejected)</code>, and another store the error.",
    "The message is in <code>action.error.message</code>.",
  ],
  files: {
    "statusSlice.js": slice("createSlice", "  // TODO: extraReducers with matchers"),
    "thunks.js": `import { createAsyncThunk } from "@reduxjs/toolkit";
import { fetchCategories, fetchOrders } from "shopverse";

export const loadCategories = createAsyncThunk("categories/load", () => fetchCategories());
export const loadOrders = createAsyncThunk("orders/load", () => fetchOrders());
`,
    "store.js": `import { configureStore } from "@reduxjs/toolkit";
import statusReducer from "./statusSlice";

export const makeStore = () => configureStore({ reducer: { status: statusReducer } });
`,
    "App.jsx": withStore(
      `import { useDispatch, useSelector } from "react-redux";
import { loadCategories, loadOrders } from "./thunks";`,
      "      <Page />",
      `
function Page() {
  const { pending, error } = useSelector((state) => state.status);
  const dispatch = useDispatch();
  return (
    <div className="space-y-2 p-4">
      <button onClick={() => dispatch(loadCategories())} className="mr-2 rounded bg-slate-200 px-3 py-1">Load categories</button>
      <button onClick={() => dispatch(loadOrders())} className="rounded bg-slate-200 px-3 py-1">Load orders</button>
      {pending > 0 && <p role="status">Loading…</p>}
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </div>
  );
}
`,
    ),
  },
  entry: "App.jsx",
  tests: `
import { createAsyncThunk } from "@reduxjs/toolkit";
import { makeStore } from "./store";
import { loadCategories, loadOrders } from "./thunks";
const press = (name) => user.click(screen.getByRole("button", { name }));
test("shows Loading… until the last request has finished", async () => {
  render(<App />);
  api.setDelay(80);
  await press("Load categories");
  api.setDelay(500);
  await press("Load orders");
  expect(screen.getByRole("status")).toHaveTextContent("Loading…");
  await sleep(250);
  expect(screen.getByRole("status")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
});
test("a failure ends the loading and shows its message; the next request clears it", async () => {
  render(<App />);
  api.failNext("Server is down");
  await press("Load orders");
  expect(await screen.findByRole("alert")).toHaveTextContent("Server is down");
  expect(screen.queryByRole("status")).toBeNull();
  await press("Load categories");
  expect(screen.queryByRole("alert")).toBeNull();
  await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
});
test("a thunk the slice has never heard of counts too", async () => {
  const store = makeStore();
  const other = createAsyncThunk("other/thing", async () => { await sleep(20); throw new Error("Nope"); });
  const all = [store.dispatch(other()), store.dispatch(loadOrders()), store.dispatch(loadCategories())];
  expect(store.getState().status).toEqual({ pending: 3, error: null });
  await Promise.all(all);
  expect(store.getState().status).toEqual({ pending: 0, error: "Nope" });
});`,
  solutions: [
    {
      label: "three matchers",
      files: {
        "statusSlice.js": slice("createSlice, isAnyOf, isFulfilled, isPending, isRejected", `  extraReducers: (builder) => {
    builder
      .addMatcher(isPending, (state) => {
        state.pending += 1;
        state.error = null;
      })
      .addMatcher(isAnyOf(isFulfilled, isRejected), (state) => {
        state.pending -= 1;
      })
      .addMatcher(isRejected, (state, action) => {
        state.error = action.error.message;
      });
  },`),
      },
      note: "A counter, not a boolean: with <code>loading = false</code> the first request to finish would hide the bar while others are still running. RTK Query's requests are thunks as well, so these matchers see them too.",
    },
  ],
  traps: [
    {
      label: "one flag instead of a counter",
      files: {
        "statusSlice.js": slice("createSlice, isAnyOf, isFulfilled, isPending, isRejected", `  extraReducers: (builder) => {
    builder
      .addMatcher(isPending, (state) => { state.pending = 1; state.error = null; })
      .addMatcher(isAnyOf(isFulfilled, isRejected), (state) => { state.pending = 0; })
      .addMatcher(isRejected, (state, action) => { state.error = action.error.message; });
  },`),
      },
    },
  ],
};
