import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w11-07",
  title: "Lazy-loaded reviews",
  difficulty: 2,
  prompt: `<p>The reviews section is rarely opened, so its code shouldn't load up front. Change <code>App</code> so that:</p>
<ul>
<li><code>Reviews</code> is loaded with <code>lazy()</code>. To make the loading visible, use the provided <code>wait</code> helper: <code>lazy(() =&gt; wait(300).then(() =&gt; import("./Reviews")))</code>.</li>
<li>Nothing from the reviews shows until the <b>Show reviews</b> button is clicked.</li>
<li>While the code loads, a <code>&lt;Suspense&gt;</code> fallback shows <b>Loading reviews...</b></li>
</ul>`,
  hint: [
    'Remove the normal <code>import Reviews from "./Reviews"</code> line.',
    "<code>&lt;Suspense fallback={&lt;p&gt;Loading reviews...&lt;/p&gt;}&gt;&lt;Reviews /&gt;&lt;/Suspense&gt;</code>",
  ],
  files: {
    "App.jsx": `import { lazy, Suspense, useState } from "react";
import Reviews from "./Reviews";

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <h1 className="text-xl font-semibold">Nova X1 Smartphone</h1>
      <button onClick={() => setShow(true)} className="rounded-lg border px-3 py-1.5">Show reviews</button>
      {show && <Reviews />}
    </div>
  );
}
`,
    "Reviews.jsx": `export default function Reviews() {
  return (
    <section>
      <h2 className="font-semibold">Reviews</h2>
      <p>4.6 out of 5 from 214 reviews.</p>
    </section>
  );
}
`,
  },
  tests: `
test("shows no reviews before the click", () => {
  render(<App />);
  expect(screen.queryByRole("heading", { name: "Reviews" })).toBeNull();
});
test("shows the fallback while loading, then the reviews", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Show reviews" }));
  expect(screen.getByText("Loading reviews...")).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "Reviews" })).toBeInTheDocument();
  expect(screen.queryByText("Loading reviews...")).toBeNull();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { lazy, Suspense, useState } from "react";

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const Reviews = lazy(() => wait(300).then(() => import("./Reviews")));

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3 p-6">
      <h1 className="text-xl font-semibold">Nova X1 Smartphone</h1>
      <button onClick={() => setShow(true)} className="rounded-lg border px-3 py-1.5">Show reviews</button>
      {show && (
        <Suspense fallback={<p className="text-slate-400">Loading reviews...</p>}>
          <Reviews />
        </Suspense>
      )}
    </div>
  );
}
`,
      },
      note: "<code>lazy</code> sits at the top level of the module, so it's created once. In a real app it's just <code>lazy(() =&gt; import(\"./Reviews\"))</code>: the bundler splits that file into its own chunk.",
    },
    {
      label: "Suspense around the whole section",
      files: {
        "App.jsx": `import { lazy, Suspense, useState } from "react";

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const Reviews = lazy(() => wait(300).then(() => import("./Reviews")));

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <Suspense fallback={<p>Loading reviews...</p>}>
      <div className="space-y-3 p-6">
        <h1>Nova X1 Smartphone</h1>
        <button onClick={() => setShow(true)}>Show reviews</button>
        {show && <Reviews />}
      </div>
    </Suspense>
  );
}
`,
      },
      note: "This passes too, but the whole page (heading and button included) is replaced by the fallback while the reviews load. Put Suspense as close to the lazy part as you can.",
    },
  ],
};
