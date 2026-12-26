import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-10",
  title: "Paginated address list",
  difficulty: 1,
  companies: ["Amazon"],
  prompt: `<p>Write <code>AddressList</code> in <code>AddressList.jsx</code>. It takes <code>addresses</code> (<code>{ id, name, street, city }</code>) and <code>pageSize</code> (default 5).</p>
<ul>
<li>Show one page of addresses, one <code>&lt;li&gt;</code> each, with the name, street and city.</li>
<li>Buttons <b>Previous</b> and <b>Next</b>, disabled on the first and last page, and the text <b>Page 1 of 3</b>.</li>
<li>With no addresses show <b>No addresses yet</b> and no buttons.</li>
<li>If the list becomes shorter while the last page is open, show the new last page, never an empty one.</li>
</ul>`,
  hint: [
    `The number of pages is <code>Math.ceil(addresses.length / pageSize)</code>. Clamp the page while rendering: <code>Math.min(page, pageCount)</code>.`,
  ],
  files: {
    "App.jsx": `import AddressList from "./AddressList";
import { ADDRESSES } from "./addresses";

export default function App() {
  return (
    <main className="mx-auto max-w-sm p-6">
      <AddressList addresses={ADDRESSES} />
    </main>
  );
}
`,
    "AddressList.jsx": `export default function AddressList({ addresses, pageSize = 5 }) {
  // TODO: one page at a time
  return (
    <ul>
      {addresses.map((a) => (
        <li key={a.id}>{a.name}</li>
      ))}
    </ul>
  );
}
`,
    "addresses.js": `const NAMES = ["Ana", "Ben", "Chloe", "Dev", "Ella", "Femi", "Grace", "Hugo", "Ines", "Jamal", "Kira", "Liam"];

export const ADDRESSES = NAMES.map((name, i) => ({
  id: i + 1,
  name,
  street: \`\${(i + 1) * 11} Market Street\`,
  city: ["Lisbon", "Oslo", "Pune"][i % 3],
}));
`,
  },
  tests: `
import AddressList from "./AddressList";
const make = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: "P" + (i + 1), street: i + 1 + " Road", city: "Rome" }));
const names = () => screen.getAllByRole("listitem").map((li) => li.textContent);
const button = (name) => screen.getByRole("button", { name });
test("shows the first five", () => {
  render(<App />);
  expect(names()).toHaveLength(5);
  expect(names()[0]).toMatch(/Ana.*11 Market Street.*Lisbon/);
  expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
  expect(button("Previous")).toBeDisabled();
});
test("goes to the last page and back", async () => {
  render(<App />);
  await user.click(button("Next"));
  await user.click(button("Next"));
  expect(names()).toHaveLength(2);
  expect(button("Next")).toBeDisabled();
  await user.click(button("Previous"));
  expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
  expect(names()[0]).toMatch(/Femi/);
});
test("an exact number of pages has no empty page at the end", () => {
  render(<AddressList addresses={make(4)} pageSize={4} />);
  expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
  expect(button("Next")).toBeDisabled();
});
test("no addresses", () => {
  render(<AddressList addresses={[]} />);
  expect(screen.getByText("No addresses yet")).toBeInTheDocument();
  expect(screen.queryByRole("button")).toBeNull();
});
test("a shorter list never leaves you on an empty page", async () => {
  const { rerender } = render(<AddressList addresses={make(7)} pageSize={3} />);
  await user.click(button("Next"));
  await user.click(button("Next"));
  rerender(<AddressList addresses={make(5)} pageSize={3} />);
  expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  expect(names()).toHaveLength(2);
  await user.click(button("Previous"));
  expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "page in state, clamped while rendering",
      files: {
        "AddressList.jsx": `import { useState } from "react";

export default function AddressList({ addresses, pageSize = 5 }) {
  const [wantedPage, setPage] = useState(1);
  if (addresses.length === 0) return <p>No addresses yet</p>;

  const pageCount = Math.ceil(addresses.length / pageSize);
  const page = Math.min(wantedPage, pageCount); // the list may have become shorter
  const visible = addresses.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section>
      <ul className="divide-y rounded-xl border">
        {visible.map((a) => (
          <li key={a.id} className="px-4 py-2">
            <b>{a.name}</b>
            <div className="text-sm text-slate-600">
              {a.street}, {a.city}
            </div>
          </li>
        ))}
      </ul>
      <nav aria-label="Pages" className="mt-3 flex items-center justify-between">
        <button disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded border px-3 py-1 disabled:opacity-40">
          Previous
        </button>
        <span>
          Page {page} of {pageCount}
        </span>
        <button disabled={page === pageCount} onClick={() => setPage(page + 1)} className="rounded border px-3 py-1 disabled:opacity-40">
          Next
        </button>
      </nav>
    </section>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "the page is not clamped",
      files: {
        "AddressList.jsx": `import { useState } from "react";
export default function AddressList({ addresses, pageSize = 5 }) {
  const [page, setPage] = useState(1);
  if (!addresses.length) return <p>No addresses yet</p>;
  const pages = Math.ceil(addresses.length / pageSize);
  return (
    <>
      <ul>{addresses.slice((page - 1) * pageSize, page * pageSize).map((a) => <li key={a.id}>{a.name} {a.street} {a.city}</li>)}</ul>
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> exactly when the buttons are disabled. The reported interviewer spent most of the time there.`,
};
