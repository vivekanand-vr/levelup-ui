import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w7-02",
  title: "Ready to type",
  difficulty: 1,
  prompt: `<p>On the checkout page, the <b>Coupon code</b> input should already have focus when the page appears, so customers can start typing right away.</p>`,
  hint: [
    "Attach a ref to the input.",
    "Call <code>focus()</code> inside <code>useEffect(() =&gt; { … }, [])</code>: effects run after the input exists.",
  ],
  files: {
    "App.jsx": `export default function App() {
  return (
    <form className="flex gap-2 p-6">
      <input
        aria-label="Coupon code"
        placeholder="Coupon code"
        className="rounded-lg border border-slate-300 px-3 py-2 uppercase"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">Apply</button>
    </form>
  );
}
`,
  },
  tests: `
test("the coupon input has focus as soon as the page renders", () => {
  render(<App />);
  expect(screen.getByLabelText("Coupon code")).toHaveFocus();
});
test("the Apply button is still there", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "ref + effect",
      files: {
        "App.jsx": `import { useEffect, useRef } from "react";

export default function App() {
  const couponRef = useRef(null);

  useEffect(() => {
    couponRef.current.focus();
  }, []);

  return (
    <form className="flex gap-2 p-6">
      <input
        ref={couponRef}
        aria-label="Coupon code"
        placeholder="Coupon code"
        className="rounded-lg border border-slate-300 px-3 py-2 uppercase"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">Apply</button>
    </form>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useEffect, useRef } from "react";

export default function App() {
  const couponRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    couponRef.current?.focus();
  }, []);

  return (
    <form className="flex gap-2 p-6">
      <input
        ref={couponRef}
        aria-label="Coupon code"
        placeholder="Coupon code"
        className="rounded-lg border border-slate-300 px-3 py-2 uppercase"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">Apply</button>
    </form>
  );
}
`,
      },
      note: "The empty dependency array runs the effect once, right after the first render.",
    },
    {
      label: "autoFocus attribute",
      files: {
        "App.jsx": `export default function App() {
  return (
    <form className="flex gap-2 p-6">
      <input
        autoFocus
        aria-label="Coupon code"
        placeholder="Coupon code"
        className="rounded-lg border border-slate-300 px-3 py-2 uppercase"
      />
      <button className="rounded-lg bg-blue-600 px-3 py-2 font-medium text-white">Apply</button>
    </form>
  );
}
`,
      },
      note: "React handles <code>autoFocus</code> itself and focuses the element when it's added to the page. It's the shortest option for focus-on-mount. The ref + effect version also works for focusing later, for example when a dialog opens.",
    },
  ],
};
