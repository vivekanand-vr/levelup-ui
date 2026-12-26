import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-06",
  title: "Chat app",
  difficulty: 4,
  companies: ["Flipkart", "Uber", "Microsoft"],
  prompt: `<p>90 minutes in the real round. The contacts are in <code>contacts.js</code>: <code>{ id, name }</code>. <code>api.js</code> has <code>sendMessage(contactId, text)</code>, which delivers a message and can fail.</p>
<ul>
<li>Left: a <code>&lt;nav aria-label="Contacts"&gt;</code> with one button per contact (its name, and the last message below) and a search box labelled <b>Search contacts</b>. The open one has <code>aria-current="true"</code>.</li>
<li>Right: the open conversation with the contact's name as a heading and the messages as <code>&lt;li&gt;</code>s, oldest first. Before one is chosen show <b>Choose a conversation</b>.</li>
<li>A text box labelled <b>Message</b> and a button <b>Send</b>. Enter sends too, <kbd>Shift</kbd>+<kbd>Enter</kbd> makes a new line. Empty messages are not sent.</li>
<li>A message appears at once with <b>Sending...</b>, which then disappears. If it fails it shows <b>Not sent</b> and a button <b>Retry</b>.</li>
<li>Each contact has its own unsent draft. Messages survive a reload (<code>localStorage</code>, key <code>chat</code>).</li>
</ul>`,
  hint: [
    `State: <code>messages</code> as one flat array <code>{ id, contactId, text, status }</code>, <code>drafts</code> as <code>{ [contactId]: text }</code>, and the open contact's id.`,
    `The answer may arrive when another conversation is open. Update the message by its id, with the function form of the setter.`,
  ],
  files: {
    "App.jsx": `import { CONTACTS } from "./contacts";
import { sendMessage } from "./api";

export default function App() {
  // TODO
  return <p>Choose a conversation</p>;
}
`,
    "contacts.js": `export const CONTACTS = [
  { id: "ana", name: "Ana Ruiz" },
  { id: "ben", name: "Ben Okafor" },
  { id: "chloe", name: "Chloe Martin" },
];
`,
    "api.js": `// The pretend server. Tests change these settings.
export const server = { delay: 600, fail: false, sent: [] };

export async function sendMessage(contactId, text) {
  const { delay, fail } = server;
  await new Promise((resolve) => setTimeout(resolve, delay));
  if (fail) throw new Error("offline");
  server.sent.push([contactId, text]);
}
`,
  },
  tests: `
import { server } from "./api";
const start = (over) => { localStorage.clear(); Object.assign(server, { delay: 15, fail: false, sent: [] }, over); return render(<App />); };
const nav = () => within(screen.getByRole("navigation", { name: "Contacts" }));
const openChat = (name) => user.click(nav().getByRole("button", { name: new RegExp(name) }));
const box = () => screen.getByLabelText("Message");
const messages = () => screen.queryAllByRole("listitem").map((l) => l.textContent);
const say = async (text) => { await user.type(box(), text); await user.click(screen.getByRole("button", { name: "Send" })); };
test("opens a conversation and searches contacts", async () => {
  start();
  expect(screen.getByText("Choose a conversation")).toBeInTheDocument();
  await openChat("Ben");
  expect(screen.getByRole("heading", { name: "Ben Okafor" })).toBeInTheDocument();
  expect(nav().getByRole("button", { name: /Ben/ })).toHaveAttribute("aria-current", "true");
  await user.type(screen.getByLabelText("Search contacts"), "CHL");
  expect(nav().getAllByRole("button")).toHaveLength(1);
});
test("sends at once and confirms later", async () => {
  start({ delay: 60 });
  await openChat("Ana");
  await say("Hello");
  expect(messages()).toHaveLength(1);
  expect(messages()[0]).toMatch(/Hello.*Sending\\.\\.\\./);
  expect(box()).toHaveValue("");
  await waitFor(() => expect(screen.queryByText("Sending...")).toBeNull());
  expect(server.sent).toEqual([["ana", "Hello"]]);
  expect(nav().getByRole("button", { name: /Ana/ })).toHaveTextContent("Hello");
});
test("Enter sends, Shift+Enter does not, empty does nothing", async () => {
  start();
  await openChat("Ana");
  await user.type(box(), "one{Shift>}{Enter}{/Shift}two");
  expect(messages()).toHaveLength(0);
  expect(box()).toHaveValue("one\\ntwo");
  await user.keyboard("{Enter}");
  expect(messages()).toHaveLength(1);
  await user.type(box(), "  {Enter}");
  expect(messages()).toHaveLength(1);
});
test("a failed message can be sent again", async () => {
  start({ fail: true });
  await openChat("Ana");
  await say("Lost?");
  expect(await screen.findByText("Not sent")).toBeInTheDocument();
  server.fail = false;
  await user.click(screen.getByRole("button", { name: "Retry" }));
  await waitFor(() => expect(server.sent).toEqual([["ana", "Lost?"]]));
  await waitFor(() => expect(screen.queryByText("Not sent")).toBeNull());
  expect(messages()).toHaveLength(1);
});
test("conversations and drafts stay apart, answers find their message", async () => {
  start({ delay: 400 });
  const quick = (text, send) => { fireEvent.change(box(), { target: { value: text } }); if (send) fireEvent.click(screen.getByRole("button", { name: "Send" })); };
  await openChat("Ana");
  quick("For Ana", true);
  quick("half a thought");
  await openChat("Ben");
  expect(messages()).toEqual([]);
  expect(box()).toHaveValue("");
  quick("For Ben", true);
  await act(() => sleep(600));
  await openChat("Ana");
  expect(messages()).toHaveLength(1);
  expect(messages()[0]).toMatch(/^For Ana/);
  expect(messages()[0]).not.toMatch(/Sending/);
  expect(box()).toHaveValue("half a thought");
});
test("messages survive a reload", async () => {
  const { unmount } = start();
  await openChat("Ana");
  await say("Remember me");
  await waitFor(() => expect(server.sent).toHaveLength(1));
  unmount();
  render(<App />);
  await openChat("Ana");
  expect(messages()[0]).toMatch(/Remember me/);
});`,
  solutions: [
    {
      label: "flat messages with a status",
      files: {
        "useMessages.js": `import { useEffect, useState } from "react";
import { sendMessage } from "./api";

const KEY = "chat";

function load() {
  try {
    // A message that was still on its way when the page closed: we do not know, so offer Retry
    return (JSON.parse(localStorage.getItem(KEY)) ?? []).map((m) => (m.status === "sending" ? { ...m, status: "failed" } : m));
  } catch {
    return [];
  }
}

export function useMessages() {
  const [messages, setMessages] = useState(load);
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(messages)), [messages]);

  const setStatus = (id, status) => setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));

  async function deliver(message) {
    setStatus(message.id, "sending");
    try {
      await sendMessage(message.contactId, message.text);
      setStatus(message.id, "sent");
    } catch {
      setStatus(message.id, "failed");
    }
  }

  function send(contactId, text) {
    const message = { id: crypto.randomUUID(), contactId, text, status: "sending" };
    setMessages((prev) => [...prev, message]);
    deliver(message);
  }

  return { messages, send, retry: deliver };
}
`,
        "App.jsx": `import { useState } from "react";
import { CONTACTS } from "./contacts";
import { useMessages } from "./useMessages";

function Conversation({ contact, messages, draft, onDraft, onSend, onRetry }) {
  function send() {
    if (!draft.trim()) return;
    onSend(draft.trim());
    onDraft("");
  }

  return (
    <section className="flex flex-1 flex-col p-4">
      <h1 className="border-b pb-3 text-lg font-bold">{contact.name}</h1>
      <ul className="flex-1 space-y-2 overflow-y-auto py-4">
        {messages.map((m) => (
          <li key={m.id} className="ml-auto w-fit max-w-md rounded-2xl bg-blue-600 px-4 py-2 whitespace-pre-wrap text-white">
            {m.text}
            {m.status === "sending" && <small className="block opacity-70">Sending...</small>}
            {m.status === "failed" && (
              <small className="block">
                <span>Not sent</span>{" "}
                <button onClick={() => onRetry(m)} className="underline">
                  Retry
                </button>
              </small>
            )}
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <textarea
          aria-label="Message"
          rows={1}
          value={draft}
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          className="flex-1 rounded-xl border px-3 py-2"
        />
        <button onClick={send} className="rounded-xl bg-blue-600 px-4 text-white">
          Send
        </button>
      </div>
    </section>
  );
}

export default function App() {
  const { messages, send, retry } = useMessages();
  const [openId, setOpenId] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [search, setSearch] = useState("");
  const contact = CONTACTS.find((c) => c.id === openId);

  return (
    <main className="flex h-screen">
      <nav aria-label="Contacts" className="w-64 space-y-1 border-r p-3">
        <input
          type="search"
          aria-label="Search contacts"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-2 w-full rounded border px-3 py-1"
        />
        {CONTACTS.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase())).map((c) => (
          <button
            key={c.id}
            aria-current={c.id === openId}
            onClick={() => setOpenId(c.id)}
            className="block w-full rounded-lg p-2 text-left aria-[current=true]:bg-blue-100"
          >
            <b className="block">{c.name}</b>
            <span className="block truncate text-sm text-slate-500">{messages.findLast((m) => m.contactId === c.id)?.text}</span>
          </button>
        ))}
      </nav>
      {contact ? (
        <Conversation
          contact={contact}
          messages={messages.filter((m) => m.contactId === openId)}
          draft={drafts[openId] ?? ""}
          onDraft={(text) => setDrafts({ ...drafts, [openId]: text })}
          onSend={(text) => send(openId, text)}
          onRetry={retry}
        />
      ) : (
        <p className="m-auto text-slate-500">Choose a conversation</p>
      )}
    </main>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "an old copy of the messages after the answer",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { CONTACTS } from "./contacts";
import { sendMessage } from "./api";
export default function App() {
  const [ms, setMs] = useState(() => JSON.parse(localStorage.getItem("chat")) || []), [o, setO] = useState(null), [d, setD] = useState({}), [q, setQ] = useState("");
  useEffect(() => localStorage.setItem("chat", JSON.stringify(ms)), [ms]);
  const go = async (m) => { const others = ms.filter((x) => x.id !== m.id); setMs([...others, { ...m, s: "Sending..." }]); try { await sendMessage(m.c, m.t); setMs([...others, { ...m, s: "" }]); } catch { setMs([...others, { ...m, s: "Not sent" }]); } };
  const send = () => { if (!(d[o] || "").trim()) return; go({ id: Date.now(), c: o, t: d[o].trim() }); setD({ ...d, [o]: "" }); };
  return (<><nav aria-label="Contacts"><input aria-label="Search contacts" value={q} onChange={(e) => setQ(e.target.value)} />{CONTACTS.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).map((c) => <button key={c.id} aria-current={o === c.id} onClick={() => setO(c.id)}>{c.name} {ms.findLast((m) => m.c === c.id)?.t}</button>)}</nav>{o ? <><h1>{CONTACTS.find((c) => c.id === o).name}</h1><ul>{ms.filter((m) => m.c === o).map((m) => <li key={m.id}>{m.t}<span>{m.s}</span>{m.s === "Not sent" && <button onClick={() => go(m)}>Retry</button>}</li>)}</ul><textarea aria-label="Message" value={d[o] || ""} onChange={(e) => setD({ ...d, [o]: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} /><button onClick={send}>Send</button></> : <p>Choose a conversation</p>}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> optimistic updates that survive reality: a failure, a second message on its way, another open conversation. Uber's version adds "mock the API yourself", so practise writing an <code>api.js</code> like this one.`,
};
