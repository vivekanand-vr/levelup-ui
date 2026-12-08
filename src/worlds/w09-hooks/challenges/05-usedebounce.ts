import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 5
export const challenge: Challenge = {
  id: "w9-05",
  title: "useDebounce",
  difficulty: 3,
  prompt: `<p>The search box should only search once the shopper stops typing. Implement <code>useDebounce(value, delay)</code> in <code>hooks.js</code>:</p>
<ul>
<li>It returns a <b>debounced copy</b> of <code>value</code> that only updates after <code>value</code> has stayed the same for <code>delay</code> milliseconds.</li>
<li>While the user keeps typing, intermediate values (<code>"a"</code>, <code>"ai"</code>…) must <b>never</b> come through; only the final one does.</li>
<li>The first render returns <code>value</code> as it is.</li>
</ul>
<p>The app shows <b>Showing results for "…"</b> using a 300 ms debounce.</p>`,
  hint: [
    "Keep the debounced value in <code>useState(value)</code>.",
    "In an effect on <code>[value, delay]</code>, start a <code>setTimeout</code>, and <b>return a cleanup</b> that calls <code>clearTimeout</code>.",
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { useDebounce } from "./hooks";

export default function App() {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 300);
  return (
    <div className="space-y-3 p-6">
      <input
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search ShopVerse"
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      {debounced && <p className="text-slate-600">Showing results for "{debounced}"</p>}
    </div>
  );
}
`,
    "hooks.js": `import { useState, useEffect } from "react";

// Return value, but only after it has stopped changing for "delay" ms.
export function useDebounce(value, delay) {
  return value;
}
`,
  },
  tests: `
import { useState } from "react";
import { useDebounce } from "./hooks";

const seen = [];
function Probe() {
  const [text, setText] = useState("");
  const debounced = useDebounce(text, 150);
  seen.push(debounced);
  return (
    <>
      <input aria-label="q" value={text} onChange={(e) => setText(e.target.value)} />
      <output data-testid="out">{debounced}</output>
    </>
  );
}
const distinct = (arr) => arr.filter((v, i) => i === 0 || v !== arr[i - 1]);

test("does not update while typing", async () => {
  seen.length = 0;
  render(<Probe />);
  await user.type(screen.getByLabelText("q"), "nova");
  expect(screen.getByTestId("out")).toHaveTextContent(/^$/);
});
test("updates after the delay", async () => {
  seen.length = 0;
  render(<Probe />);
  await user.type(screen.getByLabelText("q"), "nova");
  await waitFor(() => expect(screen.getByTestId("out")).toHaveTextContent("nova"));
});
test("only the final value ever comes through", async () => {
  seen.length = 0;
  render(<Probe />);
  await user.type(screen.getByLabelText("q"), "nova");
  await waitFor(() => expect(screen.getByTestId("out")).toHaveTextContent("nova"));
  await sleep(250);
  expect(distinct(seen)).toEqual(["", "nova"]);
});
test("App shows the debounced search", async () => {
  render(<App />);
  await user.type(screen.getByLabelText("Search"), "air");
  expect(await screen.findByText('Showing results for "air"', {}, { timeout: 2000 })).toBeInTheDocument();
});`,
  solutions: [
    {
      files: {
        "hooks.js": `import { useState, useEffect } from "react";

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // a new keystroke cancels the old timer
  }, [value, delay]);

  return debounced;
}
`,
      },
      ts: {
        "hooks.ts": `import { useState, useEffect } from "react";

export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
`,
      },
      note: "Every time <code>value</code> changes, React runs the previous effect's cleanup first, cancelling its timer. Only a timer that survives <code>delay</code> ms without a new change gets to fire.",
    },
  ],
  explain:
    "React's <code>useDeferredValue</code> (World 12) looks similar but is different: it doesn't wait a fixed time; it lets React render the urgent update first and the slow one when it has time. Use debounce to reduce network requests, deferred values to keep typing smooth.",
  traps: [
    {
      files: {
        "hooks.js": `import { useState, useEffect } from "react";

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    setTimeout(() => setDebounced(value), delay); // no cleanup
  }, [value, delay]);
  return debounced;
}
`,
      },
    },
  ],
};
