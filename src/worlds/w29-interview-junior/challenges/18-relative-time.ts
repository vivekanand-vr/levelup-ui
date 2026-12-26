import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-18",
  title: "Relative time label",
  difficulty: 2,
  companies: ["Amazon"],
  prompt: `<p>In <code>time.jsx</code> write a function <code>timeAgo(date, now)</code> and a component <code>TimeAgo</code>. Both dates are numbers in milliseconds.</p>
<ul>
<li>Under a minute: <b>just now</b>. Then <b>1 minute ago</b>, <b>5 minutes ago</b>, <b>1 hour ago</b>, <b>23 hours ago</b>, <b>1 day ago</b>, <b>6 days ago</b>.</li>
<li>From 7 days on, the date itself as <b>2026-01-05</b> (UTC).</li>
<li>Always round down: 119 seconds is 1 minute. A date in the future counts as <b>just now</b>.</li>
<li><code>&lt;TimeAgo date={…} /&gt;</code> shows it in a <code>&lt;time&gt;</code> whose <code>dateTime</code> is the full ISO date. The prop <code>getNow</code> defaults to <code>Date.now</code>.</li>
</ul>`,
  hint: [
    `A table of units (<code>["day", 86400000]</code>, <code>["hour", 3600000]</code>, …) and one loop is shorter and safer than a chain of ifs.`,
  ],
  files: {
    "App.jsx": `import { TimeAgo } from "./time";

const MINUTE = 60 * 1000;
const NOW = Date.now();

export default function App() {
  return (
    <ul className="space-y-2 p-6">
      {[0, 5, 60, 60 * 24 * 2, 60 * 24 * 30].map((minutes) => (
        <li key={minutes}>
          Order placed <TimeAgo date={NOW - minutes * MINUTE} />
        </li>
      ))}
    </ul>
  );
}
`,
    "time.jsx": `export function timeAgo(date, now) {
  // TODO
  return "";
}

export function TimeAgo({ date, getNow = Date.now }) {
  return <time>{timeAgo(date, getNow())}</time>;
}
`,
  },
  tests: `
import { timeAgo, TimeAgo } from "./time";
const NOW = Date.UTC(2026, 0, 12, 12, 0, 0), S = 1000, M = 60 * S, H = 60 * M, D = 24 * H;
const ago = (ms) => timeAgo(NOW - ms, NOW);
test("just now, for the future too", () => {
  expect(ago(0)).toBe("just now");
  expect(ago(59 * S)).toBe("just now");
  expect(ago(-5 * M)).toBe("just now");
});
test("minutes, hours and days, rounded down", () => {
  expect(ago(60 * S)).toBe("1 minute ago");
  expect(ago(119 * S)).toBe("1 minute ago");
  expect(ago(59 * M + 59 * S)).toBe("59 minutes ago");
  expect(ago(H)).toBe("1 hour ago");
  expect(ago(23 * H + 59 * M)).toBe("23 hours ago");
  expect(ago(D)).toBe("1 day ago");
  expect(ago(7 * D - S)).toBe("6 days ago");
});
test("a week or more shows the date", () => {
  expect(ago(7 * D)).toBe("2026-01-05");
});
test("TimeAgo is a time element with the full date", () => {
  const { container } = render(<TimeAgo date={NOW - 5 * M} getNow={() => NOW} />);
  expect(container.querySelector("time")).toHaveTextContent("5 minutes ago");
  expect(container.querySelector("time").getAttribute("datetime")).toBe("2026-01-12T11:55:00.000Z");
});`,
  followUps: [
    {
      title: "Keep it fresh",
      prompt: `<p>The page may stay open for hours. <code>TimeAgo</code> updates itself every <code>refreshMs</code> milliseconds (default 60000) and stops when it is removed.</p>`,
      tests: `
test("updates by itself, and stops", async () => {
  let now = NOW;
  const getNow = fn(() => now);
  const { container, unmount } = render(<TimeAgo date={NOW} getNow={getNow} refreshMs={20} />);
  expect(container.querySelector("time")).toHaveTextContent("just now");
  now = NOW + 2 * M;
  await waitFor(() => expect(container.querySelector("time")).toHaveTextContent("2 minutes ago"));
  unmount();
  const calls = getNow.mock.calls.length;
  await sleep(80);
  expect(getNow.mock.calls.length).toBe(calls);
});`,
    },
  ],
  solutions: [
    {
      label: "a table of units",
      files: {
        "time.jsx": `import { useEffect, useEffectEvent, useState } from "react";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const UNITS = [
  ["day", DAY],
  ["hour", HOUR],
  ["minute", MINUTE],
];

export function timeAgo(date, now) {
  const elapsed = now - date;
  if (elapsed >= 7 * DAY) return new Date(date).toISOString().slice(0, 10);
  for (const [unit, ms] of UNITS) {
    const count = Math.floor(elapsed / ms);
    if (count >= 1) return \`\${count} \${unit}\${count === 1 ? "" : "s"} ago\`;
  }
  return "just now";
}

export function TimeAgo({ date, getNow = Date.now, refreshMs = 60000 }) {
  const [now, setNow] = useState(getNow);
  const refresh = useEffectEvent(() => setNow(getNow()));

  useEffect(() => {
    const id = setInterval(refresh, refreshMs);
    return () => clearInterval(id);
  }, [refreshMs]);

  return <time dateTime={new Date(date).toISOString()}>{timeAgo(date, now)}</time>;
}
`,
      },
      note: `For more languages, <code>Intl.RelativeTimeFormat</code> writes the words; you still choose the unit.`,
    },
  ],
  traps: [
    {
      label: "rounds to the nearest",
      files: {
        "time.jsx": `export function timeAgo(date, now) {
  const m = Math.round((now - date) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + (m === 1 ? " minute ago" : " minutes ago");
  const h = Math.round(m / 60);
  if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago");
  const d = Math.round(h / 24);
  if (d < 7) return d + (d === 1 ? " day ago" : " days ago");
  return new Date(date).toISOString().slice(0, 10);
}
export function TimeAgo({ date, getNow = Date.now }) {
  return <time dateTime={new Date(date).toISOString()}>{timeAgo(date, getNow())}</time>;
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> a pure function that takes <code>now</code>, so it can be tested without waiting. A page with 500 of these should share one timer.`,
};
