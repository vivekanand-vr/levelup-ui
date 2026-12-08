import type { Challenge } from "../../types";

// ------------------------------------------------------------------ 3
export const challenge: Challenge = {
  id: "w13-03",
  title: "Sortable orders table",
  difficulty: 3,
  prompt: `<p>Finance wants a table of all <code>orders</code> (from <code>shopverse</code>), with the customer's name looked up in <code>customers</code>.</p>
<ul>
<li>Columns, in this order: <b>Order</b> (shown as <b>#1001</b>), <b>Customer</b> (name), <b>Date</b>, <b>Status</b>, <b>Total</b> (with <code>formatPrice</code>).</li>
<li>Each column header (<code>&lt;th&gt;</code>) contains a <code>&lt;button&gt;</code> with the column's name. Clicking it sorts by that column <b>ascending</b>; clicking the same one again sorts <b>descending</b>. Numbers sort as numbers (Total: $89 before $149 before $1,199).</li>
<li>The sorted column's <code>&lt;th&gt;</code> has <code>aria-sort="ascending"</code> or <code>"descending"</code>; the others have <code>aria-sort="none"</code>. By default the table is sorted by Order, ascending.</li>
<li>A <code>&lt;select&gt;</code> labelled <b>Status</b> filters the rows: option value <code>all</code> plus each status (<code>delivered</code>, <code>shipped</code>, <code>processing</code>, <code>cancelled</code>, <code>returned</code>).</li>
<li>Above the table, the text <b>Showing X of 6 orders</b>.</li>
</ul>`,
  hint: [
    'Keep one state object for sorting: <code>{ key: "id", dir: "asc" }</code>, plus the status filter.',
    "Filter first, then sort a <b>copy</b> (<code>[...list].sort(...)</code>). Compare numbers with <code>a - b</code> and text with <code>localeCompare</code>; flip the sign for descending.",
  ],
  files: {
    "App.jsx": `import OrdersTable from "./OrdersTable";

export default function App() {
  return (
    <main className="p-6">
      <h1 className="mb-4 text-2xl font-bold">Orders</h1>
      <OrdersTable />
    </main>
  );
}
`,
    "OrdersTable.jsx": `import { orders, customers, formatPrice } from "shopverse";

export default function OrdersTable() {
  // TODO: status filter, "Showing X of 6 orders", sortable headers with aria-sort
  return (
    <table>
      <thead>
        <tr>
          <th>Order</th>
          <th>Customer</th>
          <th>Date</th>
          <th>Status</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td>#{o.id}</td>
            <td>{o.customerId}</td>
            <td>{o.date}</td>
            <td>{o.status}</td>
            <td>{o.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
`,
  },
  tests: `
const bodyRows = () => screen.getAllByRole("row").slice(1);
const cell = (row, i) => within(row).getAllByRole("cell")[i].textContent;
const ids = () => bodyRows().map((r) => cell(r, 0));
test("lists all 6 orders, sorted by order number", () => {
  render(<App />);
  expect(ids()).toEqual(["#1001", "#1002", "#1003", "#1004", "#1005", "#1006"]);
  expect(screen.getByText("Showing 6 of 6 orders")).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Order" })).toHaveAttribute("aria-sort", "ascending");
});
test("shows customer names and formatted totals", () => {
  render(<App />);
  expect(cell(bodyRows()[0], 1)).toBe("Aarav Sharma");
  expect(cell(bodyRows()[0], 4)).toBe("$798.00");
  expect(cell(bodyRows()[2], 4)).toBe("$1,199.00");
});
test("clicking Total sorts ascending, then descending, numerically", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Total" }));
  expect(ids()).toEqual(["#1004", "#1002", "#1006", "#1005", "#1001", "#1003"]);
  expect(screen.getByRole("columnheader", { name: "Total" })).toHaveAttribute("aria-sort", "ascending");
  expect(screen.getByRole("columnheader", { name: "Order" })).toHaveAttribute("aria-sort", "none");
  await user.click(screen.getByRole("button", { name: "Total" }));
  expect(ids()[0]).toBe("#1003");
  expect(screen.getByRole("columnheader", { name: "Total" })).toHaveAttribute("aria-sort", "descending");
});
test("sorting by customer name", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Customer" }));
  expect(cell(bodyRows()[0], 1)).toBe("Aarav Sharma");
  await user.click(screen.getByRole("button", { name: "Customer" }));
  expect(cell(bodyRows()[0], 1)).toBe("Priya Reddy");
});
test("the status filter works together with sorting", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Status"), "delivered");
  expect(ids()).toEqual(["#1001", "#1005"]);
  expect(screen.getByText("Showing 2 of 6 orders")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Total" }));
  expect(ids()).toEqual(["#1005", "#1001"]);
  await user.selectOptions(screen.getByLabelText("Status"), "all");
  expect(bodyRows()).toHaveLength(6);
});`,
  solutions: [
    {
      label: "sort state object + useMemo",
      files: {
        "OrdersTable.jsx": `import { useMemo, useState } from "react";
import { orders, customers, formatPrice } from "shopverse";

const STATUSES = ["delivered", "shipped", "processing", "cancelled", "returned"];
const COLUMNS = [
  { key: "id", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "total", label: "Total" },
];
// Join each order with its customer's name once, outside the component.
const rows = orders.map((o) => ({
  ...o,
  customer: customers.find((c) => c.id === o.customerId)?.name ?? "Unknown",
}));

export default function OrdersTable() {
  const [sort, setSort] = useState({ key: "id", dir: "asc" });
  const [status, setStatus] = useState("all");

  const visible = useMemo(() => {
    const list = status === "all" ? rows : rows.filter((r) => r.status === status);
    return [...list].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      const diff = typeof x === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.dir === "asc" ? diff : -diff;
    });
  }, [sort, status]);

  function toggleSort(key) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label htmlFor="status" className="text-sm font-medium">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border px-2 py-1 text-sm">
            <option value="all">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <p className="text-sm text-slate-500">
          Showing {visible.length} of {rows.length} orders
        </p>
      </div>
      <table className="w-full overflow-hidden rounded-xl border text-left text-sm">
        <thead className="bg-slate-50">
          <tr>
            {COLUMNS.map((c) => (
              <th
                key={c.key}
                aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                className="px-3 py-2"
              >
                <button onClick={() => toggleSort(c.key)} className="font-semibold hover:text-blue-600">
                  {c.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {visible.map((o) => (
            <tr key={o.id}>
              <td className="px-3 py-2">#{o.id}</td>
              <td className="px-3 py-2">{o.customer}</td>
              <td className="px-3 py-2">{o.date}</td>
              <td className="px-3 py-2 capitalize">{o.status}</td>
              <td className="px-3 py-2 font-medium">{formatPrice(o.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
`,
      },
      ts: {
        "OrdersTable.tsx": `import { useMemo, useState } from "react";
import { orders, customers, formatPrice } from "shopverse";

type Row = { id: number; customerId: number; customer: string; date: string; status: string; total: number };
type SortKey = "id" | "customer" | "date" | "status" | "total";
type Sort = { key: SortKey; dir: "asc" | "desc" };

const STATUSES = ["delivered", "shipped", "processing", "cancelled", "returned"];
const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "id", label: "Order" },
  { key: "customer", label: "Customer" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "total", label: "Total" },
];
const rows: Row[] = orders.map((o: Omit<Row, "customer">) => ({
  ...o,
  customer: customers.find((c: { id: number; name: string }) => c.id === o.customerId)?.name ?? "Unknown",
}));

export default function OrdersTable() {
  const [sort, setSort] = useState<Sort>({ key: "id", dir: "asc" });
  const [status, setStatus] = useState<string>("all");

  const visible = useMemo(() => {
    const list = status === "all" ? rows : rows.filter((r) => r.status === status);
    return [...list].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      const diff = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.dir === "asc" ? diff : -diff;
    });
  }, [sort, status]);

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  }

  return (
    <div className="space-y-3">
      <label htmlFor="status" className="text-sm font-medium">Status</label>{" "}
      <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border px-2 py-1 text-sm">
        <option value="all">All</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <p className="text-sm text-slate-500">
        Showing {visible.length} of {rows.length} orders
      </p>
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.key} aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
                <button onClick={() => toggleSort(c.key)}>{c.label}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td>
              <td>{o.customer}</td>
              <td>{o.date}</td>
              <td>{o.status}</td>
              <td>{formatPrice(o.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
`,
      },
      note: "The join with <code>customers</code> happens once at module level, because the data never changes. Sorting a copy matters: <code>rows.sort()</code> would reorder the shared array itself. <code>useMemo</code> keeps the sort from running on unrelated re-renders.",
    },
    {
      label: "column config with compare functions",
      files: {
        "OrdersTable.jsx": `import { useState } from "react";
import { orders, customers, formatPrice } from "shopverse";

const nameOf = (id) => customers.find((c) => c.id === id)?.name ?? "Unknown";
const byNumber = (get) => (a, b) => get(a) - get(b);
const byText = (get) => (a, b) => get(a).localeCompare(get(b));

// Each column knows how to display and how to compare itself.
const COLUMNS = [
  { label: "Order", render: (o) => "#" + o.id, compare: byNumber((o) => o.id) },
  { label: "Customer", render: (o) => nameOf(o.customerId), compare: byText((o) => nameOf(o.customerId)) },
  { label: "Date", render: (o) => o.date, compare: byText((o) => o.date) },
  { label: "Status", render: (o) => o.status, compare: byText((o) => o.status) },
  { label: "Total", render: (o) => formatPrice(o.total), compare: byNumber((o) => o.total) },
];

export default function OrdersTable() {
  const [sortBy, setSortBy] = useState("Order");
  const [descending, setDescending] = useState(false);
  const [status, setStatus] = useState("all");

  const column = COLUMNS.find((c) => c.label === sortBy);
  const visible = orders
    .filter((o) => status === "all" || o.status === status)
    .sort((a, b) => (descending ? -1 : 1) * column.compare(a, b));

  function onHeader(label) {
    if (label === sortBy) setDescending((d) => !d);
    else {
      setSortBy(label);
      setDescending(false);
    }
  }

  return (
    <div>
      <label>
        Status{" "}
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {["all", "delivered", "shipped", "processing", "cancelled", "returned"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
      <p>
        Showing {visible.length} of {orders.length} orders
      </p>
      <table>
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.label} aria-sort={c.label === sortBy ? (descending ? "descending" : "ascending") : "none"}>
                <button onClick={() => onHeader(c.label)}>{c.label}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((o) => (
            <tr key={o.id}>
              {COLUMNS.map((c) => (
                <td key={c.label}>{c.render(o)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
`,
      },
      note: "Putting <code>render</code> and <code>compare</code> in the column config means adding a column is one line. <code>filter</code> already returns a new array, so sorting its result doesn't touch the original <code>orders</code>.",
    },
  ],
  traps: [
    {
      files: {
        "OrdersTable.jsx": `import { useState } from "react";
import { orders, customers, formatPrice } from "shopverse";
const COLS = ["Order", "Customer", "Date", "Status", "Total"];
const rows = orders.map((o) => ({ Order: "#" + o.id, Customer: customers.find((c) => c.id === o.customerId).name, Date: o.date, Status: o.status, Total: formatPrice(o.total) }));
export default function OrdersTable() {
  const [sort, setSort] = useState({ key: "Order", dir: "asc" });
  const [status, setStatus] = useState("all");
  const list = rows.filter((r) => status === "all" || r.Status === status).sort((a, b) => (sort.dir === "asc" ? 1 : -1) * a[sort.key].localeCompare(b[sort.key]));
  return (
    <div>
      <label>Status<select value={status} onChange={(e) => setStatus(e.target.value)}>{["all", "delivered", "shipped", "processing", "cancelled", "returned"].map((s) => <option key={s}>{s}</option>)}</select></label>
      <p>Showing {list.length} of 6 orders</p>
      <table><thead><tr>{COLS.map((c) => <th key={c} aria-sort={sort.key === c ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}><button onClick={() => setSort((s) => ({ key: c, dir: s.key === c && s.dir === "asc" ? "desc" : "asc" }))}>{c}</button></th>)}</tr></thead>
      <tbody>{list.map((r) => <tr key={r.Order}>{COLS.map((c) => <td key={c}>{r[c]}</td>)}</tr>)}</tbody></table>
    </div>
  );
}
`,
      },
    },
  ],
  explain:
    'The trap sorts the <i>formatted</i> totals as text, so "$1,199.00" comes before "$149.00" (because "1" &lt; "8"). Always sort on the raw value and format only for display.',
};
