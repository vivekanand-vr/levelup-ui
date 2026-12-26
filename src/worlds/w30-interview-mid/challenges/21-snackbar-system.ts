import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-21",
  title: "Snackbar system",
  difficulty: 3,
  companies: ["Amazon", "Microsoft"],
  prompt: `<p>Write a notification system in <code>snackbar.jsx</code> that any component can use. Export:</p>
<ul>
<li><code>SnackbarProvider</code>, which wraps the app, with <code>durationMs</code> (default 4000).</li>
<li><code>useSnackbar()</code>, which returns <code>notify(text, level)</code>. The level is <code>"info"</code> (default), <code>"warning"</code> or <code>"alert"</code>.</li>
</ul>
<ul>
<li>Messages appear in a list named <b>Notifications</b>, newest first, each an <code>&lt;li&gt;</code> with <code>data-level</code> and a button <b>Dismiss</b>. They close by themselves after <code>durationMs</code>.</li>
<li>At most <b>five</b> are visible. What happens to the sixth is not written down: decide, and say why.</li>
<li>Components that only call <code>notify</code> must not render again when messages come and go.</li>
<li><code>useSnackbar</code> outside the provider throws <b>useSnackbar needs a SnackbarProvider</b>.</li>
</ul>`,
  hint: [
    `Put only the <code>notify</code> function into the context, and make sure it is always the same function. The list of messages stays inside the provider.`,
    `Let every message be a component with its own timer.`,
  ],
  files: {
    "App.jsx": `import { SnackbarProvider, useSnackbar } from "./snackbar";

function Demo() {
  const notify = useSnackbar();
  return (
    <main className="flex gap-3 p-6">
      <button onClick={() => notify("Saved")}>Save</button>
      <button onClick={() => notify("Almost full", "warning")}>Warn</button>
      <button onClick={() => notify("Payment failed", "alert")}>Fail</button>
    </main>
  );
}

export default function App({ durationMs }) {
  return (
    <SnackbarProvider durationMs={durationMs}>
      <Demo />
    </SnackbarProvider>
  );
}
`,
    "snackbar.jsx": `export function SnackbarProvider({ children }) {
  // TODO
  return children;
}

export function useSnackbar() {
  return () => {};
}
`,
  },
  tests: `
import { SnackbarProvider, useSnackbar } from "./snackbar";
const items = () => { const l = screen.queryByRole("list", { name: "Notifications" }); return l ? within(l).queryAllByRole("listitem") : []; };
const texts = () => items().map((i) => i.textContent.replace("Dismiss", "").trim());
test("shows messages newest first, with their level", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  fireEvent.click(screen.getByRole("button", { name: "Fail" }));
  expect(texts()).toEqual(["Payment failed", "Saved"]);
  expect(items().map((i) => i.getAttribute("data-level"))).toEqual(["alert", "info"]);
});
test("each closes by itself or with Dismiss", async () => {
  render(<App durationMs={150} />);
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await act(() => sleep(90));
  fireEvent.click(screen.getByRole("button", { name: "Warn" }));
  await waitFor(() => expect(texts()).toEqual(["Almost full"]), { interval: 10 });
  fireEvent.click(within(items()[0]).getByRole("button", { name: "Dismiss" }));
  expect(texts()).toEqual([]);
});
let send, renders = 0;
const Caller = () => { send = useSnackbar(); renders++; return null; };
test("never shows more than five", () => {
  render(<SnackbarProvider durationMs={9999}><Caller /></SnackbarProvider>);
  act(() => { for (let i = 1; i <= 7; i++) send("m" + i); });
  expect(texts()).toHaveLength(5);
});
test("components that only notify do not render again", () => {
  renders = 0;
  render(<SnackbarProvider durationMs={9999}><Caller /></SnackbarProvider>);
  const before = renders;
  const first = send;
  act(() => send("one"));
  act(() => send("two"));
  expect(texts()).toHaveLength(2);
  expect(renders).toBe(before);
  expect(send).toBe(first);
});
test("throws without a provider", () => {
  let message = "";
  const Alone = () => { try { useSnackbar(); } catch (e) { message = e.message; } return null; };
  render(<Alone />);
  expect(message).toBe("useSnackbar needs a SnackbarProvider");
});`,
  followUps: [
    {
      title: "Do not lose the sixth",
      prompt: `<p>The interviewer decides: the sixth message must not push out another one. It <b>waits</b>, and appears as soon as one of the five is gone. Its time starts when it appears. So the five oldest are visible, newest first.</p>`,
      tests: `
test("messages wait for a free place, and get their full time", async () => {
  render(<SnackbarProvider durationMs={9999}><Caller /></SnackbarProvider>);
  act(() => { for (let i = 1; i <= 7; i++) send("m" + i); });
  expect(texts()).toEqual(["m5", "m4", "m3", "m2", "m1"]);
  fireEvent.click(within(items()[4]).getByRole("button", { name: "Dismiss" }));
  expect(texts()).toEqual(["m6", "m5", "m4", "m3", "m2"]);
});
test("a waiting message starts its time when it appears", async () => {
  render(<SnackbarProvider durationMs={200}><Caller /></SnackbarProvider>);
  act(() => { for (let i = 1; i <= 6; i++) send("m" + i); });
  await waitFor(() => expect(texts()).toEqual(["m6"]), { interval: 10 });
  await act(() => sleep(80));
  expect(texts()).toEqual(["m6"]);
  await waitFor(() => expect(texts()).toEqual([]));
});`,
    },
  ],
  solutions: [
    {
      label: "only notify is in the context",
      files: {
        "snackbar.jsx": `import { createContext, useCallback, useContext, useEffect, useEffectEvent, useRef, useState } from "react";

const MAX = 5;
const SnackbarContext = createContext(null);
const COLORS = { info: "bg-slate-800", warning: "bg-amber-600", alert: "bg-red-700" };

function Snackbar({ message, durationMs, onClose }) {
  const close = useEffectEvent(onClose);
  useEffect(() => {
    const id = setTimeout(() => close(), durationMs);
    return () => clearTimeout(id);
  }, [durationMs]);

  return (
    <li data-level={message.level} className={\`flex justify-between gap-4 rounded-lg px-4 py-3 text-white shadow-lg \${COLORS[message.level]}\`}>
      <span>{message.text}</span>
      <button onClick={onClose}>Dismiss</button>
    </li>
  );
}

export function SnackbarProvider({ durationMs = 4000, children }) {
  const [messages, setMessages] = useState([]);
  const nextId = useRef(1);

  // Always the same function, so the context value never changes
  const notify = useCallback((text, level = "info") => {
    const message = { id: nextId.current++, text, level };
    setMessages((prev) => [...prev, message]);
  }, []);

  // The oldest five are on screen; the rest wait, and are not mounted, so their timers have not started
  const visible = messages.slice(0, MAX).toReversed();
  return (
    <SnackbarContext value={notify}>
      {children}
      <ul aria-label="Notifications" aria-live="polite" className="fixed right-4 bottom-4 w-80 space-y-2">
        {visible.map((message) => (
          <Snackbar
            key={message.id}
            message={message}
            durationMs={durationMs}
            onClose={() => setMessages((prev) => prev.filter((m) => m.id !== message.id))}
          />
        ))}
      </ul>
    </SnackbarContext>
  );
}

export function useSnackbar() {
  const notify = useContext(SnackbarContext);
  if (!notify) throw new Error("useSnackbar needs a SnackbarProvider");
  return notify;
}
`,
      },
    },
  ],
  traps: [
    {
      label: "the messages are in the context value",
      files: {
        "snackbar.jsx": `import { createContext, useContext, useEffect, useState } from "react";
const C = createContext(null);
function One({ m, ms, close }) { useEffect(() => { const t = setTimeout(close, ms); return () => clearTimeout(t); }, []); return <li data-level={m.level}>{m.text}<button onClick={close}>Dismiss</button></li>; }
export function SnackbarProvider({ durationMs = 4000, children }) {
  const [ms, set] = useState([]);
  const notify = (text, level = "info") => set((p) => [{ id: Math.random(), text, level }, ...p].slice(0, 5));
  return <C value={{ ms, notify }}>{children}<ul aria-label="Notifications">{ms.map((m) => <One key={m.id} m={m} ms={durationMs} close={() => set((p) => p.filter((x) => x.id !== m.id))} />)}</ul></C>;
}
export function useSnackbar() { const c = useContext(C); if (!c) throw new Error("useSnackbar needs a SnackbarProvider"); return c.notify; }
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> "What happens to the sixth?" is the reported follow-up. Drop, push out or queue are all fine answers. Not having thought about it is not.`,
};
