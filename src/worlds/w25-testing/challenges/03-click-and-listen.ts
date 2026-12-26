import type { Challenge } from "../../types";
import { grader } from "../shared";

const picker = (minus: string, plus: string, disabled = "disabled={value <= 1}") => `export default function QuantityPicker({ value, max, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <button aria-label="Less" ${disabled} onClick={() => ${minus}} className="size-8 rounded border border-slate-300 disabled:opacity-40">−</button>
      <output aria-label="Quantity">{value}</output>
      <button aria-label="More" disabled={value >= max} onClick={() => ${plus}} className="size-8 rounded border border-slate-300 disabled:opacity-40">+</button>
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w25-03",
  title: "Click and listen",
  difficulty: 2,
  prompt: `<p><code>QuantityPicker</code> is controlled: it shows <code>value</code> and calls <code>onChange(newValue)</code> when <b>Less</b> or <b>More</b> is clicked. <b>Less</b> is disabled at 1, <b>More</b> at <code>max</code>. Test it in <code>QuantityPicker.test.jsx</code> with a mock function and real clicks.</p>
<p>Your tests must notice when:</p>
<ul>
<li><b>More</b> reports a wrong number;</li>
<li><b>Less</b> does nothing;</li>
<li>a click calls <code>onChange</code> twice;</li>
<li><b>Less</b> still works at 1.</li>
</ul>`,
  hint: [
    "<code>const onChange = vi.fn();</code>, pass it as the prop, click, then <code>expect(onChange).toHaveBeenCalledWith(3)</code>.",
    "Clicks are asynchronous: <code>const user = userEvent.setup(); await user.click(…)</code> in an <code>async</code> test.",
    "<code>toHaveBeenCalledWith</code> is satisfied by one matching call among many. Add <code>toHaveBeenCalledTimes(1)</code>.",
  ],
  files: {
    "QuantityPicker.test.jsx": `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import QuantityPicker from "./QuantityPicker";

test("More asks for one more", async () => {
  const user = userEvent.setup();
  render(<QuantityPicker value={2} max={5} onChange={() => {}} />);
  await user.click(screen.getByRole("button", { name: "More" }));
  // TODO: how do you know it asked for 3?
});

// TODO: Less, and the limits
`,
    "QuantityPicker.jsx": picker("onChange(value - 1)", "onChange(value + 1)"),
    "App.jsx": `import { useState } from "react";
import QuantityPicker from "./QuantityPicker";

export default function App() {
  const [qty, setQty] = useState(1);
  return <div className="p-4"><QuantityPicker value={qty} max={5} onChange={setQty} /></div>;
}
`,
  },
  entry: "App.jsx",
  tests: `${grader("QuantityPicker.test.jsx")}
test("your tests pass with the correct component", async () => passes(await suite()));
test("they notice a wrong number from More", () => catches({ "QuantityPicker.jsx": ${JSON.stringify(picker("onChange(value - 1)", "onChange(value)"))} }, "More reports the old quantity"));
test("they notice a dead Less button", () => catches({ "QuantityPicker.jsx": ${JSON.stringify(picker("{}", "onChange(value + 1)"))} }, "Less does nothing"));
test("they notice a double call", () => catches({ "QuantityPicker.jsx": ${JSON.stringify(picker("onChange(value - 1)", "{ onChange(value + 1); onChange(value + 1); }"))} }, "one click on More calls onChange twice"));
test("they notice Less working at 1", () => catches({ "QuantityPicker.jsx": ${JSON.stringify(picker("onChange(value - 1)", "onChange(value + 1)", ""))} }, "Less is enabled at 1"));`,
  solutions: [
    {
      label: "vi.fn and userEvent",
      files: {
        "QuantityPicker.test.jsx": `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import QuantityPicker from "./QuantityPicker";

function setup(value) {
  const onChange = vi.fn();
  render(<QuantityPicker value={value} max={5} onChange={onChange} />);
  const click = (name) => userEvent.setup().click(screen.getByRole("button", { name }));
  return { onChange, click };
}

test("More asks for one more, once", async () => {
  const { onChange, click } = setup(2);
  await click("More");
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith(3);
});

test("Less asks for one less", async () => {
  const { onChange, click } = setup(2);
  await click("Less");
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith(1);
});

test("stops at 1 and at the maximum", async () => {
  const { onChange, click } = setup(1);
  await click("Less");
  expect(onChange).not.toHaveBeenCalled();
});

test("cannot go over the maximum", () => {
  setup(5);
  expect(screen.getByRole("button", { name: "More" })).toBeDisabled();
});
`,
      },
      note: "A small <code>setup</code> function keeps the repeated part of the tests in one place. A controlled component does not change by itself: the test plays the parent, so check what was <i>asked for</i>, not a new number on screen.",
    },
  ],
  traps: [
    {
      label: "only checking that it was called",
      files: {
        "QuantityPicker.test.jsx": `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import QuantityPicker from "./QuantityPicker";
test("buttons", async () => {
  const onChange = vi.fn();
  render(<QuantityPicker value={2} max={5} onChange={onChange} />);
  await userEvent.click(screen.getByRole("button", { name: "More" }));
  expect(onChange).toHaveBeenCalled();
});
`,
      },
    },
  ],
};
