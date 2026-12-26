import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-13",
  title: "Digital clock",
  difficulty: 1,
  companies: ["Lyft", "Amazon"],
  prompt: `<p>Write <code>Clock</code> in <code>Clock.jsx</code>: a digital clock that updates every second.</p>
<ul>
<li>Show the time in a <code>&lt;time&gt;</code> element as hours, minutes and seconds with two digits each: <b>09:05:07</b>.</li>
<li>A button switches between 24-hour and 12-hour time. It reads <b>Use 12-hour clock</b> or <b>Use 24-hour clock</b>. In 12-hour mode the time ends with AM or PM: <b>01:05:07 PM</b>. Midnight is <b>12:00:00 AM</b> and noon <b>12:00:00 PM</b>.</li>
<li>For the tests the current time comes from the prop <code>getNow</code> (default <code>() =&gt; new Date()</code>), and <code>tickMs</code> (default 1000) says how often to look.</li>
<li>Stop ticking when the clock is removed.</li>
</ul>`,
  hint: [`In 12-hour time, the hour is <code>hours % 12 || 12</code>.`],
  files: {
    "App.jsx": `import Clock from "./Clock";

export default function App() {
  return (
    <main className="p-6">
      <Clock />
    </main>
  );
}
`,
    "Clock.jsx": `export default function Clock({ getNow = () => new Date(), tickMs = 1000 }) {
  // TODO
  return <time>00:00:00</time>;
}
`,
  },
  tests: `
import Clock from "./Clock";
const at = (h, m, s) => new Date(2026, 0, 5, h, m, s);
const show = (h, m, s) => { const r = render(<Clock getNow={() => at(h, m, s)} />); return { ...r, time: r.container.querySelector("time") }; };
test("pads every part", () => {
  expect(show(9, 5, 7).time).toHaveTextContent(/^09:05:07$/);
});
test("12-hour clock, midnight and noon included", async () => {
  for (const [h, text] of [[13, "01:05:07 PM"], [0, "12:05:07 AM"], [12, "12:05:07 PM"], [11, "11:05:07 AM"]]) {
    const { time, unmount } = show(h, 5, 7);
    await user.click(screen.getByRole("button", { name: "Use 12-hour clock" }));
    expect(time.textContent.replace(/\\s+/g, " ")).toBe(text);
    await user.click(screen.getByRole("button", { name: "Use 24-hour clock" }));
    expect(time.textContent).toBe(String(h).padStart(2, "0") + ":05:07");
    unmount();
  }
});
test("ticks, and stops when it is removed", async () => {
  let s = 0;
  const getNow = fn(() => at(10, 0, s++ % 60));
  const { container, unmount } = render(<Clock getNow={getNow} tickMs={20} />);
  const first = container.querySelector("time").textContent;
  await waitFor(() => expect(container.querySelector("time").textContent).not.toBe(first));
  unmount();
  const calls = getNow.mock.calls.length;
  await sleep(100);
  expect(getNow.mock.calls.length).toBe(calls);
});`,
  solutions: [
    {
      label: "keep the Date in state",
      files: {
        "Clock.jsx": `import { useEffect, useEffectEvent, useState } from "react";

const two = (n) => String(n).padStart(2, "0");

export default function Clock({ getNow = () => new Date(), tickMs = 1000 }) {
  const [now, setNow] = useState(getNow);
  const [twelve, setTwelve] = useState(false);
  const tick = useEffectEvent(() => setNow(getNow()));

  useEffect(() => {
    const id = setInterval(tick, tickMs);
    return () => clearInterval(id);
  }, [tickMs]);

  const hours = now.getHours();
  const shownHours = twelve ? hours % 12 || 12 : hours;
  const suffix = twelve ? (hours < 12 ? " AM" : " PM") : "";

  return (
    <div className="inline-flex flex-col items-center gap-3 rounded-2xl bg-slate-900 p-6 text-white">
      <time className="font-mono text-5xl tabular-nums">
        {\`\${two(shownHours)}:\${two(now.getMinutes())}:\${two(now.getSeconds())}\${suffix}\`}
      </time>
      <button onClick={() => setTwelve(!twelve)} className="text-sm underline">
        Use {twelve ? "24" : "12"}-hour clock
      </button>
    </div>
  );
}
`,
      },
      note: `<code>useEffectEvent</code> reads the latest <code>getNow</code> without restarting the interval on every render, which a new default function each time would otherwise cause.`,
    },
  ],
  traps: [
    {
      label: "midnight is 00 AM",
      files: {
        "Clock.jsx": `import { useEffect, useState } from "react";
export default function Clock({ getNow = () => new Date(), tickMs = 1000 }) {
  const [now, setNow] = useState(getNow);
  const [twelve, setTwelve] = useState(false);
  useEffect(() => { const id = setInterval(() => setNow(getNow()), tickMs); return () => clearInterval(id); }, []);
  const p = (n) => String(n).padStart(2, "0");
  const h = now.getHours();
  return (
    <>
      <time>{p(twelve ? h % 12 : h) + ":" + p(now.getMinutes()) + ":" + p(now.getSeconds()) + (twelve ? (h < 12 ? " AM" : " PM") : "")}</time>
      <button onClick={() => setTwelve(!twelve)}>Use {twelve ? "24" : "12"}-hour clock</button>
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the state is the moment, not three numbers and a suffix. Counting seconds yourself drifts; reading the clock does not.`,
};
