import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-08",
  title: "OTP input",
  difficulty: 3,
  prompt: `<p>Write <code>OtpInput</code> in <code>OtpInput.jsx</code> with <code>length</code> (default 6) and <code>onComplete(code)</code>.</p>
<ul>
<li>One text box per digit, named <b>Digit 1</b>, <b>Digit 2</b> … The first one is focused at the start.</li>
<li>Typing a digit fills the box and moves on. Anything that is not a digit is ignored. Typing in a filled box replaces its digit.</li>
<li><kbd>Backspace</kbd> clears the box. In an empty box it clears the previous one and moves there.</li>
<li>Pasting <b>123 456</b> fills the boxes from the first one, digits only, and moves to the last filled box.</li>
<li>When every box is filled, call <code>onComplete</code> with the code.</li>
</ul>`,
  hint: [
    `Keep an array of digits in state and an array of input refs for the focus.`,
    `Handle pasting in <code>onPaste</code>: <code>e.clipboardData.getData("text")</code>, and call <code>preventDefault()</code>.`,
  ],
  files: {
    "App.jsx": `import OtpInput from "./OtpInput";

export default function App() {
  return (
    <main className="space-y-3 p-6">
      <h1 className="font-bold">Enter the code we sent you</h1>
      <OtpInput onComplete={(code) => console.log("code:", code)} />
    </main>
  );
}
`,
    "OtpInput.jsx": `export default function OtpInput({ length = 6, onComplete }) {
  // TODO
  return <input aria-label="Digit 1" />;
}
`,
  },
  tests: `
import OtpInput from "./OtpInput";
const box = (n) => screen.getByLabelText("Digit " + n);
const values = () => screen.getAllByRole("textbox").map((b) => b.value).join("|");
test("typing fills the boxes and moves on", async () => {
  const onComplete = fn();
  render(<OtpInput length={4} onComplete={onComplete} />);
  await waitFor(() => expect(box(1)).toHaveFocus());
  await user.keyboard("12x3");
  expect(values()).toBe("1|2|3|");
  expect(box(4)).toHaveFocus();
  expect(onComplete).toHaveBeenCalledTimes(0);
  await user.keyboard("4");
  expect(onComplete).toHaveBeenCalledWith("1234");
});
test("Backspace clears, then steps back", async () => {
  render(<OtpInput length={4} />);
  await user.click(box(1));
  await user.keyboard("123");
  await user.keyboard("{Backspace}");
  expect(values()).toBe("1|2||");
  expect(box(3)).toHaveFocus();
  await user.keyboard("{Backspace}{Backspace}");
  expect(values()).toBe("|||");
  expect(box(1)).toHaveFocus();
});
test("typing in a filled box replaces the digit", async () => {
  render(<OtpInput length={3} />);
  await user.click(box(1));
  await user.keyboard("12");
  await user.click(box(1));
  await user.keyboard("9");
  expect(values()).toBe("9|2|");
  expect(box(2)).toHaveFocus();
});
test("pasting fills everything", async () => {
  const onComplete = fn();
  render(<OtpInput onComplete={onComplete} />);
  await user.click(box(1));
  await user.paste("123 456 789");
  expect(values()).toBe("1|2|3|4|5|6");
  expect(box(6)).toHaveFocus();
  expect(onComplete).toHaveBeenCalledWith("123456");
});
test("pasting a part fills a part", async () => {
  render(<OtpInput />);
  await user.click(box(3));
  await user.paste("4-2");
  expect(values()).toBe("4|2||||");
  expect(box(2)).toHaveFocus();
});`,
  solutions: [
    {
      label: "an array of digits and an array of refs",
      files: {
        "OtpInput.jsx": `import { useEffect, useRef, useState } from "react";

export default function OtpInput({ length = 6, onComplete }) {
  const [digits, setDigits] = useState(() => Array(length).fill(""));
  const inputs = useRef([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  function update(next, focusIndex) {
    setDigits(next);
    inputs.current[Math.min(focusIndex, length - 1)].focus();
    if (next.every(Boolean)) onComplete?.(next.join(""));
  }

  function handleChange(i, value) {
    // A filled box now holds two characters: keep the one that is new
    const typed = value.replace(digits[i], "").replace(/\\D/g, "").slice(-1) || (value === digits[i] + digits[i] ? digits[i] : "");
    if (typed) update(digits.with(i, typed), i + 1);
  }

  function handleKeyDown(e, i) {
    if (e.key === "ArrowLeft" && i > 0) inputs.current[i - 1].focus();
    if (e.key === "ArrowRight" && i < length - 1) inputs.current[i + 1].focus();
    if (e.key !== "Backspace") return;
    e.preventDefault();
    const target = digits[i] || i === 0 ? i : i - 1;
    update(digits.with(target, ""), target);
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\\D/g, "").slice(0, length);
    if (pasted) update(Array.from({ length }, (_, i) => pasted[i] ?? ""), pasted.length - 1);
  }

  return (
    <div role="group" aria-label="One-time code" className="flex gap-2">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputs.current[i] = el;
          }}
          aria-label={\`Digit \${i + 1}\`}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          onPaste={handlePaste}
          className="size-12 rounded-lg border text-center text-xl font-bold"
        />
      ))}
    </div>
  );
}
`,
      },
      note: `A simpler design uses <b>one</b> real input, styled to look like boxes. Pasting, autofill and screen readers then work without extra code; suggest it if the interviewer is open to it.`,
    },
  ],
  traps: [
    {
      label: "Backspace only clears the current box",
      files: {
        "OtpInput.jsx": `import { useEffect, useRef, useState } from "react";
export default function OtpInput({ length = 6, onComplete }) {
  const [d, setD] = useState(Array(length).fill(""));
  const r = useRef([]);
  useEffect(() => r.current[0].focus(), []);
  const set = (n, f) => { setD(n); r.current[Math.min(f, length - 1)].focus(); if (n.every(Boolean)) onComplete?.(n.join("")); };
  return d.map((x, i) => (
    <input key={i} ref={(e) => { r.current[i] = e; }} aria-label={"Digit " + (i + 1)} value={x}
      onChange={(e) => { const v = e.target.value.slice(-1); if (/\\d/.test(v)) set(d.with(i, v), i + 1); else if (!e.target.value) setD(d.with(i, "")); }}
      onPaste={(e) => { e.preventDefault(); const p = e.clipboardData.getData("text").replace(/\\D/g, "").slice(0, length); set(Array.from({ length }, (_, j) => p[j] || ""), p.length - 1); }} />
  ));
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> pasting. Most people get their codes from a message and paste them, and it is easy to forget.`,
};
