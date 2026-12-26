import type { Examples } from "../types";

export const examples: Examples = {
  slices: {
    code: `// A Kanban board in one hour
// 0:00  questions: how many columns? one user? touch screens?
// 0:05  columns and cards from an array              <- works
// 0:15  drag a card to another column                <- works
// 0:30  add a card, save to localStorage             <- works
// 0:40  order within a column
// 0:50  buttons for the keyboard, then talk about undo`,
    norun: true,
  },
  lanes: `// The hard part of a calendar, without a calendar
function lanes(events) {
  const ends = []; // when the last event of each lane ends
  return events.map(([start, end]) => {
    const free = ends.findIndex((e) => e <= start);
    const lane = free === -1 ? ends.length : free;
    ends[lane] = end;
    return lane;
  });
}

const day = [[9, 12], [9, 10], [10, 11], [11, 13]];

export default function App() {
  return (
    <ul className="p-4 font-mono">
      {lanes(day).map((lane, i) => (
        <li key={i}>{day[i].join(" to ")}: lane {lane}</li>
      ))}
    </ul>
  );
}`,
};
