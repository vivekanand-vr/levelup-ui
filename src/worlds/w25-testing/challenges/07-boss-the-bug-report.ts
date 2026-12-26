import type { Challenge } from "../../types";
import { grader } from "../shared";

const coupon = (check: string, submit: string) => `import { useState } from "react";
import { formatPrice } from "shopverse";

const CODES = { SAVE10: 0.1, SUMMER25: 0.25 };

export default function Coupon({ total, onApply }) {
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState(null);
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
${submit}
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xs space-y-2">
      <label className="block">
        Coupon code
        <input value={code} onChange={(e) => setCode(e.target.value)} className="block w-full rounded border border-slate-300 px-2 py-1" />
      </label>
      <button className="rounded bg-blue-600 px-3 py-1 text-white">Apply</button>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <p>Total: <b>{formatPrice(${check})}</b></p>
    </form>
  );
}
`;
const buggy = coupon(
  "total * (1 - (CODES[applied] ?? 0))",
  `    if (!CODES[code]) {
      setError("This code is not valid");
      return;
    }
    setApplied(code);
    onApply(code);`,
);
const fixed = coupon(
  "total * (1 - (CODES[applied] ?? 0))",
  `    const clean = code.trim().toUpperCase();
    if (!CODES[clean]) {
      setError("This code is not valid");
      return;
    }
    setError("");
    setApplied(clean);
    onApply(clean);`,
);
const regression = `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import Coupon from "./Coupon";

function setup() {
  const user = userEvent.setup();
  const onApply = vi.fn();
  render(<Coupon total={200} onApply={onApply} />);
  async function apply(code) {
    const input = screen.getByLabelText("Coupon code");
    await user.clear(input);
    await user.type(input, code);
    await user.click(screen.getByRole("button", { name: "Apply" }));
  }
  return { apply, onApply };
}

test("a valid code lowers the total", async () => {
  const { apply, onApply } = setup();
  await apply("SAVE10");
  expect(screen.getByText("$180.00")).toBeInTheDocument();
  expect(onApply).toHaveBeenCalledWith("SAVE10");
});

test("accepts lower case and spaces around the code", async () => {
  const { apply, onApply } = setup();
  await apply(" save10 ");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByText("$180.00")).toBeInTheDocument();
  expect(onApply).toHaveBeenCalledWith("SAVE10");
});

test("the error goes away after a valid code", async () => {
  const { apply } = setup();
  await apply("NOPE");
  expect(screen.getByRole("alert")).toHaveTextContent("This code is not valid");
  expect(screen.getByText("$200.00")).toBeInTheDocument();
  await apply("SAVE10");
  expect(screen.queryByRole("alert")).toBeNull();
});
`;

export const challenge: Challenge = {
  id: "w25-07",
  title: "Boss: the bug report",
  difficulty: 4,
  prompt: `<p>Two reports from customers about the coupon box:</p>
<ol>
<li>"I typed <code> save10 </code> as in the e-mail and it said the code is not valid." Codes must work in <b>any case</b> and with <b>spaces around them</b>. <code>onApply</code> gets the clean code, such as <code>SAVE10</code>.</li>
<li>"I made a typo, then entered the right code. I got the discount, but the red error stayed." The error must <b>disappear</b> after a valid code.</li>
</ol>
<p>Work like a professional: <b>first</b> write a test for each bug in <code>Coupon.test.jsx</code> and see it fail, <b>then</b> fix <code>Coupon.jsx</code>. Keep a test for the normal case too. Your tests must pass with your fix, and fail when either bug comes back.</p>`,
  hint: [
    "A helper that types a code and presses Apply keeps the tests short. Clear the input first: <code>await user.clear(input)</code>.",
    "Bug 1: clean the code once, at the start of <code>handleSubmit</code>: <code>const clean = code.trim().toUpperCase();</code>, and use <code>clean</code> everywhere after that.",
    "Bug 2: call <code>setError(\"\")</code> when the code is valid. Its test needs two steps: a wrong code, then a right one.",
  ],
  files: {
    "Coupon.test.jsx": `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import Coupon from "./Coupon";

test("a valid code lowers the total", async () => {
  const onApply = vi.fn();
  render(<Coupon total={200} onApply={onApply} />);
  await userEvent.type(screen.getByLabelText("Coupon code"), "SAVE10");
  await userEvent.click(screen.getByRole("button", { name: "Apply" }));
  expect(screen.getByText("$180.00")).toBeInTheDocument();
  expect(onApply).toHaveBeenCalledWith("SAVE10");
});

// TODO: bug 1, a code in lower case with spaces
// TODO: bug 2, the error that stays
`,
    "Coupon.jsx": buggy,
    "App.jsx": `import Coupon from "./Coupon";

export default function App() {
  return <div className="p-4"><Coupon total={200} onApply={(code) => console.log("applied", code)} /></div>;
}
`,
  },
  entry: "App.jsx",
  tests: `${grader("Coupon.test.jsx")}
import Coupon from "./Coupon";
const good = ${JSON.stringify(fixed)};
async function apply(code) {
  await user.clear(screen.getByLabelText("Coupon code"));
  await user.type(screen.getByLabelText("Coupon code"), code);
  await user.click(screen.getByRole("button", { name: "Apply" }));
}
test("fixed: any case, spaces around the code", async () => {
  const onApply = fn();
  render(<Coupon total={200} onApply={onApply} />);
  await apply(" summer25 ");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByText("$150.00")).toBeInTheDocument();
  expect(onApply).toHaveBeenCalledWith("SUMMER25");
});
test("fixed: the error disappears after a valid code, and wrong codes still fail", async () => {
  render(<Coupon total={200} onApply={() => {}} />);
  await apply("save11");
  expect(screen.getByRole("alert")).toHaveTextContent("This code is not valid");
  await apply("SAVE10");
  expect(screen.queryByRole("alert")).toBeNull();
});
test("your tests pass with your component, and with ours", async () => {
  passes(await suite());
  passes(await suite({ "Coupon.jsx": good }));
});
test("they notice when bug 1 comes back", () => catches({ "Coupon.jsx": good.replace("code.trim().toUpperCase()", "code") }, "codes must be typed exactly"));
test("they notice when only the case is handled", () => catches({ "Coupon.jsx": good.replace("code.trim().toUpperCase()", "code.toUpperCase()") }, "spaces around the code are not allowed"));
test("they notice when bug 2 comes back", () => catches({ "Coupon.jsx": good.replace('setError("");', "") }, "the error stays after a valid code"));
test("they notice when the discount is lost", () => catches({ "Coupon.jsx": good.replace("setApplied(clean);", "") }, "a valid code does not change the total"));`,
  solutions: [
    {
      label: "a test per bug, then the fix",
      files: { "Coupon.jsx": fixed, "Coupon.test.jsx": regression },
      note: "The tests describe the bugs in the customer's words. If someone rewrites the coupon box next year, both bugs stay fixed.",
    },
  ],
  traps: [
    { label: "fixing without tests", files: { "Coupon.jsx": fixed } },
    { label: "tests without the fix", files: { "Coupon.test.jsx": regression } },
  ],
};
