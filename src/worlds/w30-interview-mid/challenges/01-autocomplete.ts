import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-01",
  title: "Autocomplete / typeahead",
  difficulty: 3,
  companies: ["Airbnb", "Adobe", "Amazon", "Uber", "Microsoft", "Lyft", "X", "Intuit", "Swiggy", "Zeta", "Mercer Mettl"],
  prompt: `<p>The most reported question of all. Write <code>Autocomplete</code> in <code>Autocomplete.jsx</code>.</p>
<ul>
<li>Props: <code>label</code>, <code>search(query)</code> (returns a promise of an array of texts), <code>onSelect(text)</code> and <code>debounceMs</code> (default 300).</li>
<li>A text box with <code>role="combobox"</code> named by <code>label</code>. Results are <code>role="option"</code> elements in a <code>role="listbox"</code>.</li>
<li>Search only after typing has paused for <code>debounceMs</code>, with the trimmed text. An empty box shows no list and does not search.</li>
<li>Show <b>Searching...</b> while waiting for results and <b>No results</b> when there are none.</li>
<li>A slow answer to an old text must never replace the answer to the current text.</li>
<li>Clicking a result puts it in the box, calls <code>onSelect</code> and closes the list, without searching again.</li>
</ul>`,
  hint: [
    `One effect on the query can do the waiting and the fetching: set a timeout, and in its cleanup clear the timeout and mark the request as outdated.`,
    `Choosing a result changes the text in the box too. Keep "what the user typed" (which triggers a search) apart from "what the box shows".`,
  ],
  files: {
    "App.jsx": `import Autocomplete from "./Autocomplete";
import { searchCities } from "./api";

export default function App() {
  return (
    <main className="mx-auto max-w-sm p-6">
      <Autocomplete label="City" search={searchCities} onSelect={(city) => console.log("chosen:", city)} />
    </main>
  );
}
`,
    "Autocomplete.jsx": `export default function Autocomplete({ label, search, onSelect, debounceMs = 300 }) {
  // TODO
  return <input aria-label={label} />;
}
`,
    "api.js": `const CITIES = ["Barcelona", "Bari", "Berlin", "Bern", "Boston", "Brisbane", "Lima", "Lisbon", "London", "Lyon", "Paris", "Porto", "Prague"];

export async function searchCities(query) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return CITIES.filter((city) => city.toLowerCase().startsWith(query.toLowerCase()));
}
`,
  },
  tests: `
import Autocomplete from "./Autocomplete";
const box = () => screen.getByRole("combobox", { name: "City" });
const type = (value) => fireEvent.change(box(), { target: { value } });
const options = () => screen.queryAllByRole("option").map((o) => o.textContent);
const setup = (search, props) => render(<Autocomplete label="City" search={search} debounceMs={30} {...props} />);
test("shows results as options", async () => {
  setup(async (q) => [q + "a", q + "b"]);
  type("x");
  expect(await screen.findAllByRole("option")).toHaveLength(2);
  expect(screen.getByRole("listbox")).toBeInTheDocument();
  expect(options()).toEqual(["xa", "xb"]);
});
test("waits until typing pauses, and trims", async () => {
  const search = fn(async () => ["Bern"]);
  setup(search, { debounceMs: 80 });
  type("b");
  type("be");
  type(" ber ");
  await screen.findByRole("option");
  expect(search.mock.calls.map((c) => c[0])).toEqual(["ber"]);
});
test("an empty box has no list and does not search", async () => {
  const search = fn(async () => ["Bern"]);
  setup(search);
  type("b");
  await screen.findByRole("option");
  type("   ");
  await waitFor(() => expect(options()).toEqual([]));
  await act(() => sleep(80));
  expect(search).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("No results")).toBeNull();
});
test("says when it is searching and when nothing was found", async () => {
  setup(() => sleep(60).then(() => []));
  type("zzz");
  expect(await screen.findByText("Searching...")).toBeInTheDocument();
  expect(await screen.findByText("No results")).toBeInTheDocument();
  expect(screen.queryByText("Searching...")).toBeNull();
});
test("a slow old answer never replaces a new one", async () => {
  setup((q) => sleep(q === "b" ? 200 : 10).then(() => ["for " + q]));
  type("b");
  await act(() => sleep(60));
  type("be");
  expect(await screen.findByText("for be")).toBeInTheDocument();
  await act(() => sleep(250));
  expect(options()).toEqual(["for be"]);
});
test("choosing fills the box, closes the list and does not search again", async () => {
  const search = fn(async () => ["Berlin", "Bern"]);
  const onSelect = fn();
  setup(search, { onSelect });
  type("ber");
  await user.click(await screen.findByRole("option", { name: "Bern" }));
  expect(box()).toHaveValue("Bern");
  expect(onSelect).toHaveBeenCalledWith("Bern");
  await act(() => sleep(100));
  expect(options()).toEqual([]);
  expect(search).toHaveBeenCalledTimes(1);
});`,
  followUps: [
    {
      title: "Without the mouse",
      prompt: `<ul>
<li><kbd>↓</kbd> and <kbd>↑</kbd> move through the results, wrapping around. The active one has <code>aria-selected="true"</code>, and the box's <code>aria-activedescendant</code> is its <code>id</code>. The focus stays in the box.</li>
<li><kbd>Enter</kbd> chooses the active result; <kbd>Escape</kbd> closes the list.</li>
</ul>`,
      tests: `
const active = () => screen.queryAllByRole("option").filter((o) => o.getAttribute("aria-selected") === "true").map((o) => o.textContent);
test("arrow keys move, Enter chooses", async () => {
  const onSelect = fn();
  setup(async () => ["Bari", "Berlin", "Bern"], { onSelect });
  box().focus();
  type("b");
  await screen.findAllByRole("option");
  expect(active()).toEqual([]);
  await user.keyboard("{ArrowDown}{ArrowDown}");
  expect(active()).toEqual(["Berlin"]);
  expect(box().getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Berlin" }).id);
  expect(box()).toHaveFocus();
  await user.keyboard("{ArrowUp}{ArrowUp}");
  expect(active()).toEqual(["Bern"]);
  await user.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledWith("Bern");
  expect(options()).toEqual([]);
});
test("Escape closes the list and keeps the text", async () => {
  setup(async () => ["Bari"]);
  box().focus();
  type("b");
  await screen.findByRole("option");
  await user.keyboard("{Escape}");
  expect(options()).toEqual([]);
  expect(box()).toHaveValue("b");
});`,
    },
  ],
  solutions: [
    {
      label: "a query that triggers, a text that shows",
      files: {
        "Autocomplete.jsx": `import { useEffect, useId, useState } from "react";

export default function Autocomplete({ label, search, onSelect, debounceMs = 300 }) {
  const id = useId();
  const [text, setText] = useState(""); // what the box shows
  const [query, setQuery] = useState(""); // what to search for; "" means closed
  const [results, setResults] = useState(null); // null: not known yet
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (!query) return;
    let ignore = false;
    const timer = setTimeout(() => {
      search(query).then(
        (found) => !ignore && setResults(found),
        () => !ignore && setResults([]),
      );
    }, debounceMs);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [query, search, debounceMs]);

  function searchFor(next) {
    if (next === query) return;
    setQuery(next);
    setResults(null);
    setActive(-1);
  }

  function choose(result) {
    setText(result);
    searchFor("");
    onSelect?.(result);
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") return searchFor("");
    if (!query || !results?.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); // keep the text cursor where it is
      const last = results.length - 1;
      if (e.key === "ArrowDown") setActive(active === last ? 0 : active + 1);
      else setActive(active <= 0 ? last : active - 1);
    }
    if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(results[active]);
    }
  }

  const open = query !== "" && results !== null && results.length > 0;
  return (
    <div className="relative">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <input
        id={id}
        role="combobox"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={\`\${id}-list\`}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? \`\${id}-\${active}\` : undefined}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          searchFor(e.target.value.trim());
        }}
        onKeyDown={handleKeyDown}
        className="w-full rounded-lg border px-3 py-2"
      />
      {query && !open && <p role="status" className="p-2 text-sm text-slate-500">{results ? "No results" : "Searching..."}</p>}
      {open && (
        <ul role="listbox" id={\`\${id}-list\`} aria-label={label} className="mt-1 rounded-lg border shadow">
          {results.map((result, i) => (
            <li
              key={result}
              id={\`\${id}-\${i}\`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()} // the box keeps the focus
              onClick={() => choose(result)}
              className="cursor-pointer px-3 py-1.5 hover:bg-slate-100 aria-selected:bg-blue-100"
            >
              {result}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
`,
      },
      note: `<code>ignore</code> drops an outdated answer. If <code>search</code> uses <code>fetch</code>, pass it an <code>AbortController</code> signal too, so the request itself stops.`,
    },
  ],
  traps: [
    {
      label: "debounced, but old answers still win",
      files: {
        "Autocomplete.jsx": `import { useEffect, useState } from "react";
export default function Autocomplete({ label, search, onSelect, debounceMs = 300 }) {
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [r, setR] = useState(null);
  const [a, setA] = useState(-1);
  useEffect(() => {
    if (!q) return;
    const t = setTimeout(() => search(q).then(setR), debounceMs);
    return () => clearTimeout(t);
  }, [q]);
  const pick = (x) => { setText(x); setQ(""); setR(null); setA(-1); onSelect?.(x); };
  const key = (e) => {
    if (e.key === "Escape") setQ("");
    if (!r?.length) return;
    if (e.key === "ArrowDown") setA((a + 1) % r.length);
    if (e.key === "ArrowUp") setA((a <= 0 ? r.length : a) - 1);
    if (e.key === "Enter" && a >= 0) pick(r[a]);
  };
  return (
    <>
      <input role="combobox" aria-label={label} aria-activedescendant={a >= 0 ? "o" + a : undefined} value={text} onKeyDown={key} onChange={(e) => { setText(e.target.value); setQ(e.target.value.trim()); setR(null); setA(-1); }} />
      {q && !r && "Searching..."}
      {q && r && !r.length && "No results"}
      {q && r?.length > 0 && <ul role="listbox">{r.map((x, i) => <li key={x} id={"o" + i} role="option" aria-selected={i === a} onClick={() => pick(x)}>{x}</li>)}</ul>}
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> debouncing and stale answers are two different problems. Debouncing sends fewer requests; it does not put the answers in order. Next questions are usually caching and the keyboard.`,
};
