import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w7-04",
  title: "Jump to reviews",
  difficulty: 2,
  prompt: `<p>Product pages are long. Add a button <b>Jump to reviews</b> at the top that smoothly scrolls the reviews <code>&lt;section&gt;</code> into view: call <code>scrollIntoView({ behavior: "smooth" })</code> on the <b>section element</b> (the one containing the <b>Reviews</b> heading).</p>
<p>The scroll must only happen when the button is clicked, not when the page renders.</p>`,
  hint: [
    "Put the ref on the <code>&lt;section&gt;</code>, not on the heading.",
    '<code>reviewsRef.current.scrollIntoView({ behavior: "smooth" })</code>',
  ],
  files: {
    "App.jsx": `export default function App() {
  return (
    <div className="space-y-6 p-6">
      <button className="rounded-lg border border-slate-300 px-3 py-2">Jump to reviews</button>

      <article className="space-y-2">
        <h1 className="text-2xl font-bold">BassPro Headphones</h1>
        <p className="h-96 text-slate-600">Deep bass, 30 hours of battery and a foldable design.</p>
      </article>

      <section className="rounded-xl bg-slate-50 p-4">
        <h2 className="font-semibold">Reviews</h2>
        <p>Deep bass, comfy fit. (5 stars)</p>
        <p>Good but a bit heavy. (3 stars)</p>
      </section>
    </div>
  );
}
`,
  },
  tests: `
async function withScrollSpy(run) {
  const calls = [];
  const proto = HTMLElement.prototype;
  const had = Object.prototype.hasOwnProperty.call(proto, "scrollIntoView");
  const orig = proto.scrollIntoView;
  proto.scrollIntoView = function (options) { calls.push({ el: this, options }); };
  try { await run(calls); }
  finally { if (had) proto.scrollIntoView = orig; else delete proto.scrollIntoView; }
}
test("nothing scrolls before the click", async () => {
  await withScrollSpy(async (calls) => {
    render(<App />);
    expect(calls).toHaveLength(0);
  });
});
test("clicking the button scrolls the reviews section", async () => {
  await withScrollSpy(async (calls) => {
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Jump to reviews" }));
    const section = screen.getByRole("heading", { name: "Reviews" }).closest("section");
    expect(calls).toHaveLength(1);
    expect(calls[0].el).toBe(section);
  });
});
test("the scroll is smooth", async () => {
  await withScrollSpy(async (calls) => {
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Jump to reviews" }));
    expect(calls[0] && calls[0].options).toEqual({ behavior: "smooth" });
  });
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useRef } from "react";

export default function App() {
  const reviewsRef = useRef(null);

  return (
    <div className="space-y-6 p-6">
      <button
        onClick={() => reviewsRef.current.scrollIntoView({ behavior: "smooth" })}
        className="rounded-lg border border-slate-300 px-3 py-2"
      >
        Jump to reviews
      </button>

      <article className="space-y-2">
        <h1 className="text-2xl font-bold">BassPro Headphones</h1>
        <p className="h-96 text-slate-600">Deep bass, 30 hours of battery and a foldable design.</p>
      </article>

      <section ref={reviewsRef} className="rounded-xl bg-slate-50 p-4">
        <h2 className="font-semibold">Reviews</h2>
        <p>Deep bass, comfy fit. (5 stars)</p>
        <p>Good but a bit heavy. (3 stars)</p>
      </section>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useRef } from "react";

export default function App() {
  const reviewsRef = useRef<HTMLElement>(null);

  return (
    <div className="space-y-6 p-6">
      <button
        onClick={() => reviewsRef.current?.scrollIntoView({ behavior: "smooth" })}
        className="rounded-lg border border-slate-300 px-3 py-2"
      >
        Jump to reviews
      </button>

      <article className="space-y-2">
        <h1 className="text-2xl font-bold">BassPro Headphones</h1>
        <p className="h-96 text-slate-600">Deep bass, 30 hours of battery and a foldable design.</p>
      </article>

      <section ref={reviewsRef} className="rounded-xl bg-slate-50 p-4">
        <h2 className="font-semibold">Reviews</h2>
        <p>Deep bass, comfy fit. (5 stars)</p>
        <p>Good but a bit heavy. (3 stars)</p>
      </section>
    </div>
  );
}
`,
      },
      note: "A <code>&lt;section&gt;</code> is an <code>HTMLElement</code> (there's no special <code>HTMLSectionElement</code> type).",
    },
    {
      label: "a named handler",
      files: {
        "App.jsx": `import { useRef } from "react";

export default function App() {
  const reviewsRef = useRef(null);

  function jump(e) {
    e.preventDefault();
    reviewsRef.current.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="space-y-6 p-6">
      <button type="button" onClick={jump} className="rounded-lg border border-slate-300 px-3 py-2">
        Jump to reviews
      </button>

      <article className="space-y-2">
        <h1 className="text-2xl font-bold">BassPro Headphones</h1>
        <p className="h-96 text-slate-600">Deep bass, 30 hours of battery and a foldable design.</p>
      </article>

      <section id="reviews" ref={reviewsRef} className="scroll-mt-4 rounded-xl bg-slate-50 p-4">
        <h2 className="font-semibold">Reviews</h2>
        <p>Deep bass, comfy fit. (5 stars)</p>
        <p>Good but a bit heavy. (3 stars)</p>
      </section>
    </div>
  );
}
`,
      },
      note: 'Without JavaScript, <code>&lt;a href="#reviews"&gt;</code> plus the CSS rule <code>scroll-behavior: smooth</code> (Tailwind: <code>scroll-smooth</code> on <code>&lt;html&gt;</code>) gives a similar result. The ref version works anywhere, even inside scrollable panels and without ids.',
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useRef } from "react";

export default function App() {
  const headingRef = useRef(null);
  return (
    <div className="space-y-6 p-6">
      <button onClick={() => headingRef.current.scrollIntoView({ behavior: "smooth" })}>Jump to reviews</button>
      <section>
        <h2 ref={headingRef}>Reviews</h2>
      </section>
    </div>
  );
}
`,
      },
    },
  ],
};
