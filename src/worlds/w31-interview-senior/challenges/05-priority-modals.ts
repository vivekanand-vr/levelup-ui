import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-05",
  title: "Priority-based modals",
  difficulty: 3,
  companies: ["Uber"],
  prompt: `<p>Only the title was shared, so this brief is ours. Several parts of an app want to open a modal, and only the most important one is visible. Write in <code>modals.jsx</code>:</p>
<ul>
<li><code>ModalProvider</code>, and <code>useModals()</code>, which returns <code>{ open, close }</code>. Outside the provider it throws <b>useModals needs a ModalProvider</b>.</li>
<li><code>open({ id, title, content, priority })</code> asks for a modal. The one with the highest <code>priority</code> is visible as a <code>role="dialog"</code> named by its title, with its content and a button <b>Close</b>. Equal priorities: the one that asked first.</li>
<li>A more important modal replaces the visible one at once. After it is closed, the other one comes back.</li>
<li>Opening an <code>id</code> that is already waiting updates it and keeps its place.</li>
<li><code>close(id)</code> removes any modal, also a waiting one. <kbd>Escape</kbd> closes the visible one.</li>
</ul>`,
  hint: [`State: a list of requests in the order they came. The visible one is calculated: the first with the highest priority.`],
  files: {
    "App.jsx": `import { ModalProvider, useModals } from "./modals";

function Demo() {
  const { open } = useModals();
  return (
    <main className="flex gap-3 p-6">
      <button onClick={() => open({ id: "tour", title: "Take the tour", content: "Two minutes.", priority: 1 })}>Tour</button>
      <button
        onClick={() => {
          open({ id: "cookies", title: "Cookies", content: "We use two.", priority: 5 });
          setTimeout(() => open({ id: "session", title: "Session expired", content: "Please sign in again.", priority: 10 }), 1500);
        }}
      >
        Cookies, then something urgent
      </button>
    </main>
  );
}

export default function App() {
  return (
    <ModalProvider>
      <Demo />
    </ModalProvider>
  );
}
`,
    "modals.jsx": `export function ModalProvider({ children }) {
  // TODO
  return children;
}

export function useModals() {
  return { open() {}, close() {} };
}
`,
  },
  tests: `
import { ModalProvider, useModals } from "./modals";
let m, renders = 0;
const Grab = () => { m = useModals(); renders++; return null; };
const setup = () => render(<ModalProvider><Grab /></ModalProvider>);
const ask = (id, priority, extra) => act(() => m.open({ id, title: "Title " + id, content: "Content " + id, priority, ...extra }));
const visible = () => screen.queryAllByRole("dialog").map((d) => within(d).getByRole("heading").textContent);
const close = () => user.click(screen.getByRole("button", { name: "Close" }));
test("shows a modal and closes it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Tour" }));
  expect(screen.getByRole("dialog", { name: "Take the tour" })).toHaveTextContent("Two minutes.");
  await close();
  expect(visible()).toEqual([]);
});
test("only the most important one is visible", async () => {
  setup();
  ask("a", 1);
  ask("b", 5);
  ask("c", 3);
  expect(visible()).toEqual(["Title b"]);
  await close();
  expect(visible()).toEqual(["Title c"]);
  await close();
  expect(visible()).toEqual(["Title a"]);
});
test("equal priorities wait their turn", async () => {
  setup();
  ask("a", 2);
  ask("b", 2);
  expect(visible()).toEqual(["Title a"]);
  await close();
  expect(visible()).toEqual(["Title b"]);
});
test("the same id is updated in place", async () => {
  setup();
  ask("a", 2);
  ask("b", 2);
  ask("a", 2, { title: "New title" });
  expect(visible()).toEqual(["New title"]);
  await close();
  expect(visible()).toEqual(["Title b"]);
  await close();
  expect(visible()).toEqual([]);
});
test("close works on waiting ones, Escape on the visible one", async () => {
  setup();
  ask("a", 1);
  ask("b", 5);
  ask("c", 3);
  act(() => m.close("c"));
  expect(visible()).toEqual(["Title b"]);
  await user.keyboard("{Escape}");
  expect(visible()).toEqual(["Title a"]);
});
test("throws without a provider", () => {
  let message;
  const Alone = () => { try { useModals(); } catch (e) { message = e.message; } return null; };
  render(<Alone />);
  expect(message).toBe("useModals needs a ModalProvider");
});`,
  followUps: [
    {
      title: "Behave like a dialog",
      prompt: `<ul>
<li>The focus moves into the modal when one appears, and back to where it was after the last one is closed.</li>
<li>Components that only call <code>open</code> do not render again when modals change.</li>
</ul>`,
      tests: `
test("moves the focus in and back", async () => {
  render(<App />);
  const button = screen.getByRole("button", { name: "Tour" });
  await user.click(button);
  await waitFor(() => expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true));
  await close();
  await waitFor(() => expect(button).toHaveFocus());
});
test("callers do not render again", () => {
  setup();
  const before = renders, first = m;
  ask("a", 1);
  ask("b", 2);
  act(() => m.close("b"));
  expect(visible()).toEqual(["Title a"]);
  expect(renders).toBe(before);
  expect(m).toBe(first);
});`,
    },
  ],
  solutions: [
    {
      label: "requests in a list, the winner calculated",
      files: {
        "modals.jsx": `import { createContext, useContext, useEffect, useId, useMemo, useRef, useState } from "react";

const ModalContext = createContext(null);

function Modal({ modal, onClose }) {
  const titleId = useId();
  const dialog = useRef(null);

  useEffect(() => dialog.current.focus(), []);

  return (
    <div className="fixed inset-0 grid place-items-center bg-black/50">
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-96 space-y-4 rounded-2xl bg-white p-6"
      >
        <h2 id={titleId} className="text-lg font-bold">
          {modal.title}
        </h2>
        <div>{modal.content}</div>
        <button onClick={onClose} className="rounded bg-slate-900 px-4 py-2 text-white">
          Close
        </button>
      </div>
    </div>
  );
}

export function ModalProvider({ children }) {
  const [requests, setRequests] = useState([]); // in the order they were made
  const returnFocusTo = useRef(null);

  // setRequests never changes, so neither does this object
  const modals = useMemo(
    () => ({
      open: (modal) =>
        setRequests((prev) => (prev.some((r) => r.id === modal.id) ? prev.map((r) => (r.id === modal.id ? modal : r)) : [...prev, modal])),
      close: (id) => setRequests((prev) => prev.filter((r) => r.id !== id)),
    }),
    [],
  );

  const top = Math.max(...requests.map((r) => r.priority));
  const visible = requests.find((r) => r.priority === top);
  const visibleId = visible?.id;
  const isOpen = visible !== undefined;

  useEffect(() => {
    if (!isOpen) return;
    return () => returnFocusTo.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && modals.close(visibleId);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, visibleId, modals]);

  return (
    <ModalContext value={modals}>
      {/* remembers the last focused element of the page behind the modal */}
      <div onFocus={(e) => (returnFocusTo.current = e.target)} inert={isOpen}>
        {children}
      </div>
      {visible && <Modal key={visible.id} modal={visible} onClose={() => modals.close(visible.id)} />}
    </ModalContext>
  );
}

export function useModals() {
  const modals = useContext(ModalContext);
  if (!modals) throw new Error("useModals needs a ModalProvider");
  return modals;
}
`,
      },
      note: `<code>inert</code> keeps clicks, focus and screen readers out of the page behind. It does here what a focus trap used to do with much more code.`,
    },
  ],
  traps: [
    {
      label: "a stack: the newest wins",
      files: {
        "modals.jsx": `import { createContext, useContext, useEffect, useState } from "react";
const C = createContext(null);
export function ModalProvider({ children }) {
  const [l, setL] = useState([]);
  const v = { open: (x) => setL((p) => [...p.filter((y) => y.id !== x.id), x]), close: (id) => setL((p) => p.filter((y) => y.id !== id)) };
  const t = l.at(-1);
  useEffect(() => { const f = (e) => e.key === "Escape" && t && v.close(t.id); document.addEventListener("keydown", f); return () => document.removeEventListener("keydown", f); });
  return <C value={v}>{children}{t && <div role="dialog" aria-label={t.title}><h2>{t.title}</h2>{t.content}<button onClick={() => v.close(t.id)}>Close</button></div>}</C>;
}
export function useModals() { const c = useContext(C); if (!c) throw new Error("useModals needs a ModalProvider"); return c; }
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the questions you ask, because the brief is thin. What happens to the modal that was replaced? What about equal priorities? The code is short once those are answered.`,
};
