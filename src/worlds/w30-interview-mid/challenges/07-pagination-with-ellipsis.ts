import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-07",
  title: "Pagination with ellipsis",
  difficulty: 2,
  companies: ["Razorpay", "Microsoft", "Adobe", "Atlassian"],
  prompt: `<p>Write a <code>Pagination</code> like Material UI's, in <code>Pagination.jsx</code>. Props: <code>count</code> (number of pages), <code>page</code> and <code>onChange(page)</code>. The parent owns the page.</p>
<ul>
<li>A <code>&lt;nav aria-label="Pagination"&gt;</code> with buttons <b>Previous</b>, one per page number, and <b>Next</b>. The current page has <code>aria-current="page"</code>.</li>
<li>Previous and Next are disabled at the ends. Clicking the current page does not call <code>onChange</code>.</li>
<li>With up to 7 pages show them all. With more, always show the first, the last, the current page and one on each side of it, and <b>…</b> for each gap.</li>
<li>Always show 7 items (numbers and …), so the buttons do not jump: near an end, show the first or last five pages. <code>1 2 3 4 5 … 20</code>, <code>1 … 9 10 11 … 20</code>, <code>1 … 16 17 18 19 20</code>.</li>
</ul>`,
  hint: [
    `Write a pure function <code>pageItems(count, page)</code> that returns an array such as <code>[1, "…", 9, 10, 11, "…", 20]</code>. There are only four cases.`,
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import Pagination from "./Pagination";

export default function App() {
  const [page, setPage] = useState(1);
  return (
    <main className="space-y-4 p-6">
      <p>Results of page {page}</p>
      <Pagination count={20} page={page} onChange={setPage} />
    </main>
  );
}
`,
    "Pagination.jsx": `export default function Pagination({ count, page, onChange }) {
  // TODO
  return <nav aria-label="Pagination" />;
}
`,
  },
  tests: `
import Pagination from "./Pagination";
const items = () => { const nav = screen.getByRole("navigation", { name: "Pagination" }); return nav.textContent.replace(/Previous|Next/g, " ").trim(); };
const show = (count, page) => { const { unmount } = render(<Pagination count={count} page={page} onChange={() => {}} />); const t = items(); unmount(); return t; };
test("few pages: all of them", () => {
  expect(show(5, 2)).toBe("12345");
  expect(show(7, 7)).toBe("1234567");
});
test("many pages: always seven items", () => {
  expect(show(20, 1)).toBe("12345…20");
  expect(show(20, 4)).toBe("12345…20");
  expect(show(20, 5)).toBe("1…456…20");
  expect(show(20, 10)).toBe("1…91011…20");
  expect(show(20, 16)).toBe("1…151617…20");
  expect(show(20, 17)).toBe("1…1617181920");
  expect(show(20, 20)).toBe("1…1617181920");
  expect(show(8, 4)).toBe("12345…8");
});
test("numbers, Previous and Next change the page", async () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");
  await user.click(screen.getByRole("button", { name: "20" }));
  expect(screen.getByText("Results of page 20")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
});
test("clicking the current page changes nothing", async () => {
  const onChange = fn();
  render(<Pagination count={5} page={3} onChange={onChange} />);
  await user.click(screen.getByRole("button", { name: "3" }));
  expect(onChange).toHaveBeenCalledTimes(0);
});`,
  solutions: [
    {
      label: "a pure function for the items",
      files: {
        "Pagination.jsx": `const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export function pageItems(count, page) {
  if (count <= 7) return range(1, count);
  if (page <= 4) return [...range(1, 5), "…", count];
  if (page >= count - 3) return [1, "…", ...range(count - 4, count)];
  return [1, "…", page - 1, page, page + 1, "…", count];
}

export default function Pagination({ count, page, onChange }) {
  const button = "min-w-9 rounded-lg px-2 py-1 hover:bg-slate-100 disabled:opacity-40";
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} className={button}>
        Previous
      </button>
      {pageItems(count, page).map((item, i) =>
        item === "…" ? (
          <span key={\`gap-\${i}\`} className="min-w-9 text-center">
            …
          </span>
        ) : (
          <button
            key={item}
            aria-current={item === page ? "page" : undefined}
            onClick={() => item !== page && onChange(item)}
            className={\`\${button} aria-[current=page]:bg-blue-600 aria-[current=page]:text-white\`}
          >
            {item}
          </button>
        ),
      )}
      <button disabled={page >= count} onClick={() => onChange(page + 1)} className={button}>
        Next
      </button>
    </nav>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the page rule outside the component, where you can check it without rendering. One candidate reported getting the logic mostly right and not finishing the styling.`,
};
