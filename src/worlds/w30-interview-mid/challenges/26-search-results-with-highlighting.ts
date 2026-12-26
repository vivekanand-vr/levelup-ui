import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-26",
  title: "Search results with highlighting",
  difficulty: 2,
  companies: ["Microsoft"],
  prompt: `<p>Write <code>SearchResults</code> in <code>SearchResults.jsx</code>. Props: <code>results</code> (<code>{ id, title, body }</code>), <code>query</code>, <code>pageSize</code> (default 3) and <code>previewLength</code> (default 500).</p>
<ul>
<li>Each result is an <code>&lt;article&gt;</code> with the title as a heading and a preview of <code>body</code>: at most <code>previewLength</code> characters, followed by <b>…</b> if something was cut off.</li>
<li>Every place where the query appears in the title or the preview is wrapped in <code>&lt;mark&gt;</code>, in any case, keeping the original letters. The query is plain text: <code>c++</code> and <code>(</code> must work.</li>
<li>Show <b>Previous</b>, <b>Next</b> and <b>Page 1 of 3</b>. A new query starts on page 1.</li>
</ul>`,
  hint: [
    `Never build HTML strings: the body could contain <code>&lt;script&gt;</code>. Split the text and return an array of strings and <code>&lt;mark&gt;</code> elements.`,
    `<code>text.split(/(react)/gi)</code> with a group keeps the matches: every second piece is one. Escape the special characters of the query first.`,
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import SearchResults from "./SearchResults";
import { DOCUMENTS } from "./documents";

export default function App() {
  const [query, setQuery] = useState("react");
  const results = DOCUMENTS.filter((d) => (d.title + " " + d.body).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <input aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full rounded border px-3 py-2" />
      <SearchResults results={results} query={query} />
    </main>
  );
}
`,
    "SearchResults.jsx": `export default function SearchResults({ results, query, pageSize = 3, previewLength = 500 }) {
  // TODO
  return results.map((r) => <article key={r.id}>{r.title}</article>);
}
`,
    "documents.js": `const text = (topic) => \`\${topic} is easier to learn by building. \`.repeat(20);

export const DOCUMENTS = ["React basics", "Routing in React", "Forms", "React and C++", "Testing (React)", "CSS grid", "Why React?", "React <b>Server</b> Components"].map(
  (title, i) => ({ id: i + 1, title, body: text(title) }),
);
`,
  },
  tests: `
import SearchResults from "./SearchResults";
const marks = (el) => [...el.querySelectorAll("mark")].map((m) => m.textContent);
const docs = (...bodies) => bodies.map((body, i) => ({ id: i, title: "Doc " + (i + 1), body }));
const titles = () => screen.queryAllByRole("heading").map((h) => h.textContent);
test("marks every match, keeping the letters", () => {
  const { container } = render(<SearchResults query="react" results={[{ id: 1, title: "React now", body: "Why REACT? Because react." }]} />);
  expect(marks(container)).toEqual(["React", "REACT", "react"]);
  expect(screen.getByRole("article")).toHaveTextContent("Why REACT? Because react.");
});
test("the query is plain text", () => {
  const { container, rerender } = render(<SearchResults query="c++" results={docs("I like C++ (a lot)")} />);
  expect(marks(container)).toEqual(["C++"]);
  rerender(<SearchResults query="(" results={docs("I like C++ (a lot)")} />);
  expect(marks(container)).toEqual(["("]);
  rerender(<SearchResults query="  " results={docs("I like C++ (a lot)")} />);
  expect(marks(container)).toEqual([]);
});
test("shows markup as text", () => {
  const { container } = render(<SearchResults query="b" results={docs("<b>bold</b><img src=x>")} />);
  expect(container.querySelector("article b, article img")).toBeNull();
  expect(screen.getByRole("article")).toHaveTextContent("<b>bold</b><img src=x>");
});
test("cuts long texts", () => {
  render(<SearchResults query="zz" previewLength={10} results={docs("0123456789abc", "0123456789")} />);
  expect(screen.getAllByRole("article")[0].textContent).toMatch(/0123456789…$/);
  expect(screen.getAllByRole("article")[1].textContent).toMatch(/0123456789$/);
});
test("pages, and starts over for a new query", async () => {
  const results = docs(..."abcdefg");
  const { rerender } = render(<SearchResults query="x" results={results} />);
  expect(titles()).toEqual(["Doc 1", "Doc 2", "Doc 3"]);
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(titles()).toEqual(["Doc 7"]);
  expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  rerender(<SearchResults query="y" results={results} />);
  expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "split with a group",
      files: {
        "SearchResults.jsx": `import { useState } from "react";

const escapeRegExp = (text) => text.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");

function Highlight({ text, query }) {
  const term = query.trim();
  if (!term) return text;
  // The group keeps the matches in the result: they are at the odd positions
  return text
    .split(new RegExp(\`(\${escapeRegExp(term)})\`, "gi"))
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

// The key makes a new query start with fresh state: page 1
export default function SearchResults(props) {
  return <Pages key={props.query} {...props} />;
}

function Pages({ results, query, pageSize = 3, previewLength = 500 }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));

  return (
    <section className="space-y-4">
      {results.slice((page - 1) * pageSize, page * pageSize).map((result) => (
        <article key={result.id} className="rounded-xl border p-4">
          <h2 className="font-bold">
            <Highlight text={result.title} query={query} />
          </h2>
          <p className="text-slate-600">
            <Highlight text={result.body.slice(0, previewLength)} query={query} />
            {result.body.length > previewLength && "…"}
          </p>
        </article>
      ))}
      <div className="flex gap-3">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {pageCount}
        </span>
        <button disabled={page === pageCount} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>
    </section>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "dangerouslySetInnerHTML",
      files: {
        "SearchResults.jsx": `import { useEffect, useState } from "react";
export default function SearchResults({ results, query, pageSize = 3, previewLength = 500 }) {
  const [p, setP] = useState(1);
  useEffect(() => setP(1), [query]);
  const n = Math.ceil(results.length / pageSize) || 1;
  const q = query.trim().replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");
  const h = (t) => ({ __html: q ? t.replace(new RegExp(q, "gi"), "<mark>$&</mark>") : t });
  return (<>{results.slice((p - 1) * pageSize, p * pageSize).map((r) => <article key={r.id}><h2 dangerouslySetInnerHTML={h(r.title)} /><p dangerouslySetInnerHTML={h(r.body.slice(0, previewLength) + (r.body.length > previewLength ? "…" : ""))} /></article>)}<button disabled={p === 1} onClick={() => setP(p - 1)}>Previous</button><span>Page {p} of {n}</span><button disabled={p === n} onClick={() => setP(p + 1)}>Next</button></>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> security. Highlighting with <code>dangerouslySetInnerHTML</code> turns every document into a possible attack, and it is the first idea many people have.`,
};
