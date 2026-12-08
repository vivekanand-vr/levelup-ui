import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 4
export const challenge: Challenge = {
  id: "w13-04",
  title: "Accessible quick-view modal",
  difficulty: 3,
  prompt: `<p>Add a quick-view dialog to the product list. Finish <code>Modal.jsx</code> and use it in <code>App.jsx</code>.</p>
<ul>
<li>The first 3 products each have a button labelled <b>Quick view {name}</b> (use <code>aria-label</code>).</li>
<li>Clicking it opens a dialog: an element with <code>role="dialog"</code> and <code>aria-modal="true"</code>, named by an <code>&lt;h2&gt;</code> with the product name (<code>aria-labelledby</code>). It shows the price with <code>formatPrice</code>.</li>
<li>The dialog is rendered with <code>createPortal</code> into <code>document.body</code>, not inside the app's container.</li>
<li>When it opens, focus moves to its <b>Close</b> button.</li>
<li>It closes with the <b>Close</b> button, the <kbd>Escape</kbd> key, or a click on the backdrop: an element with <code>data-testid="backdrop"</code>. Clicks inside the dialog don't close it.</li>
<li>After closing, focus returns to the button that opened it.</li>
</ul>`,
  hint: [
    '<code>import { createPortal } from "react-dom"</code> and return <code>createPortal(jsx, document.body)</code>.',
    "Make the backdrop a <b>sibling</b> of the dialog box (both inside a fixed wrapper), so clicks inside the box never reach the backdrop's <code>onClick</code>.",
    "In an effect with <code>[]</code> deps: remember <code>document.activeElement</code>, focus the Close button, add a <code>keydown</code> listener; in the cleanup remove the listener and focus the remembered element again.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";

export default function App() {
  const [selected, setSelected] = useState(null);
  return (
    <main className="p-6">
      <ul className="grid gap-4 sm:grid-cols-3">
        {products.slice(0, 3).map((p) => (
          <li key={p.id} className="rounded-xl border p-4">
            <h3 className="font-semibold">{p.name}</h3>
            {/* TODO: button labelled "Quick view {name}" */}
          </li>
        ))}
      </ul>
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <p>{formatPrice(selected.price)}</p>
        </Modal>
      )}
    </main>
  );
}
`,
    "Modal.jsx": `export default function Modal({ title, onClose, children }) {
  // TODO: portal, role="dialog", aria-modal, aria-labelledby, backdrop,
  // focus the Close button, Escape to close, return focus on close
  return (
    <div>
      <h2>{title}</h2>
      {children}
      <button onClick={onClose}>Close</button>
    </div>
  );
}
`,
  },
  tests: `
