import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-05",
  title: "Close the cart with Escape",
  difficulty: 2,
  prompt: `<p>A button <b>Open cart</b> opens a panel with <code>role="dialog"</code> and <code>aria-label="Cart"</code>, containing the heading <b>Your cart</b> and a <b>Close</b> button. The Close button works already.</p>
<p>Make the <kbd>Escape</kbd> key close the panel too. Listen for <code>keydown</code> on <code>window</code> or <code>document</code>, but <b>only while the panel is open</b>: remove the listener when it closes.</p>`,
  hint: [
    "Put the listener in a <code>CartPanel</code> component that's only rendered while open, or in an effect that depends on <code>open</code>.",
    '<code>if (e.key === "Escape") onClose();</code>, and return a cleanup that removes the same handler.',
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded bg-blue-600 px-4 py-2 text-white">Open cart</button>
      {open && (
        <div role="dialog" aria-label="Cart" className="mt-4 w-72 rounded-xl border bg-white p-4 shadow-lg">
          <h2 className="font-semibold">Your cart</h2>
          <p className="text-sm text-slate-500">2 items</p>
          <button onClick={() => setOpen(false)} className="mt-3 rounded border px-3 py-1">Close</button>
        </div>
      )}
    </div>
  );
}
`,
  },
  tests: `
test("Open cart shows the panel and Close hides it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Open cart" }));
  expect(screen.getByRole("dialog", { name: "Cart" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("Escape closes the panel", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Open cart" }));
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("other keys do not close it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Open cart" }));
  await user.keyboard("a");
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});
test("the keydown listener is removed when the panel closes", async () => {
  const added = [], removed = [];
  const targets = [window, document];
  const saved = targets.map((t) => [t.addEventListener, t.removeEventListener]);
  targets.forEach((t, i) => {
    t.addEventListener = function (type, h, o) { if (type === "keydown") added.push(h); return saved[i][0].call(this, type, h, o); };
    t.removeEventListener = function (type, h, o) { if (type === "keydown") removed.push(h); return saved[i][1].call(this, type, h, o); };
  });
  try {
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Open cart" }));
    expect(added.length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(added.every((h) => removed.includes(h))).toBe(true);
  } finally {
    targets.forEach((t, i) => { t.addEventListener = saved[i][0]; t.removeEventListener = saved[i][1]; });
  }
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

function CartPanel({ onClose }) {
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div role="dialog" aria-label="Cart" className="mt-4 w-72 rounded-xl border bg-white p-4 shadow-lg">
      <h2 className="font-semibold">Your cart</h2>
      <p className="text-sm text-slate-500">2 items</p>
      <button onClick={onClose} className="mt-3 rounded border px-3 py-1">Close</button>
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded bg-blue-600 px-4 py-2 text-white">Open cart</button>
      {open && <CartPanel onClose={() => setOpen(false)} />}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";

function CartPanel({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div role="dialog" aria-label="Cart" className="mt-4 w-72 rounded-xl border bg-white p-4 shadow-lg">
      <h2 className="font-semibold">Your cart</h2>
      <p className="text-sm text-slate-500">2 items</p>
      <button onClick={onClose} className="mt-3 rounded border px-3 py-1">Close</button>
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded bg-blue-600 px-4 py-2 text-white">Open cart</button>
      {open && <CartPanel onClose={() => setOpen(false)} />}
    </div>
  );
}
`,
      },
      note: "Moving the panel into its own component ties the listener to the panel's life: it's added when the panel mounts and removed when it unmounts. Note the type: a native listener receives a DOM <code>KeyboardEvent</code>, not React's <code>React.KeyboardEvent</code>.",
    },
    {
      label: "effect that depends on open",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export default function App() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded bg-blue-600 px-4 py-2 text-white">Open cart</button>
      {open && (
        <div role="dialog" aria-label="Cart" className="mt-4 w-72 rounded-xl border bg-white p-4 shadow-lg">
          <h2 className="font-semibold">Your cart</h2>
          <p className="text-sm text-slate-500">2 items</p>
          <button onClick={() => setOpen(false)} className="mt-3 rounded border px-3 py-1">Close</button>
        </div>
      )}
    </div>
  );
}
`,
      },
      note: "Here one component keeps everything; the early <code>return</code> means no listener exists while the panel is closed, and changing <code>open</code> to false runs the cleanup.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";

export default function App() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }, []);
  return (
    <div>
      <button onClick={() => setOpen(true)}>Open cart</button>
      {open && (
        <div role="dialog" aria-label="Cart">
          <h2>Your cart</h2>
          <button onClick={() => setOpen(false)}>Close</button>
        </div>
      )}
    </div>
  );
}
`,
      },
    },
  ],
};
