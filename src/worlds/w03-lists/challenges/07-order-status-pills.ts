import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w3-07",
  title: "Order status pills",
  difficulty: 2,
  prompt: `<p><code>StatusPill</code> takes an order <code>status</code> and renders a <code>&lt;span&gt;</code> with a label and colour classes:</p>
<table>
<tr><th>status</th><th>text</th><th>classes</th></tr>
<tr><td>delivered</td><td>Delivered</td><td><code>bg-green-100 text-green-700</code></td></tr>
<tr><td>shipped</td><td>Shipped</td><td><code>bg-blue-100 text-blue-700</code></td></tr>
<tr><td>processing</td><td>Processing</td><td><code>bg-amber-100 text-amber-700</code></td></tr>
<tr><td>cancelled</td><td>Cancelled</td><td><code>bg-red-100 text-red-700</code></td></tr>
<tr><td>anything else</td><td>Unknown</td><td><code>bg-slate-100 text-slate-700</code></td></tr>
</table>
<p>Other classes (padding, rounding) are up to you.</p>`,
  hint: 'A lookup object such as <code>{ delivered: { label: "Delivered", cls: "…" }, … }</code>, with a fallback when the status isn\'t in it.',
  files: {
    "App.jsx": `export function StatusPill({ status }) {
  return <span>{status}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      {["delivered", "shipped", "processing", "cancelled", "lost"].map((s) => (
        <StatusPill key={s} status={s} />
      ))}
    </div>
  );
}
`,
  },
  tests: `
const { StatusPill } = mod;
const cases = [
  ["delivered", "Delivered", "bg-green-100 text-green-700"],
  ["shipped", "Shipped", "bg-blue-100 text-blue-700"],
  ["processing", "Processing", "bg-amber-100 text-amber-700"],
  ["cancelled", "Cancelled", "bg-red-100 text-red-700"],
];
test("known statuses get their label and colours", () => {
  for (const [status, label, cls] of cases) {
    render(<StatusPill status={status} />);
    expect(screen.getByText(label)).toHaveClass(cls);
  }
});
test("anything else is Unknown in slate", () => {
  render(<StatusPill status="lost-in-space" />);
  expect(screen.getByText("Unknown")).toHaveClass("bg-slate-100 text-slate-700");
});`,
  solutions: [
    {
      label: "lookup object",
      files: {
        "App.jsx": `const VARIANTS = {
  delivered: { label: "Delivered", cls: "bg-green-100 text-green-700" },
  shipped: { label: "Shipped", cls: "bg-blue-100 text-blue-700" },
  processing: { label: "Processing", cls: "bg-amber-100 text-amber-700" },
  cancelled: { label: "Cancelled", cls: "bg-red-100 text-red-700" },
};
const UNKNOWN = { label: "Unknown", cls: "bg-slate-100 text-slate-700" };

export function StatusPill({ status }) {
  const v = VARIANTS[status] || UNKNOWN;
  return <span className={"rounded-full px-3 py-1 text-sm font-medium " + v.cls}>{v.label}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      {["delivered", "shipped", "processing", "cancelled", "lost"].map((s) => (
        <StatusPill key={s} status={s} />
      ))}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `type Status = "delivered" | "shipped" | "processing" | "cancelled";
type Variant = { label: string; cls: string };

const VARIANTS: Record<Status, Variant> = {
  delivered: { label: "Delivered", cls: "bg-green-100 text-green-700" },
  shipped: { label: "Shipped", cls: "bg-blue-100 text-blue-700" },
  processing: { label: "Processing", cls: "bg-amber-100 text-amber-700" },
  cancelled: { label: "Cancelled", cls: "bg-red-100 text-red-700" },
};
const UNKNOWN: Variant = { label: "Unknown", cls: "bg-slate-100 text-slate-700" };

export function StatusPill({ status }: { status: string }) {
  const v = VARIANTS[status as Status] ?? UNKNOWN;
  return <span className={"rounded-full px-3 py-1 text-sm font-medium " + v.cls}>{v.label}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      {["delivered", "shipped", "processing", "cancelled", "lost"].map((s) => (
        <StatusPill key={s} status={s} />
      ))}
    </div>
  );
}
`,
      },
      note: "Adding a status means adding one line of data, not another branch. With <code>Record&lt;Status, Variant&gt;</code>, TypeScript complains if a status is missing.",
    },
    {
      label: "switch",
      files: {
        "App.jsx": `function variant(status) {
  switch (status) {
    case "delivered":
      return ["Delivered", "bg-green-100 text-green-700"];
    case "shipped":
      return ["Shipped", "bg-blue-100 text-blue-700"];
    case "processing":
      return ["Processing", "bg-amber-100 text-amber-700"];
    case "cancelled":
      return ["Cancelled", "bg-red-100 text-red-700"];
    default:
      return ["Unknown", "bg-slate-100 text-slate-700"];
  }
}

export function StatusPill({ status }) {
  const [label, cls] = variant(status);
  return <span className={"rounded-full px-3 py-1 text-sm " + cls}>{label}</span>;
}

export default function App() {
  return <StatusPill status="shipped" />;
}
`,
      },
      note: "A <code>switch</code> in a helper function works too, and is handy when cases need different logic, not just different data.",
    },
  ],
};
