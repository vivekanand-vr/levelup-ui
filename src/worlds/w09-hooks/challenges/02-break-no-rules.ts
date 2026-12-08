import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 2
export const challenge: Challenge = {
  id: "w9-02",
  title: "Break no rules",
  difficulty: 2,
  prompt: `<p>The promo banner crashes the page. Check <b>Show promo</b>, then uncheck it: React throws <i>"Rendered fewer hooks than expected"</i>.</p>
<p>Fix <code>PromoBanner</code> so that:</p>
<ul>
<li>checking and unchecking <b>Show promo</b> shows and hides the banner (text <b>20% off headphones this week</b>) without crashing;</li>
<li>after clicking <b>Dismiss</b>, the banner shows <b>Promo dismissed</b> instead, and it <b>still remembers</b> that it was dismissed after hiding and showing it again.</li>
</ul>`,
  hint: [
    "Read the rules of hooks: is <code>useState</code> always called, on every render?",
    "Move <code>useState</code> above <code>if (!show) return null;</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";

export function PromoBanner({ show }) {
  if (!show) return null;
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return <p className="text-sm text-slate-500">Promo dismissed</p>;
  return (
    <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3 text-blue-800">
      <span>20% off headphones this week</span>
      <button onClick={() => setDismissed(true)} className="text-sm font-medium underline">
        Dismiss
      </button>
    </div>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show promo
      </label>
      <PromoBanner show={show} />
    </div>
  );
}
`,
  },
  tests: `
test("showing and hiding the promo does not crash", async () => {
  render(<App />);
  const box = screen.getByLabelText("Show promo");
  await user.click(box);
  expect(screen.getByText("20% off headphones this week")).toBeInTheDocument();
  await user.click(screen.getByLabelText("Show promo"));
  expect(screen.queryByText("20% off headphones this week")).toBeNull();
  expect(screen.getByLabelText("Show promo")).toBeInTheDocument();
});
test("Dismiss replaces the banner", async () => {
  render(<App />);
  await user.click(screen.getByLabelText("Show promo"));
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(screen.getByText("Promo dismissed")).toBeInTheDocument();
});
test("the dismissal is remembered after hiding and showing again", async () => {
  render(<App />);
  await user.click(screen.getByLabelText("Show promo"));
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  await user.click(screen.getByLabelText("Show promo"));
  await user.click(screen.getByLabelText("Show promo"));
  expect(screen.getByText("Promo dismissed")).toBeInTheDocument();
  expect(screen.queryByText("20% off headphones this week")).toBeNull();
});`,
  solutions: [
    {
      label: "hooks first, returns after",
      files: {
        "App.jsx": `import { useState } from "react";

export function PromoBanner({ show }) {
  const [dismissed, setDismissed] = useState(false); // always called, on every render

  if (!show) return null;
  if (dismissed) return <p className="text-sm text-slate-500">Promo dismissed</p>;
  return (
    <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3 text-blue-800">
      <span>20% off headphones this week</span>
      <button onClick={() => setDismissed(true)} className="text-sm font-medium underline">
        Dismiss
      </button>
    </div>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show promo
      </label>
      <PromoBanner show={show} />
    </div>
  );
}
`,
      },
      note: "Because <code>PromoBanner</code> stays mounted (it just returns <code>null</code>), its <code>dismissed</code> state survives being hidden.",
    },
    {
      label: "lift the state up",
      files: {
        "App.jsx": `import { useState } from "react";

export function PromoBanner({ dismissed, onDismiss }) {
  if (dismissed) return <p className="text-sm text-slate-500">Promo dismissed</p>;
  return (
    <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3 text-blue-800">
      <span>20% off headphones this week</span>
      <button onClick={onDismiss} className="text-sm font-medium underline">
        Dismiss
      </button>
    </div>
  );
}

export default function App() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show promo
      </label>
      {show && <PromoBanner dismissed={dismissed} onDismiss={() => setDismissed(true)} />}
    </div>
  );
}
`,
      },
      note: "Here the banner really unmounts when hidden, so the memory has to live in the parent. Both are fine; the first is the smaller change.",
    },
  ],
};
