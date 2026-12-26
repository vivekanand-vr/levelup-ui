import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-04",
  title: "Virtualised list of 10,000 rows",
  difficulty: 4,
  companies: ["Headout", "Amazon"],
  prompt: `<p>Write <code>VirtualList</code> in <code>VirtualList.jsx</code>. Props: <code>count</code>, <code>rowHeight</code>, <code>height</code> (all numbers, in pixels), <code>renderRow(index)</code> and <code>overscan</code> (default 3).</p>
<ul>
<li>The scroll container has <code>role="list"</code>, is <code>height</code> pixels high and scrolls. Inside it is one element with the full height of all rows, so that the scroll bar is right.</li>
<li>Only the rows in view exist in the DOM, plus <code>overscan</code> rows before and after. Each has <code>role="listitem"</code>, <code>aria-posinset</code> (from 1) and <code>aria-setsize</code>, and is placed with <code>position: absolute</code> and <code>transform: translateY(…px)</code>.</li>
<li>Scrolling changes the rows. A scroll of a few pixels that shows the same rows must not render them again.</li>
</ul>`,
  hint: [
    `First row: <code>Math.floor(scrollTop / rowHeight)</code>. Last row: <code>Math.ceil((scrollTop + height) / rowHeight)</code>. Then add the overscan and stay between 0 and <code>count</code>.`,
    `Do not store <code>scrollTop</code> itself. Store the index of the first row: setting the same number again does not render.`,
  ],
  files: {
    "App.jsx": `import VirtualList from "./VirtualList";

export default function App() {
  return (
    <main className="p-6">
      <VirtualList count={10000} rowHeight={40} height={400} renderRow={(i) => <span className="px-3">Row {i + 1}</span>} />
    </main>
  );
}
`,
    "VirtualList.jsx": `export default function VirtualList({ count, rowHeight, height, renderRow, overscan = 3 }) {
  // TODO: this renders all of them
  return (
    <div role="list">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} role="listitem">{renderRow(i)}</div>
      ))}
    </div>
  );
}
`,
  },
  tests: `
import VirtualList from "./VirtualList";
const list = () => screen.getByRole("list");
const rows = () => screen.getAllByRole("listitem");
const range = () => { const p = rows().map((r) => Number(r.getAttribute("aria-posinset"))); return [Math.min(...p), Math.max(...p), p.length]; };
const scroll = (top) => { list().scrollTop = top; fireEvent.scroll(list()); };
test("renders only what is needed", () => {
  render(<App />);
  expect(range()).toEqual([1, 13, 13]);
  expect(rows()[0]).toHaveAttribute("aria-setsize", "10000");
  expect(list().style.height).toBe("400px");
  expect([...list().querySelectorAll("*")].some((e) => e.style.height === "400000px")).toBe(true);
});
test("scrolling shows other rows in the right place", () => {
  render(<App />);
  scroll(4000);
  expect(range()).toEqual([98, 113, 16]);
  const row = rows().find((r) => r.getAttribute("aria-posinset") === "101");
  expect(row).toHaveTextContent("Row 101");
  expect(row.style.transform.replace(/\\s/g, "")).toBe("translateY(4000px)");
  expect(row.style.position).toBe("absolute");
  scroll(4020);
  expect(range()).toEqual([98, 114, 17]);
});
test("stays inside the list at the end", () => {
  render(<App />);
  scroll(399600);
  expect(range()).toEqual([9988, 10000, 13]);
});
test("short lists and other sizes work", () => {
  const { unmount } = render(<VirtualList count={4} rowHeight={20} height={200} renderRow={(i) => i} />);
  expect(range()).toEqual([1, 4, 4]);
  unmount();
  render(<VirtualList count={100} rowHeight={50} height={100} overscan={0} renderRow={(i) => i} />);
  expect(range()).toEqual([1, 2, 2]);
});
test("small scrolls do not render again", () => {
  const renderRow = fn((i) => "r" + i);
  render(<VirtualList count={1000} rowHeight={40} height={400} renderRow={renderRow} />);
  scroll(410);
  const calls = renderRow.mock.calls.length;
  scroll(415);
  scroll(420);
  scroll(430);
  expect(renderRow.mock.calls.length - calls).toBeLessThan(18);
  expect(range()).toEqual([8, 24, 17]);
});`,
  followUps: [
    {
      title: "Jump to a row",
      prompt: `<p>Accept a <code>ref</code> with one method, <code>scrollToIndex(index)</code>, which puts that row at the top.</p>`,
      tests: `
test("scrollToIndex shows the row", () => {
  let handle;
  render(<VirtualList ref={(h) => { if (h) handle = h; }} count={1000} rowHeight={40} height={400} renderRow={(i) => "Row " + (i + 1)} />);
  act(() => handle.scrollToIndex(500));
  expect(list().scrollTop).toBe(20000);
  fireEvent.scroll(list());
  expect(screen.getByText("Row 501")).toBeInTheDocument();
  expect(screen.queryByText("Row 1")).toBeNull();
});`,
    },
  ],
  solutions: [
    {
      label: "only the visible range is state",
      files: {
        "VirtualList.jsx": `import { useImperativeHandle, useRef, useState } from "react";

export default function VirtualList({ count, rowHeight, height, renderRow, overscan = 3, ref }) {
  const container = useRef(null);
  // The first and last visible row, as one text: the same text does not render again
  const [range, setRange] = useState(() => rangeAt(0));
  const [first, end] = range.split("-").map(Number);

  function rangeAt(scrollTop) {
    return \`\${Math.floor(scrollTop / rowHeight)}-\${Math.ceil((scrollTop + height) / rowHeight)}\`;
  }

  useImperativeHandle(ref, () => ({
    scrollToIndex(index) {
      container.current.scrollTop = index * rowHeight; // the browser fires a scroll event
    },
  }));

  const from = Math.max(0, first - overscan);
  const to = Math.min(count, end + overscan);
  const rows = [];
  for (let i = from; i < to; i++) {
    rows.push(
      <div
        key={i}
        role="listitem"
        aria-posinset={i + 1}
        aria-setsize={count}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: rowHeight, transform: \`translateY(\${i * rowHeight}px)\` }}
      >
        {renderRow(i)}
      </div>,
    );
  }

  return (
    <div
      ref={container}
      role="list"
      tabIndex={0}
      onScroll={(e) => setRange(rangeAt(e.currentTarget.scrollTop))}
      style={{ height, overflowY: "auto" }}
      className="rounded-xl border"
    >
      <div role="presentation" style={{ height: count * rowHeight, position: "relative" }}>
        {rows}
      </div>
    </div>
  );
}
`,
      },
      note: `Rows of different heights need measuring, a list of offsets and a binary search for the first visible one. That is the moment for TanStack Virtual.`,
    },
  ],
  traps: [
    {
      label: "every pixel is a render",
      files: {
        "VirtualList.jsx": `import { useState } from "react";
export default function VirtualList({ count, rowHeight, height, renderRow, overscan = 3 }) {
  const [t, setT] = useState(0);
  const a = Math.max(0, Math.floor(t / rowHeight) - overscan), b = Math.min(count, Math.ceil((t + height) / rowHeight) + overscan);
  return (<div role="list" style={{ height, overflow: "auto" }} onScroll={(e) => setT(e.currentTarget.scrollTop)}><div style={{ height: count * rowHeight, position: "relative" }}>{Array.from({ length: b - a }, (_, k) => a + k).map((i) => <div key={i} role="listitem" aria-posinset={i + 1} aria-setsize={count} style={{ position: "absolute", transform: \`translateY(\${i * rowHeight}px)\` }}>{renderRow(i)}</div>)}</div></div>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the arithmetic without an off-by-one, and what virtualising costs: the browser's own search (Ctrl+F) no longer finds rows that do not exist, and screen readers need <code>aria-setsize</code>.`,
};
