import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-15",
  title: "Data table: search and sort",
  difficulty: 3,
  companies: ["Amazon"],
  prompt: `<p>Write a reusable <code>DataTable</code> in <code>DataTable.jsx</code>. It takes <code>columns</code> (<code>{ key, label }</code>) and <code>rows</code> (objects with an <code>id</code>).</p>
<ul>
<li>A <code>&lt;table&gt;</code> with one button per column header. The first click sorts ascending, the next descending, then ascending again. Another column starts ascending.</li>
<li>The sorted column's <code>&lt;th&gt;</code> has <code>aria-sort</code> <code>"ascending"</code> or <code>"descending"</code>. Numbers sort as numbers, texts alphabetically in any case.</li>
<li>A search box labelled <b>Search</b> keeps the rows in which any column contains the text (any case). With no match show <b>No matching rows</b>.</li>
<li>The table knows nothing about products. Do not change <code>rows</code>.</li>
</ul>`,
  hint: [`Filter, then sort a copy, both while rendering. State is only the search text and <code>{ key, direction }</code>.`],
  files: {
    "App.jsx": `import DataTable from "./DataTable";

const COLUMNS = [
  { key: "name", label: "Name" },
  { key: "stock", label: "Stock" },
  { key: "city", label: "Warehouse" },
];
const ROWS = [
  { id: 1, name: "Desk lamp", stock: 9, city: "Oslo" },
  { id: 2, name: "armchair", stock: 120, city: "Pune" },
  { id: 3, name: "Bookcase", stock: 25, city: "Lima" },
  { id: 4, name: "Coat rack", stock: 0, city: "Oslo" },
];

export default function App() {
  return (
    <main className="mx-auto max-w-xl p-6">
      <DataTable columns={COLUMNS} rows={ROWS} />
    </main>
  );
}
`,
    "DataTable.jsx": `export default function DataTable({ columns, rows }) {
  // TODO
  return <p>{rows.length} rows, {columns.length} columns</p>;
}
`,
  },
  tests: `
import DataTable from "./DataTable";
const col = (i) => [...screen.getByRole("table").tBodies[0].rows].map((r) => r.cells[i]?.textContent);
const sortBy = (name) => user.click(within(screen.getByRole("table")).getByRole("button", { name: new RegExp("^" + name) }));
const ariaSort = (name) => screen.getByRole("columnheader", { name: new RegExp("^" + name) }).getAttribute("aria-sort");
test("shows the rows as they come", () => {
  render(<App />);
  expect(col(0)).toEqual(["Desk lamp", "armchair", "Bookcase", "Coat rack"]);
});
test("sorts numbers as numbers and flips", async () => {
  render(<App />);
  await sortBy("Stock");
  expect(col(1)).toEqual(["0", "9", "25", "120"]);
  expect(ariaSort("Stock")).toBe("ascending");
  await sortBy("Stock");
  expect(col(1)).toEqual(["120", "25", "9", "0"]);
  expect(ariaSort("Stock")).toBe("descending");
  await sortBy("Name");
  expect(col(0)).toEqual(["armchair", "Bookcase", "Coat rack", "Desk lamp"]);
  expect(ariaSort("Name")).toBe("ascending");
});
test("searches every column and keeps the order", async () => {
  render(<App />);
  await sortBy("Name");
  await user.type(screen.getByLabelText("Search"), "OSLO");
  expect(col(0)).toEqual(["Coat rack", "Desk lamp"]);
  await user.type(screen.getByLabelText("Search"), "zz");
  expect(screen.getByText("No matching rows")).toBeInTheDocument();
});
test("works for any data and leaves it alone", async () => {
  const rows = [{ id: "x", a: 2 }, { id: "y", a: 1 }];
  render(<DataTable columns={[{ key: "a", label: "A" }]} rows={rows} />);
  await sortBy("A");
  expect(col(0)).toEqual(["1", "2"]);
  expect(rows.map((r) => r.a)).toEqual([2, 1]);
});`,
  followUps: [
    {
      title: "Add pages",
      prompt: `<p>Add a prop <code>pageSize</code> (default 10), buttons <b>Previous</b> and <b>Next</b>, and <b>Page 1 of 3</b>. Searching or sorting goes back to page 1.</p>`,
      tests: `
test("pages through the sorted rows, and starts over after a search or sort", async () => {
  const rows = Array.from({ length: 7 }, (_, i) => ({ id: i, n: 7 - i, t: i < 4 ? "even" : "odd" }));
  render(<DataTable pageSize={3} rows={rows} columns={[{ key: "n", label: "N" }, { key: "t", label: "T" }]} />);
  expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(col(0)).toEqual(["1"]);
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  await sortBy("N");
  expect(col(0)).toEqual(["1", "2", "3"]);
  expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.type(screen.getByLabelText("Search"), "even");
  expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  expect(col(0)).toEqual(["4", "5", "6"]);
});`,
    },
  ],
  solutions: [
    {
      label: "filter, sort, slice",
      files: {
        "DataTable.jsx": `import { useMemo, useState } from "react";

const compare = (a, b) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { sensitivity: "base" });

export default function DataTable({ columns, rows, pageSize = 10 }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(null); // { key, direction: 1 | -1 }
  const [page, setPage] = useState(1);

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    const found = rows.filter((row) => columns.some((c) => String(row[c.key]).toLowerCase().includes(text)));
    return sort ? found.toSorted((a, b) => sort.direction * compare(a[sort.key], b[sort.key])) : found;
  }, [rows, columns, search, sort]);

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pageCount);

  function sortBy(key) {
    setSort({ key, direction: sort?.key === key ? -sort.direction : 1 });
    setPage(1);
  }

  return (
    <div className="space-y-3">
      <input
        type="search"
        aria-label="Search"
        placeholder="Search"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="w-full rounded-lg border px-3 py-2"
      />
      <table className="w-full text-left">
        <thead>
          <tr className="border-b">
            {columns.map((c) => {
              const direction = sort?.key === c.key ? sort.direction : 0;
              return (
                <th key={c.key} aria-sort={direction ? (direction > 0 ? "ascending" : "descending") : undefined}>
                  <button onClick={() => sortBy(c.key)} className="py-2 font-semibold">
                    {c.label}
                    <span aria-hidden="true">{direction ? (direction > 0 ? " ▲" : " ▼") : ""}</span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {visible.slice((current - 1) * pageSize, current * pageSize).map((row) => (
            <tr key={row.id} className="border-b">
              {columns.map((c) => (
                <td key={c.key} className="py-2">
                  {row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {visible.length === 0 && <p>No matching rows</p>}
      <div className="flex items-center gap-3">
        <button disabled={current === 1} onClick={() => setPage(current - 1)} className="rounded border px-3 py-1 disabled:opacity-40">
          Previous
        </button>
        <span>
          Page {current} of {pageCount}
        </span>
        <button disabled={current === pageCount} onClick={() => setPage(current + 1)} className="rounded border px-3 py-1 disabled:opacity-40">
          Next
        </button>
      </div>
    </div>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "sorts the prop in place, as text",
      files: {
        "DataTable.jsx": `import { useState } from "react";
export default function DataTable({ columns, rows, pageSize = 10 }) {
  const [q, setQ] = useState(""), [s, setS] = useState(null);
  if (s) rows.sort((a, b) => (String(a[s.k]) > String(b[s.k]) ? s.d : -s.d));
  const v = rows.filter((r) => columns.some((c) => String(r[c.key]).toLowerCase().includes(q.toLowerCase())));
  return (<><input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} /><table><thead><tr>{columns.map((c) => <th key={c.key} aria-sort={s?.k === c.key ? (s.d > 0 ? "ascending" : "descending") : undefined}><button onClick={() => setS({ k: c.key, d: s?.k === c.key ? -s.d : 1 })}>{c.label}</button></th>)}</tr></thead><tbody>{v.map((r) => <tr key={r.id}>{columns.map((c) => <td key={c.key}>{r[c.key]}</td>)}</tr>)}</tbody></table>{!v.length && "No matching rows"}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> a table that takes its columns as data. Asked about re-renders: <code>useMemo</code> keeps paging from sorting again, and the search box could defer its value for long lists.`,
};
