import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-11",
  title: "Email inbox",
  difficulty: 4,
  companies: ["Flipkart"],
  prompt: `<p>From a written brief, as in the reported round. The mails are in <code>mails.js</code>: <code>{ id, from, subject, body, folder, read, starred }</code>, newest first, with <code>folder</code> <code>"inbox"</code> or <code>"trash"</code>.</p>
<ul>
<li>A <code>&lt;nav aria-label="Folders"&gt;</code> with buttons <b>Inbox (2)</b> (the number is the unread mails in it; no number when there are none), <b>Starred</b> (all starred mails that are not in the trash) and <b>Trash</b>. The open one has <code>aria-current="page"</code>.</li>
<li>The list named <b>Mails</b> has one <code>&lt;li&gt;</code> per mail: a checkbox <b>Select</b> + subject, a button <b>Star</b> + subject with <code>aria-pressed</code>, and a button with sender and subject that opens the mail. Unread mails have <code>data-unread="true"</code>. An empty folder says <b>Nothing here</b>.</li>
<li>Opening shows the subject as a heading, the sender and the body instead of the list, and marks the mail as read. <b>Back</b> returns to the list.</li>
<li>With mails selected, <b>Delete</b> moves them to the trash and <b>Mark as unread</b> marks them; both clear the selection. In Trash, <b>Delete</b> removes them for good. Without a selection both are disabled.</li>
<li>Changing the folder clears the selection.</li>
</ul>`,
  hint: [
    `One array of mails. A folder is a filter: <code>starred: (m) =&gt; m.starred &amp;&amp; m.folder !== "trash"</code>.`,
    `Write one function <code>update(ids, change)</code> that changes several mails. Star, read, delete and unread are all calls of it.`,
  ],
  files: {
    "App.jsx": `import { MAILS } from "./mails";

export default function App() {
  // TODO
  return <p>{MAILS.length} mails</p>;
}
`,
    "mails.js": `export const MAILS = [
  { id: 1, from: "Ana Ruiz", subject: "Offsite in May", body: "Can you make the 14th?", folder: "inbox", read: false, starred: false },
  { id: 2, from: "Build bot", subject: "Pipeline failed", body: "Step 3 of 5 failed.", folder: "inbox", read: false, starred: true },
  { id: 3, from: "Ben Okafor", subject: "Design notes", body: "Second round attached.", folder: "inbox", read: true, starred: false },
  { id: 4, from: "Shop", subject: "Your receipt", body: "Thank you for your order.", folder: "inbox", read: true, starred: true },
  { id: 5, from: "Prize team", subject: "You won", body: "Click here.", folder: "trash", read: false, starred: true },
];
`,
  },
  tests: `
const SUBJECTS = ["Offsite in May", "Pipeline failed", "Design notes", "Your receipt", "You won"];
const items = () => { const l = screen.queryByRole("list", { name: "Mails" }); return l ? within(l).queryAllByRole("listitem") : []; };
const mails = () => items().map((i) => SUBJECTS.find((s) => i.textContent.includes(s)));
const unread = () => items().filter((i) => i.getAttribute("data-unread") === "true").map((i) => SUBJECTS.find((s) => i.textContent.includes(s)));
const folder = (name) => within(screen.getByRole("navigation", { name: "Folders" })).getByRole("button", { name: new RegExp("^" + name) });
const press = (name) => user.click(screen.getByRole("button", { name }));
const pick = (s) => user.click(screen.getByRole("checkbox", { name: "Select " + s }));
const openMail = (from, s) => user.click(screen.getByRole("button", { name: new RegExp(from + ".*" + s) }));
test("shows folders and counts unread mails", async () => {
  render(<App />);
  expect(mails()).toEqual(SUBJECTS.slice(0, 4));
  expect(unread()).toEqual(["Offsite in May", "Pipeline failed"]);
  expect(folder("Inbox")).toHaveTextContent(/^Inbox \\(2\\)$/);
  expect(folder("Inbox")).toHaveAttribute("aria-current", "page");
  await user.click(folder("Starred"));
  expect(mails()).toEqual(["Pipeline failed", "Your receipt"]);
  await user.click(folder("Trash"));
  expect(mails()).toEqual(["You won"]);
  expect(folder("Trash")).toHaveTextContent(/^Trash$/);
});
test("opening a mail marks it as read", async () => {
  render(<App />);
  await openMail("Ana Ruiz", "Offsite in May");
  expect(screen.getByRole("heading", { name: "Offsite in May" })).toBeInTheDocument();
  expect(screen.getByText("Can you make the 14th?")).toBeInTheDocument();
  expect(items()).toHaveLength(0);
  await press("Back");
  expect(unread()).toEqual(["Pipeline failed"]);
  await openMail("Build bot", "Pipeline failed");
  await press("Back");
  expect(folder("Inbox")).toHaveTextContent(/^Inbox$/);
});
test("stars", async () => {
  render(<App />);
  const star = screen.getByRole("button", { name: "Star Design notes" });
  expect(star).toHaveAttribute("aria-pressed", "false");
  await user.click(star);
  await user.click(folder("Starred"));
  expect(mails()).toEqual(["Pipeline failed", "Design notes", "Your receipt"]);
  await press("Star Design notes");
  expect(mails()).toEqual(["Pipeline failed", "Your receipt"]);
});
test("works on several mails at once", async () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
  await pick("Design notes");
  await pick("Your receipt");
  await press("Mark as unread");
  expect(folder("Inbox")).toHaveTextContent("Inbox (4)");
  expect(screen.getByRole("checkbox", { name: "Select Design notes" })).not.toBeChecked();
  await pick("Offsite in May");
  await pick("Your receipt");
  await press("Delete");
  expect(mails()).toEqual(["Pipeline failed", "Design notes"]);
  await user.click(folder("Starred"));
  expect(mails()).toEqual(["Pipeline failed"]);
});
test("the trash deletes for good, and folders do not share a selection", async () => {
  render(<App />);
  await pick("Design notes");
  await user.click(folder("Trash"));
  expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
  await pick("You won");
  await press("Delete");
  expect(screen.getByText("Nothing here")).toBeInTheDocument();
  await user.click(folder("Inbox"));
  expect(mails()).toHaveLength(4);
  expect(screen.getByRole("checkbox", { name: "Select Design notes" })).not.toBeChecked();
});`,
  followUps: [
    {
      title: "Select all, and undo",
      prompt: `<ul>
<li>A checkbox <b>Select all</b> above the list ticks every mail of the open folder, or none. It is <b>indeterminate</b> when only some are ticked.</li>
<li>After a Delete show <b>2 mails deleted</b> (or <b>1 mail deleted</b>) and a button <b>Undo</b> that brings them back, also after deleting for good.</li>
</ul>`,
      tests: `
test("select all follows the selection", async () => {
  render(<App />);
  const all = () => screen.getByRole("checkbox", { name: "Select all" });
  await pick("Design notes");
  expect(all().indeterminate).toBe(true);
  await user.click(all());
  expect(all()).toBeChecked();
  expect(all().indeterminate).toBe(false);
  await user.click(all());
  expect(screen.getAllByRole("checkbox").some((c) => c.checked)).toBe(false);
});
test("a delete can be undone", async () => {
  render(<App />);
  await pick("Design notes");
  await pick("Offsite in May");
  await press("Delete");
  expect(screen.getByText("2 mails deleted")).toBeInTheDocument();
  await press("Undo");
  expect(mails()).toEqual(SUBJECTS.slice(0, 4));
  expect(screen.queryByText("2 mails deleted")).toBeNull();
  await user.click(folder("Trash"));
  await pick("You won");
  await press("Delete");
  expect(screen.getByText("1 mail deleted")).toBeInTheDocument();
  await press("Undo");
  expect(mails()).toEqual(["You won"]);
});`,
    },
  ],
  solutions: [
    {
      label: "folders are filters, actions are one update",
      files: {
        "App.jsx": `import { useState } from "react";
import { MAILS } from "./mails";

const FOLDERS = [
  { id: "inbox", title: "Inbox", has: (m) => m.folder === "inbox" },
  { id: "starred", title: "Starred", has: (m) => m.starred && m.folder !== "trash" },
  { id: "trash", title: "Trash", has: (m) => m.folder === "trash" },
];

function MailRow({ mail, selected, onSelect, onStar, onOpen }) {
  return (
    <li data-unread={!mail.read} className="flex items-center gap-3 border-b p-2 data-[unread=true]:font-bold">
      <input type="checkbox" aria-label={\`Select \${mail.subject}\`} checked={selected} onChange={onSelect} />
      <button aria-label={\`Star \${mail.subject}\`} aria-pressed={mail.starred} onClick={onStar}>
        {mail.starred ? "★" : "☆"}
      </button>
      <button onClick={onOpen} className="flex flex-1 gap-4 text-left">
        <span className="w-32">{mail.from}</span> <span>{mail.subject}</span>
      </button>
    </li>
  );
}

export default function App() {
  const [mails, setMails] = useState(MAILS);
  const [folderId, setFolderId] = useState("inbox");
  const [openId, setOpenId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleted, setDeleted] = useState(null); // { count, before }: the last delete

  const folder = FOLDERS.find((f) => f.id === folderId);
  const visible = mails.filter(folder.has);
  const open = mails.find((m) => m.id === openId);
  const unreadCount = mails.filter((m) => m.folder === "inbox" && !m.read).length;
  const allSelected = visible.length > 0 && selectedIds.length === visible.length;

  const update = (ids, change) => setMails(mails.map((m) => (ids.includes(m.id) ? { ...m, ...change } : m)));

  function openFolder(id) {
    setFolderId(id);
    setOpenId(null);
    setSelectedIds([]);
  }

  function openMail(mail) {
    update([mail.id], { read: true });
    setOpenId(mail.id);
  }

  function star(mail) {
    update([mail.id], { starred: !mail.starred });
    // In Starred, the mail leaves the list: it must not stay selected
    if (folderId === "starred") setSelectedIds(selectedIds.filter((id) => id !== mail.id));
  }

  function deleteSelected() {
    setDeleted({ count: selectedIds.length, before: mails });
    if (folderId === "trash") setMails(mails.filter((m) => !selectedIds.includes(m.id)));
    else update(selectedIds, { folder: "trash" });
    setSelectedIds([]);
  }

  return (
    <div className="flex gap-6 p-6">
      <nav aria-label="Folders" className="flex w-40 flex-col items-start gap-2">
        {FOLDERS.map((f) => (
          <button
            key={f.id}
            aria-current={f.id === folderId ? "page" : undefined}
            onClick={() => openFolder(f.id)}
            className="aria-[current=page]:font-bold"
          >
            {f.id === "inbox" && unreadCount > 0 ? \`\${f.title} (\${unreadCount})\` : f.title}
          </button>
        ))}
      </nav>

      {open ? (
        <article className="flex-1 space-y-3">
          <button onClick={() => setOpenId(null)}>Back</button>
          <h1 className="text-xl font-bold">{open.subject}</h1>
          <p className="text-slate-500">{open.from}</p>
          <p>{open.body}</p>
        </article>
      ) : (
        <main className="flex-1">
          <div className="flex items-center gap-4 border-b p-2">
            <input
              type="checkbox"
              aria-label="Select all"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = selectedIds.length > 0 && !allSelected;
              }}
              onChange={() => setSelectedIds(allSelected ? [] : visible.map((m) => m.id))}
            />
            <button disabled={!selectedIds.length} onClick={deleteSelected} className="disabled:opacity-40">
              Delete
            </button>
            <button
              disabled={!selectedIds.length}
              onClick={() => {
                update(selectedIds, { read: false });
                setSelectedIds([]);
              }}
              className="disabled:opacity-40"
            >
              Mark as unread
            </button>
          </div>
          {deleted && (
            <div role="status" className="flex gap-3 bg-slate-100 p-2">
              <span>{\`\${deleted.count} \${deleted.count === 1 ? "mail" : "mails"} deleted\`}</span>
              <button
                onClick={() => {
                  setMails(deleted.before);
                  setDeleted(null);
                }}
              >
                Undo
              </button>
            </div>
          )}
          {visible.length === 0 ? (
            <p className="p-4">Nothing here</p>
          ) : (
            <ul aria-label="Mails">
              {visible.map((mail) => (
                <MailRow
                  key={mail.id}
                  mail={mail}
                  selected={selectedIds.includes(mail.id)}
                  onSelect={() =>
                    setSelectedIds(selectedIds.includes(mail.id) ? selectedIds.filter((id) => id !== mail.id) : [...selectedIds, mail.id])
                  }
                  onStar={() => star(mail)}
                  onOpen={() => openMail(mail)}
                />
              ))}
            </ul>
          )}
        </main>
      )}
    </div>
  );
}
`,
      },
      note: `Undo restores all mails as they were before the delete, which also takes back anything done in between. A server version would store the ids and their old folder instead.`,
    },
  ],
  traps: [
    {
      label: "the selection survives a change of folder",
      files: {
        "App.jsx": `import { useState } from "react";
import { MAILS } from "./mails";
const F = { Inbox: (m) => m.folder === "inbox", Starred: (m) => m.starred && m.folder !== "trash", Trash: (m) => m.folder === "trash" };
export default function App() {
  const [ms, setMs] = useState(MAILS), [f, setF] = useState("Inbox"), [o, setO] = useState(null), [s, setS] = useState([]);
  const up = (ids, c) => setMs(ms.map((m) => (ids.includes(m.id) ? { ...m, ...c } : m)));
  const n = ms.filter((m) => F.Inbox(m) && !m.read).length, v = ms.filter(F[f]), m = ms.find((x) => x.id === o);
  return (<><nav aria-label="Folders">{Object.keys(F).map((k) => <button key={k} aria-current={k === f ? "page" : undefined} onClick={() => { setF(k); setO(null); }}>{k === "Inbox" && n ? \`Inbox (\${n})\` : k}</button>)}</nav>{m ? <><button onClick={() => setO(null)}>Back</button><h1>{m.subject}</h1><p>{m.body}</p></> : <><button disabled={!s.length} onClick={() => { f === "Trash" ? setMs(ms.filter((x) => !s.includes(x.id))) : up(s, { folder: "trash" }); setS([]); }}>Delete</button><button disabled={!s.length} onClick={() => { up(s, { read: false }); setS([]); }}>Mark as unread</button>{v.length ? <ul aria-label="Mails">{v.map((x) => <li key={x.id} data-unread={!x.read}><input type="checkbox" aria-label={"Select " + x.subject} checked={s.includes(x.id)} onChange={() => setS(s.includes(x.id) ? s.filter((i) => i !== x.id) : [...s, x.id])} /><button aria-label={"Star " + x.subject} aria-pressed={x.starred} onClick={() => up([x.id], { starred: !x.starred })} /><button onClick={() => { up([x.id], { read: true }); setO(x.id); }}>{x.from} {x.subject}</button></li>)}</ul> : "Nothing here"}</>}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the round ends with a review of your code. Small components, one <code>update</code> function and folders as data are easier to defend than fifteen handlers. And read the brief twice: "starred, but not in the trash" is there on purpose.`,
};
