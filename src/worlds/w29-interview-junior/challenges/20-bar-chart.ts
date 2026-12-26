import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-20",
  title: "Bar chart",
  difficulty: 2,
  companies: ["Atlassian"],
  prompt: `<p>Write <code>BarChart</code> in <code>BarChart.jsx</code> without a library. It takes <code>title</code> and <code>data</code>: <code>{ label, value }</code>.</p>
<ul>
<li>The chart is a <code>&lt;figure&gt;</code> named by <code>title</code> (its <code>&lt;figcaption&gt;</code>).</li>
<li>Each bar has <code>role="img"</code>, the name <b>Mon: 12</b>, and a <code>style.height</code> in percent. The largest value is 100%, the others in proportion.</li>
<li>The label is written under each bar.</li>
<li>If every value is 0, every bar is 0%. With no data show <b>No data</b>.</li>
</ul>`,
  hint: [`A percentage height needs a parent with a height of its own.`],
  files: {
    "App.jsx": `import BarChart from "./BarChart";

const ORDERS = [
  { label: "Mon", value: 12 },
  { label: "Tue", value: 30 },
  { label: "Wed", value: 18 },
  { label: "Thu", value: 0 },
  { label: "Fri", value: 24 },
];

export default function App() {
  return (
    <main className="mx-auto max-w-md p-6">
      <BarChart title="Orders this week" data={ORDERS} />
    </main>
  );
}
`,
    "BarChart.jsx": `export default function BarChart({ title, data }) {
  // TODO
  return <p>{title}</p>;
}
`,
  },
  tests: `
import BarChart from "./BarChart";
const heights = () => screen.getAllByRole("img").map((b) => b.style.height);
const names = () => screen.getAllByRole("img").map((b) => b.getAttribute("aria-label"));
test("bars are in proportion to the largest", () => {
  render(<App />);
  expect(screen.getByRole("figure", { name: "Orders this week" })).toBeInTheDocument();
  expect(names()).toEqual(["Mon: 12", "Tue: 30", "Wed: 18", "Thu: 0", "Fri: 24"]);
  expect(heights()).toEqual(["40%", "100%", "60%", "0%", "80%"]);
  expect(screen.getByText("Wed")).toBeInTheDocument();
});
test("all zeros and no data", () => {
  const { rerender } = render(<BarChart title="T" data={[{ label: "A", value: 0 }, { label: "B", value: 0 }]} />);
  expect(heights()).toEqual(["0%", "0%"]);
  rerender(<BarChart title="T" data={[]} />);
  expect(screen.getByText("No data")).toBeInTheDocument();
});`,
  followUps: [
    {
      title: "Sort it",
      prompt: `<p>Add a checkbox <b>Sort by value</b> that puts the largest bar first. Unchecking it brings back the original order, and the <code>data</code> prop is never changed.</p>`,
      tests: `
test("sorts a copy, and can go back", async () => {
  const data = [{ label: "A", value: 1 }, { label: "B", value: 4 }, { label: "C", value: 2 }];
  render(<BarChart title="T" data={data} />);
  await user.click(screen.getByRole("checkbox", { name: "Sort by value" }));
  expect(names()).toEqual(["B: 4", "C: 2", "A: 1"]);
  expect(data.map((d) => d.label)).toEqual(["A", "B", "C"]);
  await user.click(screen.getByRole("checkbox", { name: "Sort by value" }));
  expect(names()).toEqual(["A: 1", "B: 4", "C: 2"]);
});`,
    },
  ],
  solutions: [
    {
      label: "flexbox and percentage heights",
      files: {
        "BarChart.jsx": `import { useId, useState } from "react";

export default function BarChart({ title, data }) {
  const [sorted, setSorted] = useState(false);
  const captionId = useId();
  const max = Math.max(0, ...data.map((d) => d.value));
  const bars = sorted ? data.toSorted((a, b) => b.value - a.value) : data;

  return (
    <figure aria-labelledby={captionId} className="space-y-3">
      <figcaption id={captionId} className="font-bold">
        {title}
      </figcaption>
      {data.length === 0 ? (
        <p>No data</p>
      ) : (
        <>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={sorted} onChange={(e) => setSorted(e.target.checked)} />
            Sort by value
          </label>
          <div className="flex h-48 gap-3 border-b">
            {bars.map((d) => (
              <div key={d.label} className="flex h-full flex-1 items-end">
                <div
                  role="img"
                  aria-label={\`\${d.label}: \${d.value}\`}
                  title={\`\${d.label}: \${d.value}\`}
                  style={{ height: \`\${max ? (d.value / max) * 100 : 0}%\` }}
                  className="w-full rounded-t bg-blue-600"
                />
              </div>
            ))}
          </div>
          <div aria-hidden="true" className="flex gap-3 text-center text-sm text-slate-600">
            {bars.map((d) => (
              <span key={d.label} className="flex-1">
                {d.label}
              </span>
            ))}
          </div>
        </>
      )}
    </figure>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the scale (what is 100%?), the zero cases, and a text alternative. The candidate who reported this one shared only its title, so the details here are ours.`,
};
