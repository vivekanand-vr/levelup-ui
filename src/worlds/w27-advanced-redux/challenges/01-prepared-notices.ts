import type { Challenge } from "../../types";
import { withStore } from "../shared";

const slice = (added: string) => `import { createSlice, nanoid } from "@reduxjs/toolkit";

const noticesSlice = createSlice({
  name: "notices",
  initialState: [], // [{ id, text, kind }]
  reducers: {
${added}
    noticeDismissed(state, action) {
      return state.filter((n) => n.id !== action.payload);
    },
  },
});

export const { noticeAdded, noticeDismissed } = noticesSlice.actions;
export default noticesSlice.reducer;
`;

export const challenge: Challenge = {
  id: "w27-01",
  title: "Prepared notices",
  difficulty: 2,
  prompt: `<p>Components show messages with <code>dispatch(noticeAdded("Saved"))</code> or <code>dispatch(noticeAdded("No connection", "error"))</code>. Every notice needs a unique <code>id</code>, but a reducer must not make random values: the same action would give a different state each time.</p>
<p>In <code>noticesSlice.js</code>, give <code>noticeAdded</code> a <code>reducer</code> and a <code>prepare(text, kind)</code>. The action's payload is <code>{ id, text, kind }</code>: the id comes from <code>nanoid()</code>, and <code>kind</code> is <code>"info"</code> unless given.</p>`,
  hint: [
    "Instead of a function, write an object: <code>noticeAdded: { reducer(state, action) { … }, prepare(text, kind = \"info\") { … } }</code>.",
    "<code>prepare</code> returns an object with a <code>payload</code>: <code>return { payload: { id: nanoid(), text, kind } };</code>",
  ],
  files: {
    "noticesSlice.js": slice(`    // TODO: make the id outside the reducer, and accept (text, kind)
    noticeAdded(state, action) {
      state.push({ id: nanoid(), text: action.payload, kind: "info" });
    },`),
    "store.js": `import { configureStore } from "@reduxjs/toolkit";
import noticesReducer from "./noticesSlice";

export const makeStore = () => configureStore({ reducer: { notices: noticesReducer } });
`,
    "App.jsx": withStore(
      `import { useDispatch, useSelector } from "react-redux";
import { noticeAdded, noticeDismissed } from "./noticesSlice";`,
      "      <Notices />",
      `
function Notices() {
  const notices = useSelector((state) => state.notices);
  const dispatch = useDispatch();
  return (
    <div className="space-y-2 p-4">
      <button onClick={() => dispatch(noticeAdded("Saved"))} className="mr-2 rounded bg-blue-600 px-3 py-1 text-white">Save</button>
      <button onClick={() => dispatch(noticeAdded("No connection", "error"))} className="rounded bg-slate-200 px-3 py-1">Fail</button>
      <ul className="space-y-1">
        {notices.map((n) => (
          <li key={n.id} className={n.kind === "error" ? "text-red-600" : "text-slate-700"}>
            {n.text} <button onClick={() => dispatch(noticeDismissed(n.id))}>Dismiss</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
    ),
  },
  entry: "App.jsx",
  tests: `
import reducer, { noticeAdded } from "./noticesSlice";
test("the action carries the id, the text and the kind", () => {
  const action = noticeAdded("No connection", "error");
  expect(action.payload).toEqual({ id: action.payload.id, text: "No connection", kind: "error" });
  expect(typeof action.payload.id).toBe("string");
  expect(noticeAdded("Saved").payload.kind).toBe("info");
  expect(noticeAdded("Saved").payload.id).not.toBe(noticeAdded("Saved").payload.id);
});
test("the reducer is pure: the same action gives the same state", () => {
  const action = noticeAdded("Saved");
  expect(reducer([], action)).toEqual(reducer([], action));
  expect(reducer([], action)).toEqual([action.payload]);
});
test("the same text twice gives two notices that can be dismissed one by one", async () => {
  render(<App />);
  const save = screen.getByRole("button", { name: "Save" });
  await user.click(save);
  await user.click(save);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  await user.click(screen.getAllByRole("button", { name: "Dismiss" })[0]);
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
});`,
  solutions: [
    {
      label: "prepare",
      files: {
        "noticesSlice.js": slice(`    noticeAdded: {
      reducer(state, action) {
        state.push(action.payload);
      },
      prepare(text, kind = "info") {
        return { payload: { id: nanoid(), text, kind } };
      },
    },`),
      },
      note: "<code>prepare</code> also gives components a nicer function to call: two parameters instead of an object they must build correctly.",
    },
  ],
  traps: [
    {
      label: "prepare for the text, but the id in the reducer",
      files: {
        "noticesSlice.js": slice(`    noticeAdded: {
      reducer(state, action) {
        state.push({ ...action.payload, id: nanoid() });
      },
      prepare: (text, kind = "info") => ({ payload: { text, kind } }),
    },`),
      },
    },
  ],
};
