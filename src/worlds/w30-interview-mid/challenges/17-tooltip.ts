import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-17",
  title: "Tooltip",
  difficulty: 2,
  companies: ["LinkedIn"],
  prompt: `<p>Write a reusable <code>Tooltip</code> in <code>Tooltip.jsx</code>: <code>&lt;Tooltip text="Copies the link"&gt;&lt;button&gt;Copy&lt;/button&gt;&lt;/Tooltip&gt;</code>. Its child is always one element.</p>
<ul>
<li>Hovering the child for <code>delayMs</code> (default 300) shows the text in an element with <code>role="tooltip"</code>. Leaving hides it, or stops it from appearing.</li>
<li>Focusing the child with the keyboard shows it at once; losing the focus hides it. <kbd>Escape</kbd> hides it as well.</li>
<li>While it is visible, the child's <code>aria-describedby</code> is the tooltip's <code>id</code>.</li>
<li>The child's own click handler keeps working.</li>
</ul>`,
  hint: [
    `Put the mouse and focus handlers on a wrapping <code>&lt;span&gt;</code>: React's focus events bubble. Only <code>aria-describedby</code> has to go on the child, with <code>cloneElement</code>.`,
    `Keep the timer id in a ref and clear it on leave and on unmount.`,
  ],
  files: {
    "App.jsx": `import Tooltip from "./Tooltip";

export default function App() {
  return (
    <main className="flex gap-4 p-16">
      <Tooltip text="Copies the link">
        <button onClick={() => console.log("copied")}>Copy</button>
      </Tooltip>
      <Tooltip text="Opens in a new tab">
        <a href="#docs">Docs</a>
      </Tooltip>
    </main>
  );
}
`,
    "Tooltip.jsx": `export default function Tooltip({ text, delayMs = 300, children }) {
  // TODO
  return children;
}
`,
  },
  tests: `
import Tooltip from "./Tooltip";
const setup = (props) => render(<><Tooltip text="Copies the link" delayMs={60} {...props}><button onClick={props?.onClick}>Copy</button></Tooltip><button>Other</button></>);
const copy = () => screen.getByRole("button", { name: "Copy" });
const tip = () => screen.queryByRole("tooltip");
test("appears after the delay and describes the child", async () => {
  setup();
  await user.hover(copy());
  expect(tip()).toBeNull();
  expect(await screen.findByRole("tooltip")).toHaveTextContent("Copies the link");
  expect(copy().getAttribute("aria-describedby")).toBe(tip().id);
  await user.unhover(copy());
  expect(tip()).toBeNull();
  expect(copy()).not.toHaveAttribute("aria-describedby");
});
test("leaving early stops it", async () => {
  setup();
  await user.hover(copy());
  await user.unhover(copy());
  await act(() => sleep(120));
  expect(tip()).toBeNull();
});
test("the keyboard shows it at once, Escape hides it", async () => {
  setup({ delayMs: 5000 });
  await user.tab();
  expect(copy()).toHaveFocus();
  expect(tip()).toBeInTheDocument();
  await user.keyboard("{Escape}");
  expect(tip()).toBeNull();
  await user.tab();
  await user.tab({ shift: true });
  expect(tip()).toBeInTheDocument();
  await user.tab();
  expect(tip()).toBeNull();
});
test("the child still works", async () => {
  const onClick = fn();
  setup({ onClick });
  await user.click(copy());
  expect(onClick).toHaveBeenCalledTimes(1);
});`,
  solutions: [
    {
      label: "a wrapper for the events",
      files: {
        "Tooltip.jsx": `import { cloneElement, useEffect, useId, useRef, useState } from "react";

export default function Tooltip({ text, delayMs = 300, children }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const timer = useRef(null);

  function show(delay) {
    clearTimeout(timer.current);
    if (delay === 0) setOpen(true);
    else timer.current = setTimeout(() => setOpen(true), delay);
  }

  function hide() {
    clearTimeout(timer.current);
    setOpen(false);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => show(delayMs)}
      onMouseLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
      onKeyDown={(e) => e.key === "Escape" && hide()}
    >
      {cloneElement(children, { "aria-describedby": open ? id : undefined })}
      {open && (
        <span
          role="tooltip"
          id={id}
          className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded bg-slate-900 px-2 py-1 text-sm whitespace-nowrap text-white"
        >
          {text}
        </span>
      )}
    </span>
  );
}
`,
      },
      note: `The bubble is inside the wrapper, so a parent with <code>overflow: hidden</code> cuts it off. A library renders it in a portal and calculates the position (Floating UI).`,
    },
  ],
  traps: [
    {
      label: "the timer is never cleared",
      files: {
        "Tooltip.jsx": `import { cloneElement, useId, useState } from "react";
export default function Tooltip({ text, delayMs = 300, children }) {
  const id = useId(); const [o, setO] = useState(false);
  return (<span onMouseEnter={() => setTimeout(() => setO(true), delayMs)} onMouseLeave={() => setO(false)} onFocus={() => setO(true)} onBlur={() => setO(false)} onKeyDown={(e) => e.key === "Escape" && setO(false)}>{cloneElement(children, { "aria-describedby": o ? id : undefined })}{o && <span role="tooltip" id={id}>{text}</span>}</span>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the keyboard. A tooltip that only works with a mouse is the version everybody writes first.`,
};