const open = (name) => user.click(screen.getByRole("button", { name: "Quick view " + name }));
test("Quick view opens a labelled modal dialog with the price", async () => {
  render(<App />);
  await open("Nova X1 Pro");
  const dialog = screen.getByRole("dialog", { name: "Nova X1 Pro" });
  expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(within(dialog).getByText("$999.00")).toBeInTheDocument();
});
test("the dialog is rendered in a portal on document.body", async () => {
  const { container } = render(<App />);
  await open("Pixelite 8");
  const dialog = screen.getByRole("dialog");
  expect(container.contains(dialog)).toBe(false);
  expect(document.body.contains(dialog)).toBe(true);
});
test("focus moves to the Close button when it opens", async () => {
  render(<App />);
  await open("Nova X1 Smartphone");
  expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
});
test("Escape closes it and focus returns to the opener", async () => {
  render(<App />);
  const opener = screen.getByRole("button", { name: "Quick view Pixelite 8" });
  await user.click(opener);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
});
test("Close and the backdrop close it; clicks inside do not", async () => {
  render(<App />);
  const opener = screen.getByRole("button", { name: "Quick view Nova X1 Pro" });
  await user.click(opener);
  await user.click(within(screen.getByRole("dialog")).getByRole("heading", { name: "Nova X1 Pro" }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(opener).toHaveFocus();
  await user.click(opener);
  await user.click(screen.getByTestId("backdrop"));
  expect(screen.queryByRole("dialog")).toBeNull();
});`,
  solutions: [
    {
      label: "focus handling inside Modal",
      files: {
        "Modal.jsx": `import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Modal({ title, onClose, children }) {
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);

  // Always call the latest onClose without re-running the focus effect.
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current.focus();
    function onKeyDown(e) {
      if (e.key === "Escape") onCloseRef.current();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (opener && opener.focus) opener.focus();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div data-testid="backdrop" className="absolute inset-0 bg-slate-900/50" onClick={() => onCloseRef.current()} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="relative w-full max-w-sm space-y-3 rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="quick-view-title" className="text-lg font-semibold">{title}</h2>
        {children}
        <button
          ref={closeRef}
          onClick={() => onCloseRef.current()}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Close
        </button>
      </div>
    </div>,
    document.body
  );
}
`,
        "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";

export default function App() {
  const [selected, setSelected] = useState(null);
  return (
    <main className="p-6">
      <ul className="grid gap-4 sm:grid-cols-3">
        {products.slice(0, 3).map((p) => (
          <li key={p.id} className="space-y-3 rounded-xl border p-4">
            <h3 className="font-semibold">{p.name}</h3>
            <button
              aria-label={"Quick view " + p.name}
              onClick={() => setSelected(p)}
              className="rounded-lg border px-3 py-1.5 text-sm hover:bg-slate-50"
            >
              Quick view
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <p className="text-2xl font-bold">{formatPrice(selected.price)}</p>
          <p className="text-sm text-slate-600">{selected.description}</p>
        </Modal>
      )}
    </main>
  );
}
`,
      },
      ts: {
        "Modal.tsx": `import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ModalProps = { title: string; onClose: () => void; children: ReactNode };

export default function Modal({ title, onClose, children }: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onCloseRef.current();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      opener?.focus();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div data-testid="backdrop" className="absolute inset-0 bg-slate-900/50" onClick={() => onCloseRef.current()} />
      <div role="dialog" aria-modal="true" aria-labelledby="quick-view-title" className="relative w-full max-w-sm space-y-3 rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="quick-view-title" className="text-lg font-semibold">{title}</h2>
        {children}
        <button ref={closeRef} onClick={() => onCloseRef.current()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">
          Close
        </button>
      </div>
    </div>,
    document.body
  );
}
`,
        "App.tsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";

type Product = { id: number; name: string; price: number; description: string };

export default function App() {
  const [selected, setSelected] = useState<Product | null>(null);
  return (
    <main className="p-6">
      <ul className="grid gap-4 sm:grid-cols-3">
        {(products as Product[]).slice(0, 3).map((p) => (
          <li key={p.id} className="space-y-3 rounded-xl border p-4">
            <h3 className="font-semibold">{p.name}</h3>
            <button aria-label={"Quick view " + p.name} onClick={() => setSelected(p)} className="rounded-lg border px-3 py-1.5 text-sm">
              Quick view
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <p className="text-2xl font-bold">{formatPrice(selected.price)}</p>
          <p className="text-sm text-slate-600">{selected.description}</p>
        </Modal>
      )}
    </main>
  );
}
`,
      },
      note: "The focus effect runs once per opening (<code>[]</code> deps). Because the parent passes a new <code>onClose</code> arrow on every render, it's kept in a ref; otherwise the effect would re-run, re-capture the active element and lose track of the opener.",
    },
    {
      label: "the parent remembers the opener",
      files: {
        "Modal.jsx": `import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Modal({ title, onClose, children }) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current.focus();
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 grid place-items-center"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div data-testid="backdrop" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="dlg-title" className="relative rounded-xl bg-white p-6">
        <h2 id="dlg-title">{title}</h2>
        {children}
        <button ref={closeRef} onClick={onClose}>Close</button>
      </section>
    </div>,
    document.body
  );
}
`,
        "App.jsx": `import { useRef, useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";

export default function App() {
  const [selected, setSelected] = useState(null);
  const openerRef = useRef(null);

  function openFor(product, button) {
    openerRef.current = button;
    setSelected(product);
  }
  function close() {
    setSelected(null);
    openerRef.current?.focus();
  }

  return (
    <main className="p-6">
      <ul>
        {products.slice(0, 3).map((p) => (
          <li key={p.id}>
            <h3>{p.name}</h3>
            <button aria-label={"Quick view " + p.name} onClick={(e) => openFor(p, e.currentTarget)}>
              Quick view
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <Modal title={selected.name} onClose={close}>
          <p>{formatPrice(selected.price)}</p>
        </Modal>
      )}
    </main>
  );
}
`,
      },
      note: 'Here the parent owns "where focus goes back to", and Escape is handled with React\'s <code>onKeyDown</code> on the wrapper, which works because focus is always inside the dialog. React events bubble through portals to their React parent, even though the DOM node lives elsewhere.',
    },
  ],
  traps: [
    {
      files: {
        "Modal.jsx": `import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
export default function Modal({ title, onClose, children }) {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  return createPortal(
    <div>
      <div data-testid="backdrop" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="t"><h2 id="t">{title}</h2>{children}<button ref={closeRef} onClick={onClose}>Close</button></div>
    </div>,
    document.body
  );
}
`,
        "App.jsx": `import { useState } from "react";
import { products, formatPrice } from "shopverse";
import Modal from "./Modal";
export default function App() {
  const [selected, setSelected] = useState(null);
  return (
    <main>
      {products.slice(0, 3).map((p) => <div key={p.id}><h3>{p.name}</h3><button aria-label={"Quick view " + p.name} onClick={() => setSelected(p)}>Quick view</button></div>)}
      {selected && <Modal title={selected.name} onClose={() => setSelected(null)}><p>{formatPrice(selected.price)}</p></Modal>}
    </main>
  );
}
`,
      },
    },
  ],
  explain:
    "The trap looks right in the preview, but keyboard users lose their place: after closing, focus falls back to <code>&lt;body&gt;</code> and they have to tab from the top of the page again.",
};
