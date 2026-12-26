import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-16",
  title: "Dropdown select, single and multi",
  difficulty: 3,
  companies: ["Walmart", "Jio Hotstar", "Amazon", "TikTok", "Razorpay"],
  prompt: `<p>Write a <code>Select</code> without the HTML <code>&lt;select&gt;</code>, in <code>Select.jsx</code>. Props: <code>label</code>, <code>options</code> (<code>{ value, label }</code>), <code>value</code>, <code>onChange</code>, <code>multiple</code>. The parent owns the value: one value or <code>null</code>, or an array with <code>multiple</code>.</p>
<ul>
<li>A button named by <code>label</code> plus what is chosen: <b>Size: Medium</b>, <b>Colours: Red, Blue</b>, or <b>Size: none</b>. It has <code>aria-expanded</code> and opens a <code>role="listbox"</code>.</li>
<li>Options have <code>role="option"</code> and <code>aria-selected</code>.</li>
<li>Single: choosing calls <code>onChange(value)</code> and closes. Multiple: choosing adds or removes the value, in the order of <code>options</code>, and the list stays open.</li>
<li>A click outside or <kbd>Escape</kbd> closes the list. Escape also puts the focus back on the button.</li>
</ul>`,
  hint: [`Turn both kinds of value into one array at the top of the component. The rest of the code does not need to know the difference.`],
  files: {
    "App.jsx": `import { useState } from "react";
import Select from "./Select";

const SIZES = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large" },
];
const COLOURS = [
  { value: "red", label: "Red" },
  { value: "green", label: "Green" },
  { value: "blue", label: "Blue" },
];

export default function App() {
  const [size, setSize] = useState(null);
  const [colours, setColours] = useState([]);
  return (
    <main className="flex gap-6 p-6">
      <Select label="Size" options={SIZES} value={size} onChange={setSize} />
      <Select label="Colours" multiple options={COLOURS} value={colours} onChange={setColours} />
      <p>Add to cart</p>
    </main>
  );
}
`,
    "Select.jsx": `export default function Select({ label, options, value, onChange, multiple = false }) {
  // TODO
  return <button>{label}: none</button>;
}
`,
  },
  tests: `
const size = () => screen.getByRole("button", { name: /^Size/ });
const colours = () => screen.getByRole("button", { name: /^Colours/ });
const option = (name) => screen.getByRole("option", { name });
test("single: choosing closes the list", async () => {
  render(<App />);
  expect(size()).toHaveTextContent("Size: none");
  expect(size()).toHaveAttribute("aria-expanded", "false");
  await user.click(size());
  expect(size()).toHaveAttribute("aria-expanded", "true");
  expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(3);
  await user.click(option("Medium"));
  expect(size()).toHaveTextContent("Size: Medium");
  expect(screen.queryByRole("listbox")).toBeNull();
  await user.click(size());
  expect(option("Medium")).toHaveAttribute("aria-selected", "true");
  expect(option("Small")).toHaveAttribute("aria-selected", "false");
});
test("multiple: the list stays open, values keep the option order", async () => {
  render(<App />);
  await user.click(colours());
  await user.click(option("Blue"));
  await user.click(option("Red"));
  expect(screen.getByRole("listbox")).toBeInTheDocument();
  expect(colours()).toHaveTextContent("Colours: Red, Blue");
  await user.click(option("Blue"));
  expect(colours()).toHaveTextContent(/Colours: Red$/);
});
test("a click outside closes, a click on the other select too", async () => {
  render(<App />);
  await user.click(size());
  await user.click(screen.getByText("Add to cart"));
  expect(screen.queryByRole("listbox")).toBeNull();
  await user.click(size());
  await user.click(colours());
  expect(screen.getAllByRole("listbox")).toHaveLength(1);
});
test("Escape closes and returns the focus", async () => {
  render(<App />);
  await user.click(size());
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("listbox")).toBeNull();
  await waitFor(() => expect(size()).toHaveFocus());
});`,
  followUps: [
    {
      title: "Keyboard",
      prompt: `<p>With the focus on the button: <kbd>↓</kbd> opens the list with the first option active, or the chosen one. <kbd>↓</kbd>/<kbd>↑</kbd> move and stop at the ends, <kbd>Enter</kbd> chooses. The active option's <code>id</code> is the button's <code>aria-activedescendant</code>.</p>`,
      tests: `
const activeOption = (button) => document.getElementById(button.getAttribute("aria-activedescendant"))?.textContent;
test("opens, moves and chooses with the keyboard", async () => {
  render(<App />);
  size().focus();
  await user.keyboard("{ArrowDown}");
  expect(activeOption(size())).toMatch(/Small/);
  await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
  expect(activeOption(size())).toMatch(/Large/);
  await user.keyboard("{ArrowUp}{Enter}");
  expect(size()).toHaveTextContent("Size: Medium");
  expect(screen.queryByRole("listbox")).toBeNull();
  await user.keyboard("{ArrowDown}");
  expect(activeOption(size())).toMatch(/Medium/);
});`,
    },
  ],
  solutions: [
    {
      label: "one array for both modes",
      files: {
        "Select.jsx": `import { useEffect, useId, useRef, useState } from "react";

export default function Select({ label, options, value, onChange, multiple = false }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef(null);
  const button = useRef(null);
  const chosen = multiple ? value : value === null ? [] : [value];
  const chosenOptions = options.filter((o) => chosen.includes(o.value));

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => !root.current.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function choose(option) {
    if (!multiple) {
      onChange(option.value);
      setOpen(false);
      return;
    }
    const isChosen = chosen.includes(option.value);
    onChange(options.map((o) => o.value).filter((v) => (v === option.value ? !isChosen : chosen.includes(v))));
  }

  function handleKeyDown(e) {
    if (e.key === "Escape" && open) {
      setOpen(false);
      button.current.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActive(Math.max(0, options.indexOf(chosenOptions[0])));
      } else {
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActive(Math.min(options.length - 1, Math.max(0, active + step)));
      }
    } else if (e.key === "Enter" && open && active >= 0) {
      e.preventDefault(); // otherwise Enter also clicks the button
      choose(options[active]);
    }
  }

  return (
    <div ref={root} onKeyDown={handleKeyDown} className="relative">
      <button
        ref={button}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={\`\${id}-list\`}
        aria-activedescendant={open && active >= 0 ? \`\${id}-\${active}\` : undefined}
        onClick={() => {
          setOpen(!open);
          setActive(-1);
        }}
        className="min-w-40 rounded-lg border px-3 py-2 text-left"
      >
        {\`\${label}: \${chosenOptions.map((o) => o.label).join(", ") || "none"}\`}
      </button>
      {open && (
        <ul
          role="listbox"
          id={\`\${id}-list\`}
          aria-label={label}
          aria-multiselectable={multiple}
          className="absolute z-10 mt-1 w-full rounded-lg border bg-white shadow-lg"
        >
          {options.map((option, i) => {
            const isChosen = chosen.includes(option.value);
            return (
              <li
                key={option.value}
                id={\`\${id}-\${i}\`}
                role="option"
                aria-selected={isChosen}
                onClick={() => choose(option)}
                className={"cursor-pointer px-3 py-1.5 hover:bg-slate-100 " + (i === active ? "bg-blue-100 " : "") + (isChosen ? "font-semibold" : "")}
              >
                {option.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "multiple values in click order",
      files: {
        "Select.jsx": `import { useEffect, useRef, useState } from "react";
export default function Select({ label, options, value, onChange, multiple }) {
  const [open, setOpen] = useState(false);
  const r = useRef(), b = useRef();
  const c = multiple ? value : value === null ? [] : [value];
  useEffect(() => { const f = (e) => !r.current.contains(e.target) && setOpen(false); document.addEventListener("mousedown", f); return () => document.removeEventListener("mousedown", f); }, []);
  const pick = (v) => { if (multiple) onChange(c.includes(v) ? c.filter((x) => x !== v) : [...c, v]); else { onChange(v); setOpen(false); } };
  return (<div ref={r} onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); b.current.focus(); } }}><button ref={b} aria-expanded={open} onClick={() => setOpen(!open)}>{label + ": " + (c.map((v) => options.find((o) => o.value === v).label).join(", ") || "none")}</button>{open && <ul role="listbox">{options.map((o) => <li key={o.value} role="option" aria-selected={c.includes(o.value)} onClick={() => pick(o.value)}>{o.label}</li>)}</ul>}</div>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the API. Reported follow-ups were edge cases, accessibility, state and performance, in that order. Say that you would use a tested library (Radix, React Aria) for this at work.`,
};
