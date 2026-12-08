import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-05",
  title: "A modal in a portal",
  difficulty: 3,
  prompt: `<p>Finish the exported <code>Modal({ title, onClose, children })</code>. The parent renders it only while it should be open.</p>
<ul>
<li>Render it into <code>document.body</code> with <code>createPortal</code> (from <code>react-dom</code>), not inside the parent's markup.</li>
<li>The dialog element has <code>role="dialog"</code>, <code>aria-modal="true"</code>, and is named by an <code>&lt;h2&gt;</code> with the <code>title</code> (<code>aria-labelledby</code>).</li>
<li>A <b>Close</b> button calls <code>onClose</code>, and so does pressing <kbd>Escape</kbd>.</li>
<li>When the modal unmounts, Escape must no longer call <code>onClose</code> (clean up your listener).</li>
</ul>
<p><code>App</code>: a <b>View cart</b> button opens a modal titled <b>Your cart</b> with the text <b>2 items</b>.</p>`,
  hint: [
    '<code>return createPortal(&lt;div role="dialog" …&gt;…&lt;/div&gt;, document.body);</code>',
    'Escape: in <code>useEffect</code>, <code>document.addEventListener("keydown", onKey)</code> and return a cleanup that removes it.',
  ],
  files: {
    "App.jsx": `import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function Modal({ title, onClose, children }) {
  return (
    <div>
      <h2>{title}</h2>
      {children}
      <button onClick={onClose}>Close</button>
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded-lg border px-3 py-1.5">View cart</button>
      {open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}
    </div>
  );
}
`,
  },
  tests: `
test("View cart opens a dialog named Your cart", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "View cart" }));
  const dialog = screen.getByRole("dialog", { name: "Your cart" });
  expect(dialog).toHaveTextContent("2 items");
  expect(dialog).toHaveAttribute("aria-modal", "true");
});
test("the dialog is rendered into document.body, outside the app", async () => {
  const { container } = render(<App />);
  await user.click(screen.getByRole("button", { name: "View cart" }));
  const dialog = screen.getByRole("dialog");
  expect(container.contains(dialog)).toBe(false);
  expect(document.body.contains(dialog)).toBe(true);
});
test("Close closes it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "View cart" }));
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("Escape closes it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "View cart" }));
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("Modal calls onClose on Escape, and stops listening after it unmounts", async () => {
  const onClose = fn();
  const { unmount } = render(<mod.Modal title="T" onClose={onClose}>x</mod.Modal>);
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
  unmount();
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/40">
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-80 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="modal-title" className="text-lg font-semibold">{title}</h2>
        <div className="py-3 text-slate-600">{children}</div>
        <button onClick={onClose} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Close</button>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded-lg border px-3 py-1.5">View cart</button>
      {open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type ModalProps = { title: string; onClose: () => void; children: React.ReactNode };

export function Modal({ title, onClose, children }: ModalProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 grid place-items-center bg-black/40">
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-80 rounded-xl bg-white p-5 shadow-xl">
        <h2 id="modal-title" className="text-lg font-semibold">{title}</h2>
        <div className="py-3 text-slate-600">{children}</div>
        <button onClick={onClose} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white">Close</button>
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)} className="rounded-lg border px-3 py-1.5">View cart</button>
      {open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}
    </div>
  );
}
`,
      },
      note: "The listener lives on <code>document</code>, so Escape works wherever focus is. The cleanup is essential: without it every opened modal leaves a listener behind. In TypeScript the DOM event type is <code>KeyboardEvent</code> (not React's).",
    },
    {
      label: "focus the dialog and use onKeyDown",
      files: {
        "App.jsx": `import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    ref.current.focus();
    return () => opener?.focus?.();
  }, []);

  return createPortal(
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="fixed inset-x-0 top-20 mx-auto w-80 rounded-xl bg-white p-5 shadow-xl outline-none"
    >
      <h2 id="modal-title">{title}</h2>
      <div>{children}</div>
      <button onClick={onClose}>Close</button>
    </div>,
    document.body
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button onClick={() => setOpen(true)}>View cart</button>
      {open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}
    </div>
  );
}
`,
      },
      note: "Moving focus into the dialog (and back to the opener on close) is what screen-reader and keyboard users need. Here the keydown handler is a normal React prop, so React removes it for you; the trade-off is that Escape only works while focus is inside the dialog.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
export function Modal({ title, onClose, children }) {
  useEffect(() => {
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") onClose(); });
  }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">{title}</h2>{children}<button onClick={onClose}>Close</button></div>,
    document.body
  );
}
export default function App() {
  const [open, setOpen] = useState(false);
  return <div><button onClick={() => setOpen(true)}>View cart</button>{open && <Modal title="Your cart" onClose={() => setOpen(false)}>2 items</Modal>}</div>;
}
`,
      },
    },
  ],
};
