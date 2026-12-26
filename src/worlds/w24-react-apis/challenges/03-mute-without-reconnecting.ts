import type { Challenge } from "../../types";

const tracker = (imports: string, body: string) => `import { ${imports} } from "react";
import { connect } from "./tracker";

export default function Tracker({ orderId, muted }) {
  const [updates, setUpdates] = useState([]);
${body}
  return (
    <ul aria-label="Updates" className="space-y-1">
      {updates.map((u, i) => <li key={i} className="rounded bg-slate-100 px-3 py-1">{u}</li>)}
    </ul>
  );
}
`;

export const challenge: Challenge = {
  id: "w24-03",
  title: "Mute without reconnecting",
  difficulty: 3,
  prompt: `<p><code>Tracker</code> connects to the courier's live feed and lists the updates of an order. While <b>muted</b>, new updates must be ignored. It works, but every click on <b>Mute</b> closes the connection and opens a new one, and updates sent meanwhile are lost.</p>
<p>Fix <code>Tracker.jsx</code> so that:</p>
<ul>
<li>the connection depends <b>only</b> on <code>orderId</code>;</li>
<li>each update is judged by the value <code>muted</code> has <b>when it arrives</b>;</li>
<li>another order disconnects from the old one and connects to the new one.</li>
</ul>`,
  hint: [
    "The effect should <i>react</i> to <code>orderId</code>, but only <i>read</i> <code>muted</code>. That is what <code>useEffectEvent</code> is for.",
    "<code>const onUpdate = useEffectEvent((text) =&gt; { if (!muted) setUpdates((u) =&gt; [...u, text]); });</code> and then call it from the effect.",
    "Just removing <code>muted</code> from the array is not enough: the callback would keep the value from the first render.",
  ],
  files: {
    "Tracker.jsx": tracker(
      "useEffect, useState",
      `
  useEffect(() => {
    return connect(orderId, (text) => {
      if (!muted) setUpdates((u) => [...u, text]);
    });
  }, [orderId, muted]); // TODO: muting should not reconnect
`,
    ),
    "tracker.js": `// A pretend live connection. connect() returns a function that disconnects.
const open = new Map(); // callback -> order id
export const log = []; // "connect 1001", "disconnect 1001", …

export function connect(orderId, onUpdate) {
  log.push("connect " + orderId);
  open.set(onUpdate, orderId);
  return () => {
    log.push("disconnect " + orderId);
    open.delete(onUpdate);
  };
}

/** The courier sends an update. */
export function send(orderId, text) {
  for (const [onUpdate, id] of open) if (id === orderId) onUpdate(text);
}
`,
    "App.jsx": `import { useState } from "react";
import Tracker from "./Tracker";
import { send } from "./tracker";

const STEPS = ["Picked up", "At the depot", "Out for delivery", "Two stops away"];

export default function App() {
  const [muted, setMuted] = useState(false);
  const [step, setStep] = useState(0);
  return (
    <div className="space-y-3 p-4">
      <button aria-pressed={muted} onClick={() => setMuted(!muted)} className="mr-2 rounded border border-slate-300 px-3 py-1 aria-pressed:bg-slate-200">
        Mute
      </button>
      <button
        onClick={() => {
          send(1001, STEPS[step % STEPS.length]);
          setStep(step + 1);
        }}
        className="rounded bg-blue-600 px-3 py-1 text-white"
      >
        Send an update
      </button>
      <Tracker orderId={1001} muted={muted} />
    </div>
  );
}
`,
  },
  entry: "App.jsx",
  tests: `
import Tracker from "./Tracker";
import { log, send } from "./tracker";
const items = () => screen.queryAllByRole("listitem").map((li) => li.textContent);
test("lists the updates of its order", () => {
  render(<Tracker orderId={1001} muted={false} />);
  act(() => { send(1001, "Picked up"); send(1002, "Someone else's parcel"); });
  expect(items()).toEqual(["Picked up"]);
});
test("ignores updates while muted, and listens again afterwards", () => {
  const { rerender } = render(<Tracker orderId={1001} muted={false} />);
  rerender(<Tracker orderId={1001} muted={true} />);
  act(() => send(1001, "At the depot"));
  expect(items()).toEqual([]);
  rerender(<Tracker orderId={1001} muted={false} />);
  act(() => send(1001, "Out for delivery"));
  expect(items()).toEqual(["Out for delivery"]);
});
test("muting keeps the same connection", () => {
  log.length = 0;
  const { rerender } = render(<Tracker orderId={1001} muted={false} />);
  rerender(<Tracker orderId={1001} muted={true} />);
  rerender(<Tracker orderId={1001} muted={false} />);
  expect(log).toEqual(["connect 1001"]);
});
test("another order: disconnect, then connect", () => {
  log.length = 0;
  const { rerender, unmount } = render(<Tracker orderId={1001} muted={false} />);
  rerender(<Tracker orderId={1003} muted={false} />);
  unmount();
  expect(log).toEqual(["connect 1001", "disconnect 1001", "connect 1003", "disconnect 1003"]);
});`,
  solutions: [
    {
      label: "useEffectEvent",
      files: {
        "Tracker.jsx": tracker(
          "useEffect, useEffectEvent, useState",
          `  // Always runs with the latest muted, and is not a dependency
  const onUpdate = useEffectEvent((text) => {
    if (!muted) setUpdates((u) => [...u, text]);
  });

  useEffect(() => connect(orderId, (text) => onUpdate(text)), [orderId]);
`,
        ),
      },
      note: "The effect lists what it <i>reacts</i> to. The Effect Event holds the part that only <i>reads</i>.",
    },
    {
      label: "a ref with the latest value (before React 19.2)",
      files: {
        "Tracker.jsx": tracker(
          "useEffect, useRef, useState",
          `  const mutedRef = useRef(muted);
  useEffect(() => {
    mutedRef.current = muted;
  });

  useEffect(
    () =>
      connect(orderId, (text) => {
        if (!mutedRef.current) setUpdates((u) => [...u, text]);
      }),
    [orderId],
  );
`,
        ),
      },
      note: "The pattern you will find in older code. <code>useEffectEvent</code> does the same without the extra ref and effect, and the linter understands it.",
    },
  ],
  traps: [
    {
      label: "removing the dependency (stale closure)",
      files: {
        "Tracker.jsx": tracker(
          "useEffect, useState",
          `  useEffect(() => connect(orderId, (text) => { if (!muted) setUpdates((u) => [...u, text]); }), [orderId]);
`,
        ),
      },
    },
  ],
};
