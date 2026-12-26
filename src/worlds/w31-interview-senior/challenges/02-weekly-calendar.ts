import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-02",
  title: "Weekly calendar with overlaps",
  difficulty: 4,
  companies: ["Microsoft", "Flipkart"],
  prompt: `<p>Two hours in the real round. Show a week of events from <code>fetchEvents(monday)</code> in <code>api.js</code>: <code>{ id, title, start, end }</code>, with local times such as <code>"2026-03-02T09:30"</code>. <code>monday</code> is a text like <code>"2026-03-02"</code>. For the tests, <code>App</code> takes <code>today</code> (a text like that one).</p>
<ul>
<li>Seven day columns: regions named <b>Mon 2 Mar</b> to <b>Sun 8 Mar</b>. Weeks start on Monday, also when <code>today</code> is a Sunday.</li>
<li><b>Previous</b>, <b>Next</b> and <b>Today</b> change the week. An answer for another week must never show up.</li>
<li>An event is an element with <code>data-testid="event"</code>, its title, <b>09:30 – 10:30</b>, and an inline style: <code>top</code> and <code>height</code> in percent of a day of 24 hours.</li>
<li>Events that overlap are next to each other: <code>left</code> and <code>width</code> in percent of the column. Use as few lanes as possible per group of overlapping events, all equally wide, in the order of their start. An event that starts when another ends does not overlap it.</li>
</ul>`,
  hint: [
    `Lanes: sort by start. Give every event the first lane whose last event has ended. When an event starts after everything so far has ended, a new group begins.`,
    `Dates: build them from parts, <code>new Date(year, month - 1, day)</code>. <code>new Date("2026-03-02")</code> is midnight in London, which is the day before in New York.`,
  ],
  files: {
    "App.jsx": `import { fetchEvents } from "./api";

export default function App({ today = "2026-03-04" }) {
  // TODO
  return <button>Today</button>;
}
`,
    "api.js": `const EVENTS = [
  { id: 1, title: "Stand-up", start: "2026-03-02T09:00", end: "2026-03-02T09:30" },
  { id: 2, title: "Design review", start: "2026-03-02T09:30", end: "2026-03-02T11:00" },
  { id: 3, title: "Interview", start: "2026-03-02T10:00", end: "2026-03-02T12:00" },
  { id: 4, title: "Dentist", start: "2026-03-02T11:00", end: "2026-03-02T12:00" },
  { id: 5, title: "Lunch", start: "2026-03-06T12:00", end: "2026-03-06T13:00" },
  { id: 6, title: "Planning", start: "2026-03-10T10:00", end: "2026-03-10T11:00" },
];

// The pretend server. Tests change these settings.
export const server = { delay: 200, events: EVENTS, calls: [], slowWeek: null };

export async function fetchEvents(monday) {
  server.calls.push(monday);
  const { delay, slowWeek, events } = server;
  await new Promise((resolve) => setTimeout(resolve, monday === slowWeek ? delay * 10 : delay));
  const [y, m, d] = monday.split("-").map(Number);
  const end = new Date(Date.UTC(y, m - 1, d + 7)).toISOString().slice(0, 10);
  return events.filter((e) => e.start >= monday && e.start < end);
}
`,
  },
  tests: `
import { server } from "./api";
const DEFAULT = server.events;
const start = (props, over) => { Object.assign(server, { delay: 15, events: DEFAULT, calls: [], slowWeek: null }, over); return render(<App today="2026-03-04" {...props} />); };
const day = (name) => screen.getByRole("region", { name });
const days = () => screen.getAllByRole("region").map((r) => r.getAttribute("aria-label"));
const ev = (title) => screen.queryAllByTestId("event").find((e) => e.textContent.includes(title));
const num = (el, key) => Math.round(parseFloat(el.style[key]) * 100) / 100;
const pos = (title) => { const e = ev(title); return [num(e, "left"), num(e, "width")]; };
const E = (id, a, b) => ({ id, title: id, start: "2026-03-03T" + a, end: "2026-03-03T" + b });
test("shows the week, starting on Monday", async () => {
  const { unmount } = start();
  expect(days()).toEqual(["Mon 2 Mar", "Tue 3 Mar", "Wed 4 Mar", "Thu 5 Mar", "Fri 6 Mar", "Sat 7 Mar", "Sun 8 Mar"]);
  await screen.findByText("Stand-up");
  expect(day("Mon 2 Mar").contains(ev("Interview"))).toBe(true);
  expect(day("Fri 6 Mar").contains(ev("Lunch"))).toBe(true);
  expect(ev("Planning")).toBeFalsy();
  unmount();
  start({ today: "2026-03-08" });
  expect(days()[0]).toBe("Mon 2 Mar");
});
test("places events by time", async () => {
  start();
  await screen.findByText("Stand-up");
  expect([num(ev("Lunch"), "top"), num(ev("Lunch"), "height")]).toEqual([50, 4.17]);
  expect(num(ev("Design review"), "top")).toBe(39.58);
  expect(ev("Design review")).toHaveTextContent("09:30 – 11:00");
});
test("overlapping events share the width, others get all of it", async () => {
  start();
  await screen.findByText("Stand-up");
  expect(pos("Stand-up")).toEqual([0, 100]);
  expect(pos("Design review")).toEqual([0, 50]);
  expect(pos("Interview")).toEqual([50, 50]);
  expect(pos("Dentist")).toEqual([0, 50]);
  expect(pos("Lunch")).toEqual([0, 100]);
});
test("uses as few lanes as possible, in order of the start", async () => {
  start({}, { events: [E("late", "12:00", "13:00"), E("c", "09:30", "10:30"), E("a", "09:00", "12:00"), E("b", "09:00", "09:20"), E("d", "10:00", "11:00")] });
  await waitFor(() => expect(ev("late")).toBeTruthy());
  expect(pos("a").map(Math.round)).toEqual([0, 33]);
  expect(pos("b").map(Math.round)).toEqual([33, 33]);
  expect(pos("c").map(Math.round)).toEqual([33, 33]);
  expect(pos("d").map(Math.round)).toEqual([67, 33]);
  expect(pos("late")).toEqual([0, 100]);
});
test("changes the week, over the end of a month", async () => {
  start();
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(days()[0]).toBe("Mon 9 Mar");
  expect(await screen.findByText("Planning")).toBeInTheDocument();
  expect(ev("Stand-up")).toBeFalsy();
  await user.click(screen.getByRole("button", { name: "Today" }));
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect([days()[0], days()[6]]).toEqual(["Mon 23 Feb", "Sun 1 Mar"]);
  expect(server.calls).toContain("2026-02-23");
});
test("a slow answer for another week never shows", async () => {
  start({}, { slowWeek: "2026-03-02", delay: 15 });
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByText("Planning");
  await act(() => sleep(200));
  expect(ev("Planning")).toBeTruthy();
  expect(ev("Stand-up")).toBeFalsy();
});`,
  solutions: [
    {
      label: "dates and lanes as plain functions",
      files: {
        "dates.js": `const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n) => String(n).padStart(2, "0");

const parse = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const format = (date) => \`\${date.getFullYear()}-\${pad(date.getMonth() + 1)}-\${pad(date.getDate())}\`;
const weekday = (date) => (date.getDay() + 6) % 7; // Monday is 0

export function addDays(iso, days) {
  const date = parse(iso);
  date.setDate(date.getDate() + days); // knows months and summer time
  return format(date);
}
export const mondayOf = (iso) => addDays(iso, -weekday(parse(iso)));
export function dayLabel(iso) {
  const date = parse(iso);
  return \`\${DAYS[weekday(date)]} \${date.getDate()} \${MONTHS[date.getMonth()]}\`;
}
/** "2026-03-02T09:30" -> 570 */
export const minutesOf = (time) => Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16));
`,
        "layoutDay.js": `/** Gives every event a lane, and the number of lanes in its group of overlapping events. */
export function layoutDay(events) {
  const placed = [];
  let group = [];
  let laneEnds = []; // when the last event of each lane ends

  function closeGroup() {
    for (const item of group) placed.push({ ...item, lanes: laneEnds.length });
    group = [];
    laneEnds = [];
  }

  const sorted = events.toSorted((a, b) => a.start.localeCompare(b.start) || b.end.localeCompare(a.end));
  for (const event of sorted) {
    if (laneEnds.every((end) => end <= event.start)) closeGroup();
    const free = laneEnds.findIndex((end) => end <= event.start);
    const lane = free === -1 ? laneEnds.length : free;
    laneEnds[lane] = event.end;
    group.push({ event, lane });
  }
  closeGroup();
  return placed;
}
`,
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchEvents } from "./api";
import { addDays, dayLabel, minutesOf, mondayOf } from "./dates";
import { layoutDay } from "./layoutDay";

const DAY = 24 * 60;

function Event({ event, lane, lanes }) {
  const start = minutesOf(event.start);
  const style = {
    top: \`\${(start / DAY) * 100}%\`,
    height: \`\${((minutesOf(event.end) - start) / DAY) * 100}%\`,
    left: \`\${(lane / lanes) * 100}%\`,
    width: \`\${100 / lanes}%\`,
  };
  return (
    <div data-testid="event" style={style} className="absolute overflow-hidden rounded border border-white bg-blue-600 px-1 text-xs text-white">
      <b>{event.title}</b>
      <div>{\`\${event.start.slice(11)} – \${event.end.slice(11)}\`}</div>
    </div>
  );
}

export default function App({ today = "2026-03-04" }) {
  const [monday, setMonday] = useState(mondayOf(today));
  const [loaded, setLoaded] = useState({ monday: null, events: [] });

  useEffect(() => {
    let ignore = false;
    fetchEvents(monday).then((events) => !ignore && setLoaded({ monday, events }));
    return () => {
      ignore = true;
    };
  }, [monday]);

  const events = loaded.monday === monday ? loaded.events : []; // never show another week's events
  return (
    <main className="p-4">
      <div className="mb-4 flex gap-2">
        <button onClick={() => setMonday(addDays(monday, -7))}>Previous</button>
        <button onClick={() => setMonday(mondayOf(today))}>Today</button>
        <button onClick={() => setMonday(addDays(monday, 7))}>Next</button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((date) => (
          <section key={date} aria-label={dayLabel(date)}>
            <h2 className={"text-center text-sm " + (date === today ? "font-bold text-blue-700" : "")}>{dayLabel(date)}</h2>
            <div className="relative h-[960px] border bg-slate-50">
              {layoutDay(events.filter((e) => e.start.startsWith(date))).map(({ event, lane, lanes }) => (
                <Event key={event.id} event={event} lane={lane} lanes={lanes} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
`,
      },
      note: `Events that cross midnight are left out here. Ask about them early: they become one piece per day.`,
    },
  ],
  traps: [
    {
      label: "the width is the number of events that touch this one",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchEvents } from "./api";
const iso = (d) => d.toISOString().slice(0, 10), add = (s, n) => iso(new Date(Date.parse(s + "T00:00Z") + n * 864e5));
const mon = (s) => add(s, -((new Date(s + "T00:00Z").getUTCDay() + 6) % 7));
const label = (s) => { const d = new Date(s + "T00:00Z"); return "Sun Mon Tue Wed Thu Fri Sat".split(" ")[d.getUTCDay()] + " " + d.getUTCDate() + " " + "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[d.getUTCMonth()]; };
const min = (t) => +t.slice(11, 13) * 60 + +t.slice(14);
export default function App({ today = "2026-03-04" }) {
  const [m, setM] = useState(mon(today)), [ev, setEv] = useState([]);
  useEffect(() => { let x = false; setEv([]); fetchEvents(m).then((e) => !x && setEv(e)); return () => { x = true; }; }, [m]);
  return (<><button onClick={() => setM(add(m, -7))}>Previous</button><button onClick={() => setM(mon(today))}>Today</button><button onClick={() => setM(add(m, 7))}>Next</button>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const d = add(m, i), l = ev.filter((e) => e.start.startsWith(d)).sort((a, b) => a.start.localeCompare(b.start)); return (<section key={d} aria-label={label(d)}>{l.map((e) => { const o = l.filter((x) => x.start < e.end && e.start < x.end); return <div key={e.id} data-testid="event" style={{ top: min(e.start) / 14.4 + "%", height: (min(e.end) - min(e.start)) / 14.4 + "%", width: 100 / o.length + "%", left: (o.indexOf(e) * 100) / o.length + "%" }}><b>{e.title}</b>{e.start.slice(11)} – {e.end.slice(11)}</div>; })}</section>); })}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> the overlap rule, stated before you code it. Counting the neighbours of each event looks right with two events and breaks with three. A pure <code>layoutDay</code> can be tested with a handful of times.`,
};
