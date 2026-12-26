import type { Examples } from "../types";

export const examples: Examples = {
  id: `import { useId } from "react";

function Field({ label, hint }) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="font-medium">{label}</label>
      <input id={id} aria-describedby={id + "-hint"} className="block rounded border border-slate-300 px-2 py-1" />
      <p id={id + "-hint"} className="text-sm text-slate-500">{hint}</p>
    </div>
  );
}

export default function App() {
  return (
    <div className="space-y-4 p-4">
      <Field label="Email" hint="We send the receipt here" />
      <Field label="Phone" hint="Only for delivery problems" />
    </div>
  );
}`,
  online: `import { useSyncExternalStore } from "react";

function subscribe(callback) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

const useOnline = () => useSyncExternalStore(subscribe, () => navigator.onLine);

export default function App() {
  const online = useOnline();
  return <p className="p-4">{online ? "🟢 Online" : "🔴 Offline: changes are saved on this device"}</p>;
}`,
  effectEvent: {
    code: `import { useEffect, useEffectEvent } from "react";

function ChatRoom({ roomId, theme }) {
  // Always sees the latest theme, and is not a dependency
  const onConnected = useEffectEvent(() => showNotification("Connected!", theme));

  useEffect(() => {
    const connection = createConnection(roomId);
    connection.on("connected", () => onConnected());
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // only another room reconnects
}`,
    norun: true,
  },
  activity: `import { Activity, useState } from "react";

function Draft() {
  const [text, setText] = useState("");
  return (
    <label className="block">
      Your review
      <textarea value={text} onChange={(e) => setText(e.target.value)} className="block w-full rounded border border-slate-300 p-2" />
    </label>
  );
}

export default function App() {
  const [tab, setTab] = useState("review");
  return (
    <div className="space-y-3 p-4">
      <button onClick={() => setTab("review")} className="mr-2 rounded bg-slate-200 px-3 py-1">Review</button>
      <button onClick={() => setTab("specs")} className="rounded bg-slate-200 px-3 py-1">Specs</button>
      <Activity mode={tab === "review" ? "visible" : "hidden"}>
        <Draft />
      </Activity>
      {tab === "specs" && <p>6.1 inch display, 128 GB. Go back: your draft is still there.</p>}
    </div>
  );
}`,
  flush: `import { useRef, useState } from "react";
import { flushSync } from "react-dom";

export default function App() {
  const [messages, setMessages] = useState(["Hi!", "Where is my order?", "It ships today."]);
  const listRef = useRef(null);

  function send() {
    flushSync(() => setMessages((m) => [...m, "Message " + (m.length + 1)]));
    // the new <li> is in the DOM now
    listRef.current.lastElementChild.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className="space-y-2 p-4">
      <ul ref={listRef} className="h-24 overflow-auto rounded border border-slate-300 p-2">
        {messages.map((m, i) => <li key={i}>{m}</li>)}
      </ul>
      <button onClick={send} className="rounded bg-blue-600 px-3 py-1 text-white">Send</button>
    </div>
  );
}`,
  viewTransition: `import { startTransition, useState, ViewTransition } from "react";

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3 p-4">
      <button onClick={() => startTransition(() => setOpen(!open))} className="rounded bg-blue-600 px-3 py-1 text-white">
        {open ? "Hide" : "Show"} details
      </button>
      {open && (
        <ViewTransition>
          <p className="rounded-lg bg-blue-50 p-4">Fades in and out, in browsers with view transitions.</p>
        </ViewTransition>
      )}
    </div>
  );
}`,
};
