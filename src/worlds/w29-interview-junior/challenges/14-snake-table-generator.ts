import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-14",
  title: "Snake-pattern table generator",
  difficulty: 1,
  companies: ["Google"],
  prompt: `<p>Build a form with number boxes <b>Rows</b> and <b>Columns</b> and a button <b>Generate</b>. It creates a <code>&lt;table&gt;</code> with the numbers 1, 2, 3 … in a snake pattern: <b>down</b> the first column, <b>up</b> the second, down the third.</p>
<pre>1  6  7
2  5  8
3  4  9</pre>
<ul>
<li>There is no table before the first click.</li>
<li>The table changes only when <b>Generate</b> is pressed, not while typing.</li>
<li>Rows or columns below 1 show <b>Enter at least 1 row and 1 column</b> and no table.</li>
</ul>`,
  hint: [
    `Do not build the array first. Work out one cell from its row and column: in an even column (0, 2, …) it is <code>col * rows + row + 1</code>.`,
  ],
  files: {
    "App.jsx": `export default function App() {
  // TODO
  return <button>Generate</button>;
}
`,
  },
  tests: `
const generate = async (rows, cols) => {
  fireEvent.change(screen.getByLabelText("Rows"), { target: { value: String(rows) } });
  fireEvent.change(screen.getByLabelText("Columns"), { target: { value: String(cols) } });
  await user.click(screen.getByRole("button", { name: "Generate" }));
};
const grid = () => [...screen.getByRole("table").rows].map((r) => [...r.cells].map((c) => Number(c.textContent)));
test("no table at first", () => {
  render(<App />);
  expect(screen.queryByRole("table")).toBeNull();
  expect(screen.getByLabelText("Rows")).toBeInTheDocument();
});
test("numbers snake down and up", async () => {
  render(<App />);
  await generate(3, 3);
  expect(grid()).toEqual([[1, 6, 7], [2, 5, 8], [3, 4, 9]]);
  await generate(2, 4);
  expect(grid()).toEqual([[1, 4, 5, 8], [2, 3, 6, 7]]);
});
test("typing alone does not change the table", async () => {
  render(<App />);
  await generate(2, 1);
  fireEvent.change(screen.getByLabelText("Columns"), { target: { value: "9" } });
  expect(grid()).toEqual([[1], [2]]);
});
test("refuses zero", async () => {
  render(<App />);
  await generate(2, 2);
  await generate(0, 2);
  expect(screen.getByText("Enter at least 1 row and 1 column")).toBeInTheDocument();
  expect(screen.queryByRole("table")).toBeNull();
});`,
  solutions: [
    {
      label: "a formula per cell",
      files: {
        "App.jsx": `import { useState } from "react";

function cellNumber(row, col, rows) {
  const before = col * rows; // numbers used by the columns to the left
  return col % 2 === 0 ? before + row + 1 : before + rows - row;
}

export default function App() {
  const [size, setSize] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    setSize({ rows: Number(data.get("rows")), cols: Number(data.get("cols")) });
  }

  const valid = size && size.rows >= 1 && size.cols >= 1;
  return (
    <main className="space-y-4 p-6">
      <form onSubmit={handleSubmit} noValidate className="flex items-end gap-3">
        <label>
          Rows
          <input name="rows" type="number" min="1" defaultValue="3" className="block w-20 rounded border px-2 py-1" />
        </label>
        <label>
          Columns
          <input name="cols" type="number" min="1" defaultValue="3" className="block w-20 rounded border px-2 py-1" />
        </label>
        <button className="rounded-lg bg-blue-600 px-4 py-1.5 text-white">Generate</button>
      </form>
      {size && !valid && <p className="text-red-700">Enter at least 1 row and 1 column</p>}
      {valid && (
        <table>
          <tbody>
            {Array.from({ length: size.rows }, (_, row) => (
              <tr key={row}>
                {Array.from({ length: size.cols }, (_, col) => (
                  <td key={col} className="size-10 border text-center">
                    {cellNumber(row, col, size.rows)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "every column counts down",
      files: {
        "App.jsx": `import { useState } from "react";
export default function App() {
  const [r, setR] = useState(3), [c, setC] = useState(3), [s, setS] = useState(null);
  return (
    <>
      <label>Rows<input type="number" value={r} onChange={(e) => setR(+e.target.value)} /></label>
      <label>Columns<input type="number" value={c} onChange={(e) => setC(+e.target.value)} /></label>
      <button onClick={() => setS([r, c])}>Generate</button>
      {s && (s[0] < 1 || s[1] < 1) && "Enter at least 1 row and 1 column"}
      {s && s[0] > 0 && s[1] > 0 && <table><tbody>{[...Array(s[0])].map((_, i) => <tr key={i}>{[...Array(s[1])].map((_, j) => <td key={j}>{j * s[0] + i + 1}</td>)}</tr>)}</tbody></table>}
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the formula, and the difference between what is typed and what was submitted.`,
};
