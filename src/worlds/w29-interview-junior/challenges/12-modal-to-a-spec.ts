import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-12",
  title: "Modal to a spec",
  difficulty: 2,
  companies: ["Amazon", "Microsoft"],
  prompt: `<p>Build a page with one button, <b>Watch a video</b>, that opens a modal.</p>
<ul>
<li>The modal has <code>role="dialog"</code>, <code>aria-modal="true"</code> and the accessible name <b>Now playing</b> (its heading). It shows the title of a random video from <code>videos.js</code>, never the same one twice in a row.</li>
<li>It closes with its <b>Close</b> button, with <kbd>Escape</kbd>, and with a click on the backdrop (the element with <code>data-testid="backdrop"</code>). A click inside the modal does not close it.</li>
<li>Focus moves to <b>Close</b> when it opens, and back to <b>Watch a video</b> when it closes.</li>
</ul>`,
  hint: [
    `A click inside the dialog bubbles up to the backdrop. Compare <code>e.target</code> with <code>e.currentTarget</code>.`,
    `Focus: an effect that runs when the dialog mounts, and whose cleanup returns the focus.`,
  ],
  files: {
    "App.jsx": `import { VIDEOS } from "./videos";

export default function App() {
  // TODO
  return <button>Watch a video</button>;
}
`,
    "videos.js": `export const VIDEOS = ["Unboxing the Nova X1", "Five desk setups", "How we pack your order", "Repair, don't replace"];
`,
  },
  tests: `
import { VIDEOS } from "./videos";
const openIt = () => user.click(screen.getByRole("button", { name: "Watch a video" }));
const dialog = () => screen.queryByRole("dialog", { name: "Now playing" });
const playing = () => VIDEOS.filter((v) => within(dialog()).queryByText(v));
test("opens a modal with one of the videos", async () => {
  render(<App />);
  expect(dialog()).toBeNull();
  await openIt();
  expect(dialog()).toHaveAttribute("aria-modal", "true");
  expect(playing()).toHaveLength(1);
});
test("never plays the same video twice in a row", async () => {
  const random = Math.random;
  Math.random = () => 0.3;
  try {
    render(<App />);
    let last;
    for (let i = 0; i < 5; i++) {
      await openIt();
      const [now] = playing();
      expect(now).not.toBe(last);
      last = now;
      await user.click(screen.getByRole("button", { name: "Close" }));
    }
  } finally {
    Math.random = random;
  }
});
test("Escape and the backdrop close it, a click inside does not", async () => {
  render(<App />);
  await openIt();
  await user.click(screen.getByRole("heading", { name: "Now playing" }));
  expect(dialog()).toBeInTheDocument();
  await user.keyboard("{Escape}");
  expect(dialog()).toBeNull();
  await openIt();
  await user.click(screen.getByTestId("backdrop"));
  expect(dialog()).toBeNull();
});
test("focus goes in and comes back", async () => {
  render(<App />);
  await openIt();
  await waitFor(() => expect(screen.getByRole("button", { name: "Close" })).toHaveFocus());
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.getByRole("button", { name: "Watch a video" })).toHaveFocus());
});`,
  solutions: [
    {
      label: "a Modal component with one effect",
      files: {
        "App.jsx": `import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { VIDEOS } from "./videos";

function Modal({ title, onClose, children }) {
  const titleId = useId();
  const closeButton = useRef(null);
  const latestClose = useRef(onClose);
  useEffect(() => {
    latestClose.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement;
    closeButton.current.focus();
    const onKeyDown = (e) => e.key === "Escape" && latestClose.current();
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      opener?.focus();
    };
  }, []);

  return createPortal(
    <div
      data-testid="backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 grid place-items-center bg-black/50 p-4"
    >
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="w-full max-w-md rounded-2xl bg-white p-6">
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
        {children}
        <button ref={closeButton} onClick={onClose} className="rounded-lg border px-4 py-2">
          Close
        </button>
      </div>
    </div>,
    document.body,
  );
}

function pickOther(current) {
  const others = VIDEOS.filter((v) => v !== current);
  return others[Math.floor(Math.random() * others.length)];
}

export default function App() {
  const [video, setVideo] = useState(null);
  const [open, setOpen] = useState(false);

  return (
    <main className="grid min-h-64 place-items-center bg-gradient-to-br from-indigo-500 to-rose-400">
      <button
        onClick={() => {
          setVideo(pickOther(video));
          setOpen(true);
        }}
        className="rounded-full bg-white px-6 py-3 font-semibold"
      >
        Watch a video
      </button>
      {open && (
        <Modal title="Now playing" onClose={() => setOpen(false)}>
          <p className="my-4 grid aspect-video place-items-center rounded-lg bg-slate-900 text-white">{video}</p>
        </Modal>
      )}
    </main>
  );
}
`,
      },
      note: `Choosing from the <i>other</i> videos needs no "pick again if equal" loop. In production, keep <kbd>Tab</kbd> inside too, or use the browser's <code>&lt;dialog&gt;</code> with <code>showModal()</code>.`,
    },
  ],
  traps: [
    {
      label: "any click closes it",
      files: {
        "App.jsx": `import { useEffect, useRef, useState } from "react";
import { VIDEOS } from "./videos";
export default function App() {
  const [i, setI] = useState(-1);
  const [open, setOpen] = useState(false);
  const opener = useRef(), close = useRef();
  useEffect(() => {
    if (!open) return;
    close.current.focus();
    const f = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", f);
    return () => { document.removeEventListener("keydown", f); opener.current?.focus(); };
  }, [open]);
  return (
    <>
      <button ref={opener} onClick={() => { setI((i + 1) % VIDEOS.length); setOpen(true); }}>Watch a video</button>
      {open && (
        <div data-testid="backdrop" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">Now playing</h2>{VIDEOS[i]}<button ref={close}>Close</button></div>
        </div>
      )}
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the parts a mock-up does not show: Escape, focus, and scrolling behind the modal.`,
};
