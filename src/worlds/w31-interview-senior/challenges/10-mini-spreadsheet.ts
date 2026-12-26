import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-10",
  title: "Mini spreadsheet",
  difficulty: 4,
  companies: ["Uber"],
  prompt: `<p>Write <code>evaluate(cells, name)</code> in <code>evaluate.js</code> and a small grid (columns A to D, rows 1 to 5) in <code>App.jsx</code>. <code>cells</code> holds what was typed: <code>{ A1: "4", B1: "=A1*2+1" }</code>.</p>
<ul>
<li>A number text gives a number, other text stays text, a missing or empty cell gives <code>""</code>.</li>
<li>A text starting with <code>=</code> is a formula: numbers, cell names (any case), <code>+ - * /</code>, a leading minus, parentheses and spaces, with the usual order. In a formula an empty cell counts as 0.</li>
<li>Errors are texts: <code>"#CYCLE!"</code> when a cell needs itself, <code>"#DIV/0!"</code>, and <code>"#ERROR!"</code> for everything else that cannot be calculated. A cell that uses a cell with an error shows the same error.</li>
<li>In the grid every cell is a text box named <b>A1</b>, <b>B1</b> … It shows the result, and the typed text while it has the focus.</li>
<li>Do not use <code>eval</code> or <code>new Function</code>.</li>
</ul>`,
  hint: [
    `Split the formula into tokens with a regular expression. Then three small functions: a sum is products joined by + and -, a product is values joined by * and /, a value is a number, a cell, a minus or parentheses.`,
    `Pass the names of the cells that are being calculated along. Meeting one of them again is a cycle. Throw errors inside, and catch them once at the top.`,
  ],
  files: {
    "App.jsx": `import { evaluate } from "./evaluate";

export default function App() {
  // TODO
  return <input aria-label="A1" />;
}
`,
    "evaluate.js": `export function evaluate(cells, name) {
  // TODO
  return "";
}
`,
  },
  tests: `
import { evaluate } from "./evaluate";
const calc = (formula, cells) => evaluate({ ...cells, Z9: formula }, "Z9");
test("plain cells", () => {
  expect(evaluate({ A1: "4.5" }, "A1")).toBe(4.5);
  expect(evaluate({ A1: "Rent" }, "A1")).toBe("Rent");
  expect(evaluate({}, "A1")).toBe("");
});
test("formulas follow the usual order", () => {
  expect(calc("=1+2*3")).toBe(7);
  expect(calc("=(1+2)*3")).toBe(9);
  expect(calc("=10-4-3")).toBe(3);
  expect(calc("=16/4/2")).toBe(2);
  expect(calc("= -2 * (3 - 5) ")).toBe(4);
  expect(calc("=0.5+.5")).toBe(1);
});
test("formulas use other cells, through formulas too", () => {
  const cells = { A1: "4", B1: "=A1*2+1", C1: "=b1+D5" };
  expect(evaluate(cells, "B1")).toBe(9);
  expect(evaluate(cells, "C1")).toBe(9);
});
test("errors", () => {
  expect(calc("=1/0")).toBe("#DIV/0!");
  expect(calc("=A1/A2", { A1: "1" })).toBe("#DIV/0!");
  for (const f of ["=1+", "=(1", "=1 2", "=foo()", "=A1+1", "=", "=1)", "=2$3"]) expect(calc(f, { A1: "text" })).toBe("#ERROR!");
  expect(calc("=A1+1", { A1: "=1/0" })).toBe("#DIV/0!");
});
test("cycles", () => {
  expect(evaluate({ A1: "=A1" }, "A1")).toBe("#CYCLE!");
  expect(evaluate({ A1: "=B1", B1: "=C1+1", C1: "=A1" }, "B1")).toBe("#CYCLE!");
  expect(evaluate({ A1: "=B1+B1", B1: "2" }, "A1")).toBe(4);
});
test("the grid calculates, and shows the formula while editing", async () => {
  render(<App />);
  const cell = (n) => screen.getByLabelText(n);
  expect(screen.getAllByRole("textbox")).toHaveLength(20);
  await user.click(cell("A1"));
  await user.keyboard("5");
  await user.click(cell("B2"));
  await user.keyboard("=A1*3");
  expect(cell("B2")).toHaveValue("=A1*3");
  await user.click(cell("A1"));
  expect(cell("B2")).toHaveValue("15");
  await user.clear(cell("A1"));
  await user.keyboard("7");
  expect(cell("B2")).toHaveValue("21");
  await user.click(cell("B2"));
  expect(cell("B2")).toHaveValue("=A1*3");
});`,
  followUps: [
    {
      title: "SUM of a range",
      prompt: `<p>Support <code>=SUM(A1:B3)</code>, also inside other formulas: <code>=SUM(A1:A3)/2</code>. Empty cells and texts in the range are skipped, errors and cycles are passed on.</p>`,
      tests: `
test("adds up a range", () => {
  const cells = { A1: "1", A2: "2", A3: "x", B1: "10", B3: "=A1+A2" };
  expect(calc("=SUM(A1:A2)", cells)).toBe(3);
  expect(calc("=sum(A1:B3) / 2 + 1", cells)).toBe(9);
  expect(calc("=SUM(A3:A5)", cells)).toBe(0);
});
test("passes errors and cycles on", () => {
  expect(calc("=SUM(A1:A2)", { A1: "1", A2: "=1/0" })).toBe("#DIV/0!");
  expect(evaluate({ A1: "1", A2: "=SUM(A1:A3)" }, "A2")).toBe("#CYCLE!");
  expect(calc("=SUM(A1)", { A1: "1" })).toBe("#ERROR!");
});`,
    },
  ],
  solutions: [
    {
      label: "a small parser that calculates while reading",
      files: {
        "evaluate.js": `const TOKEN = /\\s*(\\d+\\.?\\d*|\\.\\d+|[A-Z]+\\d+|[A-Z]+|[-+*/():])/y;

class CellError extends Error {}

function tokenize(text) {
  const tokens = [];
  const source = text.toUpperCase().trimEnd();
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < source.length) {
    const match = TOKEN.exec(source);
    if (!match) throw new CellError("#ERROR!");
    tokens.push(match[1]);
  }
  return tokens;
}

const isCell = (token) => /^[A-Z]+\\d+$/.test(token ?? "");

function cellsBetween(from, to) {
  const [, c1, r1] = from.match(/^([A-Z])(\\d+)$/) ?? [];
  const [, c2, r2] = to.match(/^([A-Z])(\\d+)$/) ?? [];
  if (!c1 || !c2) throw new CellError("#ERROR!");
  const names = [];
  for (let c = c1.charCodeAt(0); c <= c2.charCodeAt(0); c++) {
    for (let r = Number(r1); r <= Number(r2); r++) names.push(String.fromCharCode(c) + r);
  }
  return names;
}

/** \`path\` holds the cells that are being calculated right now: meeting one again is a cycle. */
function valueOf(cells, name, path) {
  if (path.includes(name)) throw new CellError("#CYCLE!");
  const text = (cells[name] ?? "").trim();
  if (text.startsWith("=")) return calculate(tokenize(text.slice(1)), (other) => valueOf(cells, other, [...path, name]));
  if (text === "" || Number.isNaN(Number(text))) return text;
  return Number(text);
}

function calculate(tokens, lookup) {
  let i = 0;
  function expect(token) {
    if (tokens[i++] !== token) throw new CellError("#ERROR!");
  }

  function sum() {
    let result = product();
    while (tokens[i] === "+" || tokens[i] === "-") result = tokens[i++] === "+" ? result + product() : result - product();
    return result;
  }

  function product() {
    let result = value();
    while (tokens[i] === "*" || tokens[i] === "/") {
      const operator = tokens[i++];
      const right = value();
      if (operator === "/" && right === 0) throw new CellError("#DIV/0!");
      result = operator === "*" ? result * right : result / right;
    }
    return result;
  }

  function value() {
    const token = tokens[i++];
    if (token === "-") return -value();
    if (token === "(") {
      const result = sum();
      expect(")");
      return result;
    }
    if (token === "SUM") return sumOfRange();
    if (isCell(token)) {
      const result = lookup(token);
      if (result === "") return 0;
      if (typeof result === "string") throw new CellError("#ERROR!");
      return result;
    }
    if (token === undefined || Number.isNaN(Number(token))) throw new CellError("#ERROR!");
    return Number(token);
  }

  function sumOfRange() {
    expect("(");
    const from = tokens[i++] ?? "";
    expect(":");
    const to = tokens[i++] ?? "";
    expect(")");
    return cellsBetween(from, to)
      .map(lookup)
      .filter((v) => typeof v === "number")
      .reduce((a, b) => a + b, 0);
  }

  const result = sum();
  if (i < tokens.length) throw new CellError("#ERROR!"); // something is left over
  return result;
}

export function evaluate(cells, name) {
  try {
    return valueOf(cells, name, []);
  } catch (error) {
    if (error instanceof CellError) return error.message;
    throw error;
  }
}
`,
        "App.jsx": `import { useState } from "react";
import { evaluate } from "./evaluate";

const COLUMNS = ["A", "B", "C", "D"];
const ROWS = [1, 2, 3, 4, 5];

export default function App() {
  const [cells, setCells] = useState({}); // only what was typed; results are calculated
  const [editing, setEditing] = useState(null);

  return (
    <table className="m-6 border-collapse">
      <thead>
        <tr>
          <th />
          {COLUMNS.map((column) => (
            <th key={column}>{column}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROWS.map((row) => (
          <tr key={row}>
            <th className="px-2">{row}</th>
            {COLUMNS.map((column) => {
              const name = \`\${column}\${row}\`;
              return (
                <td key={name} className="border">
                  <input
                    aria-label={name}
                    value={editing === name ? (cells[name] ?? "") : evaluate(cells, name)}
                    onFocus={() => setEditing(name)}
                    onBlur={() => setEditing(null)}
                    onChange={(e) => setCells({ ...cells, [name]: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
                    className="w-24 px-2 py-1"
                  />
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
`,
      },
      note: `This calculates every cell on every render, some of them many times. The next step is a cache per render, then a graph of who depends on whom, so that a change only recalculates the cells after it.`,
    },
  ],
  traps: [
    {
      label: "a cycle check that also rejects using a cell twice",
      files: {
        "evaluate.js": `export function evaluate(cells, name, seen = new Set()) {
  const t = (cells[name] ?? "").trim();
  if (!t.startsWith("=")) return t === "" || isNaN(t) ? t : Number(t);
  if (seen.has(name)) return "#CYCLE!";
  seen.add(name);
  let err = null;
  const s = t.slice(1).toUpperCase().replace(/[A-Z]+\\d+/g, (r) => { if (seen.has(r)) { err ??= "#CYCLE!"; return "0"; } const v = evaluate(cells, r, seen); seen.add(r); if (typeof v === "string" && v) err ??= v[0] === "#" ? v : "#ERROR!"; return "(" + (v || 0) + ")"; });
  if (err) return err;
  if (!/^[\\d\\s.+\\-*/()]+$/.test(s)) return "#ERROR!";
  try { const v = Function("return (" + s + ")")(); return Number.isFinite(v) ? v : "#DIV/0!"; } catch { return "#ERROR!"; }
}
`,
        "App.jsx": `import { useState } from "react";
import { evaluate } from "./evaluate";
export default function App() { const [c, setC] = useState({}), [e, setE] = useState(); return [1, 2, 3, 4, 5].flatMap((r) => [..."ABCD"].map((x) => <input key={x + r} aria-label={x + r} value={e === x + r ? c[x + r] || "" : evaluate(c, x + r)} onFocus={() => setE(x + r)} onBlur={() => setE()} onChange={(v) => setC({ ...c, [x + r]: v.target.value })} />)); }
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> that typed text and result are two things, and that cycles are found on the path, not in a list of everything visited: <code>=B1+B1</code> is fine. The reported version asked for <code>setCell</code> and <code>readCell</code> only; the grid is our addition.`,
};
