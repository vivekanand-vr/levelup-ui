import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w8-09",
  title: "Buttons that don't re-render",
  difficulty: 3,
  prompt: `<p>The wishlist store puts <code>{ ids, add }</code> in a single context. Every <code>SaveButton</code> re-renders whenever the wishlist changes, even though the buttons only <i>change</i> the list and never show it. With hundreds of products that gets slow.</p>
<p>Restructure the store so that:</p>
<ul>
<li><code>useWishlistIds()</code> returns the array of saved ids, and <code>useWishlistActions()</code> returns <code>{ add }</code>.</li>
<li>Clicking a <code>SaveButton</code> updates <code>WishlistCount</code> (<b>Saved: 2</b>) but does <b>not</b> re-render any <code>SaveButton</code>.</li>
<li>Saving the same id twice keeps one copy.</li>
</ul>
<p>Keep the <code>onRender?.()</code> line in <code>SaveButton</code>: the tests use it to count renders.</p>`,
  hint: [
    "Use two contexts: one for the ids (which change), one for the actions (which shouldn't).",
    "The actions value must be the <b>same object</b> on every render: build it with <code>useMemo(() =&gt; ({ add }), [])</code>, using <code>setIds((list) =&gt; …)</code> inside <code>add</code> so it never needs the current list.",
    "Alternatively, put a reducer's <code>dispatch</code> in the actions context: it never changes.",
  ],
  files: {
    "App.jsx": `import { createContext, useContext, useState } from "react";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState([]);
  const add = (id) => setIds((list) => (list.includes(id) ? list : [...list, id]));
  return <WishlistContext value={{ ids, add }}>{children}</WishlistContext>;
}

export function useWishlistIds() {
  return useContext(WishlistContext).ids;
}

export function useWishlistActions() {
  return { add: useContext(WishlistContext).add };
}

export function SaveButton({ id, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const { add } = useWishlistActions();
  return (
    <button onClick={() => add(id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
      Save item {id}
    </button>
  );
}

export function WishlistCount() {
  const ids = useWishlistIds();
  return <p className="font-semibold">Saved: {ids.length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <div className="space-y-3 p-6">
        <div className="flex gap-2">
          <SaveButton id={1} />
          <SaveButton id={2} />
          <SaveButton id={3} />
        </div>
        <WishlistCount />
      </div>
    </WishlistProvider>
  );
}
`,
  },
  tests: `
test("saving updates the count", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Save item 1" }));
  await user.click(screen.getByRole("button", { name: "Save item 3" }));
  expect(screen.getByText("Saved: 2")).toBeInTheDocument();
});
test("saving the same id twice keeps one copy", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Save item 2" }));
  await user.click(screen.getByRole("button", { name: "Save item 2" }));
  expect(screen.getByText("Saved: 1")).toBeInTheDocument();
});
test("save buttons do not re-render when the list changes", async () => {
  const { WishlistProvider, SaveButton, WishlistCount } = mod;
  const renders1 = fn();
  const renders2 = fn();
  render(
    <WishlistProvider>
      <SaveButton id={1} onRender={renders1} />
      <SaveButton id={2} onRender={renders2} />
      <WishlistCount />
    </WishlistProvider>
  );
  await user.click(screen.getByRole("button", { name: "Save item 1" }));
  await user.click(screen.getByRole("button", { name: "Save item 2" }));
  expect(screen.getByText("Saved: 2")).toBeInTheDocument();
  expect(renders1).toHaveBeenCalledTimes(1);
  expect(renders2).toHaveBeenCalledTimes(1);
});
test("the hooks return what they promise", async () => {
  const { WishlistProvider, useWishlistIds, useWishlistActions } = mod;
  function Probe() {
    const ids = useWishlistIds();
    const { add } = useWishlistActions();
    return <button onClick={() => add(7)}>{"ids:" + ids.join(",")}</button>;
  }
  render(<WishlistProvider><Probe /></WishlistProvider>);
  await user.click(screen.getByRole("button", { name: "ids:" }));
  expect(screen.getByRole("button", { name: "ids:7" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "two contexts + a memoised actions object",
      files: {
        "App.jsx": `import { createContext, useContext, useMemo, useState } from "react";

const IdsContext = createContext(null);
const ActionsContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState([]);

  // Created once: add() uses the updater form, so it never needs the current ids
  const actions = useMemo(() => ({
    add: (id) => setIds((list) => (list.includes(id) ? list : [...list, id])),
  }), []);

  return (
    <IdsContext value={ids}>
      <ActionsContext value={actions}>{children}</ActionsContext>
    </IdsContext>
  );
}

export function useWishlistIds() {
  return useContext(IdsContext);
}

export function useWishlistActions() {
  return useContext(ActionsContext);
}

