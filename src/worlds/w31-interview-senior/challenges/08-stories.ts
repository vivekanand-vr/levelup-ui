import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-08",
  title: "Instagram-style stories",
  difficulty: 3,
  companies: ["Microsoft"],
  prompt: `<p>Write <code>Stories</code> in <code>Stories.jsx</code>, like the stories at the top of a social app. It takes <code>users</code>: <code>{ id, name, stories: [{ id, src, alt }] }</code>, and <code>durationMs</code> (default 5000).</p>
<ul>
<li>One button per user: <b>Ana, new</b>, or <b>Ana, seen</b> after all of that user's stories have been shown.</li>
<li>Clicking opens a <code>role="dialog"</code> named by the user, with one image at a time and one <code>role="progressbar"</code> per story of that user. Finished ones have <code>aria-valuenow="100"</code>, later ones <code>"0"</code>.</li>
<li>After <code>durationMs</code> the next story follows, then the next user's first story. After the very last one the dialog closes.</li>
<li>Buttons <b>Next</b>, <b>Previous</b> (also across users) and <b>Close</b>. Previous on the very first story does nothing.</li>
<li>A user you open again starts at the first story that has not been seen, or at the beginning if all have been.</li>
</ul>`,
  hint: [`Turn all stories into one flat list with the user's index. Next and Previous are then +1 and -1.`],
  files: {
    "App.jsx": `import Stories from "./Stories";

const picture = (color) => "data:image/svg+xml," + encodeURIComponent(\`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 160"><rect width="90" height="160" fill="\${color}"/></svg>\`);

const USERS = [
  { id: "ana", name: "Ana", stories: [{ id: "a1", src: picture("#0f766e"), alt: "Morning run" }, { id: "a2", src: picture("#0e7490"), alt: "Breakfast" }] },
  { id: "ben", name: "Ben", stories: [{ id: "b1", src: picture("#b45309"), alt: "New bike" }] },
];

export default function App({ durationMs = 5000 }) {
  return <Stories users={USERS} durationMs={durationMs} />;
}
`,
    "Stories.jsx": `export default function Stories({ users, durationMs = 5000 }) {
  // TODO
  return users.map((user) => <button key={user.id}>{user.name}, new</button>);
}
`,
  },
  tests: `
const press = (name) => fireEvent.click(screen.getByRole("button", { name }));
const image = () => screen.queryByRole("img")?.getAttribute("alt");
const bars = () => screen.getAllByRole("progressbar").map((b) => Number(b.getAttribute("aria-valuenow")));
test("opens a user's stories and steps through them", () => {
  render(<App />);
  press("Ana, new");
  expect(screen.getByRole("dialog", { name: "Ana" })).toBeInTheDocument();
  expect(image()).toBe("Morning run");
  expect(bars()).toHaveLength(2);
  press("Next");
  expect(image()).toBe("Breakfast");
  expect(bars()[0]).toBe(100);
  press("Next");
  expect(screen.getByRole("dialog", { name: "Ben" })).toBeInTheDocument();
  expect(bars()).toHaveLength(1);
  press("Previous");
  expect(image()).toBe("Breakfast");
  press("Previous");
  press("Previous");
  expect(image()).toBe("Morning run");
  press("Next");
  press("Next");
  press("Next");
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("plays by itself and closes at the end", async () => {
  render(<App durationMs={80} />);
  press("Ana, new");
  await waitFor(() => expect(image()).toBe("Breakfast"), { interval: 10 });
  await waitFor(() => expect(image()).toBe("New bike"), { interval: 10 });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(screen.getByRole("button", { name: "Ben, seen" })).toBeInTheDocument();
});
test("a story gets its full time after Next", async () => {
  render(<App durationMs={300} />);
  press("Ana, new");
  await act(() => sleep(200));
  press("Next");
  await act(() => sleep(180));
  expect(image()).toBe("Breakfast");
});
test("remembers what has been seen", () => {
  render(<App />);
  press("Ana, new");
  press("Close");
  expect(screen.getByRole("button", { name: "Ana, new" })).toBeInTheDocument();
  press("Ana, new");
  expect(image()).toBe("Breakfast");
  press("Close");
  press("Ana, seen");
  expect(image()).toBe("Morning run");
});`,
  followUps: [
    {
      title: "Hold to pause",
      prompt: `<p>While the pointer is down on the picture, the time stands still. It continues after it is released. The arrow keys go to the next and the previous story, <kbd>Escape</kbd> closes.</p>`,
      tests: `
test("holding the picture pauses", async () => {
  render(<App durationMs={150} />);
  press("Ana, new");
  fireEvent.pointerDown(screen.getByRole("img"));
  await act(() => sleep(300));
  expect(image()).toBe("Morning run");
  fireEvent.pointerUp(screen.getByRole("img"));
  await waitFor(() => expect(image()).toBe("Breakfast"), { interval: 10 });
});
test("the keyboard works", async () => {
  render(<App />);
  press("Ana, new");
  await user.keyboard("{ArrowRight}");
  expect(image()).toBe("Breakfast");
  await user.keyboard("{ArrowLeft}");
  expect(image()).toBe("Morning run");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});`,
    },
  ],
  solutions: [
    {
      label: "one flat list and one position",
      files: {
        "Stories.jsx": `import { useEffect, useEffectEvent, useState } from "react";

const TICK = 30;

function Viewer({ user, story, storyIndex, durationMs, onNext, onPrevious, onClose }) {
  const [elapsed, setElapsed] = useState(0);
  const [held, setHeld] = useState(false);
  const next = useEffectEvent(onNext);

  useEffect(() => {
    if (held) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const passed = now - last;
      last = now;
      setElapsed((e) => e + passed);
    }, TICK);
    return () => clearInterval(id);
  }, [held]);

  const finished = elapsed >= durationMs;
  useEffect(() => {
    if (finished) next();
  }, [finished]);

  const onKey = useEffectEvent((e) => {
    if (e.key === "ArrowRight") onNext();
    if (e.key === "ArrowLeft") onPrevious();
    if (e.key === "Escape") onClose();
  });
  useEffect(() => {
    const listener = (e) => onKey(e);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label={user.name} className="fixed inset-0 flex flex-col items-center gap-3 bg-black p-4 text-white">
      <div className="flex w-80 gap-1">
        {user.stories.map((s, i) => {
          const value = i < storyIndex ? 100 : i > storyIndex ? 0 : Math.min(100, (elapsed / durationMs) * 100);
          return (
            <div key={s.id} role="progressbar" aria-label={\`Story \${i + 1}\`} aria-valuenow={Math.round(value)} className="h-1 flex-1 bg-white/30">
              <div style={{ width: \`\${value}%\` }} className="h-full bg-white" />
            </div>
          );
        })}
      </div>
      <img
        src={story.src}
        alt={story.alt}
        draggable={false}
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        className="w-80 flex-1 rounded-xl object-cover"
      />
      <div className="flex gap-6">
        <button onClick={onPrevious}>Previous</button>
        <button onClick={onClose}>Close</button>
        <button onClick={onNext}>Next</button>
      </div>
    </div>
  );
}

export default function Stories({ users, durationMs = 5000 }) {
  const all = users.flatMap((user) => user.stories.map((story, storyIndex) => ({ user, story, storyIndex })));
  const [position, setPosition] = useState(null); // index in \`all\`, or null: closed
  const [seenIds, setSeenIds] = useState(new Set());
  const isSeen = (user) => user.stories.every((s) => seenIds.has(s.id));

  function show(index) {
    if (index < 0) return;
    if (index >= all.length) return setPosition(null);
    setPosition(index);
    setSeenIds((prev) => new Set(prev).add(all[index].story.id));
  }

  function open(user) {
    const story = user.stories.find((s) => !seenIds.has(s.id)) ?? user.stories[0];
    show(all.findIndex((entry) => entry.story === story));
  }

  const current = position === null ? null : all[position];
  return (
    <>
      <div className="flex gap-4 p-4">
        {users.map((user) => (
          <button key={user.id} aria-label={\`\${user.name}, \${isSeen(user) ? "seen" : "new"}\`} onClick={() => open(user)}>
            <span
              className={\`grid size-16 place-items-center rounded-full border-4 text-xl font-bold \${isSeen(user) ? "border-slate-300" : "border-pink-500"}\`}
            >
              {user.name[0]}
            </span>
            {user.name}
          </button>
        ))}
      </div>
      {current && (
        <Viewer
          key={current.story.id} // a new story starts its time at 0
          {...current}
          durationMs={durationMs}
          onNext={() => show(position + 1)}
          onPrevious={() => show(position - 1)}
          onClose={() => setPosition(null)}
        />
      )}
    </>
  );
}
`,
      },
      note: `A real one loads the next picture in advance (<code>new Image().src = …</code>), and waits with the clock until the current one has loaded.`,
    },
  ],
  traps: [
    {
      label: "one interval that never restarts",
      files: {
        "Stories.jsx": `import { useEffect, useState } from "react";
export default function Stories({ users, durationMs = 5000 }) {
  const all = users.flatMap((u) => u.stories.map((s, i) => ({ u, s, i })));
  const [p, setP] = useState(null), [seen, setSeen] = useState([]);
  const open = p !== null && p < all.length;
  useEffect(() => { if (!open) return; const t = setInterval(() => setP((x) => x + 1), durationMs); return () => clearInterval(t); }, [open]);
  useEffect(() => { if (open) setSeen((s) => [...s, all[p].s.id]); }, [p]);
  const c = open ? all[p] : null;
  return (<>{users.map((u) => <button key={u.id} onClick={() => setP(all.findIndex((a) => a.u === u && a.s === (u.stories.find((s) => !seen.includes(s.id)) || u.stories[0])))}>{u.name}, {u.stories.every((s) => seen.includes(s.id)) ? "seen" : "new"}</button>)}{c && <div role="dialog" aria-label={c.u.name}>{c.u.stories.map((s, i) => <div key={s.id} role="progressbar" aria-valuenow={i < c.i ? 100 : 0} />)}<img src={c.s.src} alt={c.s.alt} /><button onClick={() => setP(Math.max(0, p - 1))}>Previous</button><button onClick={() => setP(p + 1)}>Next</button><button onClick={() => setP(null)}>Close</button></div>}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> this one was a design discussion first. Talk about loading the next picture early, the clock while a video buffers, and where "seen" is stored so that a second device knows about it.`,
};
