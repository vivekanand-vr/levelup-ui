import type { Challenge } from "../../types";
import { withStore } from "../shared";

const slice = (rejected: string) => `import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { searchProducts } from "shopverse";

export const search = createAsyncThunk("search/run", (query) => searchProducts(query));

const searchSlice = createSlice({
  name: "search",
  initialState: { status: "idle", results: [], error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(search.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(search.fulfilled, (state, action) => {
        state.status = "ready";
        state.results = action.payload;
      })
      .addCase(search.rejected, (state, action) => {
${rejected}        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export default searchSlice.reducer;
`;
const component = (effect: string) => `import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { search } from "./searchSlice";

export default function Search() {
  const [query, setQuery] = useState("");
  const { status, results, error } = useSelector((state) => state.search);
  const dispatch = useDispatch();

  useEffect(() => {
${effect}
  }, [query, dispatch]);

  return (
    <div className="space-y-2 p-4">
      <input type="search" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} className="rounded border border-slate-300 px-2 py-1" />
      {status === "loading" && <p role="status">Searching…</p>}
      {status === "failed" && <p role="alert" className="text-red-600">{error}</p>}
      <ul>
        {results.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
}
`;
const abort = `    const request = dispatch(search(query));
    return () => request.abort();`;
const ignore = `        if (action.meta.aborted) return; // cancelled on purpose: a newer search is running
`;

export const challenge: Challenge = {
  id: "w27-05",
  title: "Cancel the old search",
  difficulty: 3,
  prompt: `<p>Each key press starts a search. When the answer for <code>s</code> arrives <i>after</i> the answer for <code>speaker</code>, the shopper sees the wrong results.</p>
<ul>
<li>In <code>Search.jsx</code>, <b>abort</b> the previous request when the query changes.</li>
<li>An aborted thunk is <code>rejected</code>. In <code>searchSlice.js</code>, ignore those: they must not show an error, and must not end <b>Searching…</b> of the newer search.</li>
<li>Real errors are still shown.</li>
</ul>`,
  hint: [
    "<code>dispatch(search(query))</code> returns a promise with an <code>abort()</code> method. Call it in the effect's cleanup function.",
    "In the <code>rejected</code> case, <code>action.meta.aborted</code> is <code>true</code> for a cancelled request: return without changing anything.",
  ],
  files: {
    "Search.jsx": component("    dispatch(search(query)); // TODO: cancel it when the query changes"),
    "searchSlice.js": slice("        // TODO: an aborted request is not an error\n"),
    "store.js": `import { configureStore } from "@reduxjs/toolkit";
import searchReducer from "./searchSlice";

export const makeStore = () => configureStore({ reducer: { search: searchReducer } });
`,
    "App.jsx": withStore(`import Search from "./Search";`, "      <Search />"),
  },
  entry: "App.jsx",
  tests: `
const box = () => screen.getByRole("searchbox", { name: "Search" });
const names = () => screen.queryAllByRole("listitem").map((li) => li.textContent);
test("a slow old answer does not replace a new one", async () => {
  render(<App />);
  api.setDelay(400);
  await user.type(box(), "s");
  api.setDelay(40);
  await user.type(box(), "peaker");
  await waitFor(() => expect(names()).toEqual(["StudioMax Speakers", "Pocket Speaker"]));
  await sleep(450);
  expect(names()).toEqual(["StudioMax Speakers", "Pocket Speaker"]);
});
test("a cancelled search shows no error, and the new one is still searching", async () => {
  render(<App />);
  api.setDelay(300);
  await user.type(box(), "yo");
  await sleep(50);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Searching…");
  await waitFor(() => expect(names()).toEqual(["Yoga Mat"]));
});
test("a real error is shown", async () => {
  render(<App />);
  await sleep(100);
  api.failNext("Search is down");
  fireEvent.change(box(), { target: { value: "yoga" } });
  expect(await screen.findByRole("alert")).toHaveTextContent("Search is down");
});`,
  solutions: [
    {
      label: "abort in the cleanup",
      files: { "Search.jsx": component(abort), "searchSlice.js": slice(ignore) },
      note: "Aborting makes RTK ignore the late answer. To also stop the download, pass the thunk's <code>signal</code> to <code>fetch</code>. In a real search box, wait about 300 ms after the last key as well, so fewer requests are sent.",
    },
  ],
  traps: [
    { label: "abort, but treating it as an error", files: { "Search.jsx": component(abort) } },
  ],
};