export function SaveButton({ id, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const { add } = useWishlistActions();
  return (
    <button onClick={() => add(id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
      Save item {id}
    </button>
  );
}

export function WishlistCount() {
  const ids = useWishlistIds();
  return <p className="font-semibold">Saved: {ids.length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <div className="space-y-3 p-6">
        <div className="flex gap-2">
          <SaveButton id={1} />
          <SaveButton id={2} />
          <SaveButton id={3} />
        </div>
        <WishlistCount />
      </div>
    </WishlistProvider>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

type WishlistActions = { add: (id: number) => void };

const IdsContext = createContext<number[] | null>(null);
const ActionsContext = createContext<WishlistActions | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);

  const actions = useMemo<WishlistActions>(() => ({
    add: (id) => setIds((list) => (list.includes(id) ? list : [...list, id])),
  }), []);

  return (
    <IdsContext value={ids}>
      <ActionsContext value={actions}>{children}</ActionsContext>
    </IdsContext>
  );
}

export function useWishlistIds(): number[] {
  const ids = useContext(IdsContext);
  if (!ids) throw new Error("useWishlistIds must be used inside <WishlistProvider>");
  return ids;
}

export function useWishlistActions(): WishlistActions {
  const actions = useContext(ActionsContext);
  if (!actions) throw new Error("useWishlistActions must be used inside <WishlistProvider>");
  return actions;
}

export function SaveButton({ id, onRender }: { id: number; onRender?: () => void }) {
  onRender?.(); // keep this line: the tests count renders with it
  const { add } = useWishlistActions();
  return (
    <button onClick={() => add(id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
      Save item {id}
    </button>
  );
}

export function WishlistCount() {
  const ids = useWishlistIds();
  return <p className="font-semibold">Saved: {ids.length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <div className="space-y-3 p-6">
        <div className="flex gap-2">
          <SaveButton id={1} />
          <SaveButton id={2} />
          <SaveButton id={3} />
        </div>
        <WishlistCount />
      </div>
    </WishlistProvider>
  );
}
`,
      },
      note: "Splitting alone isn't enough: if <code>{ add }</code> were a new object on every render, the actions context would change too, and every button would still re-render. <code>useMemo</code> with <code>[]</code> creates it once.",
    },
    {
      label: "a reducer's dispatch (always stable)",
      files: {
        "App.jsx": `import { createContext, useContext, useReducer } from "react";

function idsReducer(ids, action) {
  if (action.type === "added") return ids.includes(action.id) ? ids : [...ids, action.id];
  throw new Error("Unknown action: " + action.type);
}

const IdsContext = createContext(null);
const DispatchContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, dispatch] = useReducer(idsReducer, []);
  return (
    <IdsContext value={ids}>
      <DispatchContext value={dispatch}>{children}</DispatchContext>
    </IdsContext>
  );
}

export function useWishlistIds() {
  return useContext(IdsContext);
}

export function useWishlistActions() {
  const dispatch = useContext(DispatchContext);
  return { add: (id) => dispatch({ type: "added", id }) };
}

export function SaveButton({ id, onRender }) {
  onRender?.(); // keep this line: the tests count renders with it
  const { add } = useWishlistActions();
  return (
    <button onClick={() => add(id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
      Save item {id}
    </button>
  );
}

export function WishlistCount() {
  const ids = useWishlistIds();
  return <p className="font-semibold">Saved: {ids.length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <div className="space-y-3 p-6">
        <div className="flex gap-2">
          <SaveButton id={1} />
          <SaveButton id={2} />
          <SaveButton id={3} />
        </div>
        <WishlistCount />
      </div>
    </WishlistProvider>
  );
}
`,
      },
      note: "React guarantees <code>dispatch</code> never changes, so the dispatch context never triggers a re-render. The hook builds a fresh <code>add</code> each time it runs, but that only happens when the button renders for its own reasons.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { createContext, useContext, useState } from "react";

const IdsContext = createContext(null);
const ActionsContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState([]);
  const actions = { add: (id) => setIds((list) => (list.includes(id) ? list : [...list, id])) };
  return (
    <IdsContext value={ids}>
      <ActionsContext value={actions}>{children}</ActionsContext>
    </IdsContext>
  );
}

export function useWishlistIds() { return useContext(IdsContext); }
export function useWishlistActions() { return useContext(ActionsContext); }

export function SaveButton({ id, onRender }) {
  onRender?.();
  const { add } = useWishlistActions();
  return <button onClick={() => add(id)}>Save item {id}</button>;
}

export function WishlistCount() {
  return <p>Saved: {useWishlistIds().length}</p>;
}

export default function App() {
  return (
    <WishlistProvider>
      <SaveButton id={1} />
      <SaveButton id={2} />
      <WishlistCount />
    </WishlistProvider>
  );
}
`,
      },
    },
  ],
  explain:
    "The trap splits the contexts but builds a new <code>actions</code> object on every render. Context compares values with <code>Object.is</code>, so a new object counts as a change and the buttons re-render anyway.",
};
