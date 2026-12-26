import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w29-01",
  title: "Star rating in a form",
  difficulty: 2,
  companies: ["Airbnb", "Amazon"],
  prompt: `<p>Guests rate a stay. Write <code>StarRating</code> in <code>StarRating.jsx</code> with the props <code>name</code> and <code>label</code>. Its value must reach the server through a <b>normal HTML form</b>, so the app reads it with <code>FormData</code>.</p>
<ul>
<li>A group (<code>&lt;fieldset&gt;</code> with a <code>&lt;legend&gt;</code>) named by <code>label</code>, with five radio buttons named <b>1 star</b>, <b>2 stars</b> … <b>5 stars</b>, values 1 to 5.</li>
<li>Each radio is inside its own <code>&lt;label&gt;</code>. That label has <code>data-filled="true"</code> when its star is filled, otherwise <code>"false"</code>.</li>
<li>Choosing a star fills it and every star before it. Hovering previews the rating; when the pointer leaves, the chosen rating comes back.</li>
<li>Two ratings on one page are independent. <code>App</code> is done: it shows <b>Saved: cleanliness 4, location 5</b> after submitting.</li>
</ul>`,
  hint: [
    `Radio buttons already do most of this: one choice per <code>name</code>, arrow keys, and form submission. Hide them visually with <code>sr-only</code>, not with <code>hidden</code>.`,
    `Keep two pieces of state: the chosen value and the hovered value (or 0). A star is filled when <code>star &lt;= (hovered || chosen)</code>.`,
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import StarRating from "./StarRating";

export default function App() {
  const [saved, setSaved] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    setSaved(Object.fromEntries(new FormData(e.target)));
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-4 p-6">
      <StarRating name="cleanliness" label="Cleanliness" />
      <StarRating name="location" label="Location" />
      <button className="rounded-lg bg-rose-600 px-4 py-2 font-medium text-white">Submit review</button>
      {saved && (
        <p role="status">
          Saved: cleanliness {saved.cleanliness ?? "none"}, location {saved.location ?? "none"}
        </p>
      )}
    </form>
  );
}
`,
    "StarRating.jsx": `export default function StarRating({ name, label }) {
  // TODO: five radio buttons that look like stars
  return <p>{label}: ★★★★★</p>;
}
`,
  },
  tests: `
import StarRating from "./StarRating";
const star = (group, n) => within(screen.getByRole("group", { name: group })).getByRole("radio", { name: n === 1 ? "1 star" : n + " stars" });
const filled = (group) => [1, 2, 3, 4, 5].filter((n) => star(group, n).closest("label").dataset.filled === "true").length;
test("shows five empty stars per rating", () => {
  render(<App />);
  expect(within(screen.getByRole("group", { name: "Cleanliness" })).getAllByRole("radio")).toHaveLength(5);
  expect(filled("Cleanliness")).toBe(0);
});
test("choosing a star fills it and the ones before it", async () => {
  render(<App />);
  await user.click(star("Cleanliness", 4));
  await user.unhover(star("Cleanliness", 4));
  expect(filled("Cleanliness")).toBe(4);
  expect(filled("Location")).toBe(0);
});
test("hovering previews, leaving restores the choice", async () => {
  render(<App />);
  await user.click(star("Location", 2));
  await user.hover(star("Location", 5));
  expect(filled("Location")).toBe(5);
  await user.unhover(star("Location", 5));
  expect(filled("Location")).toBe(2);
});
test("both values are submitted with the form", async () => {
  render(<App />);
  await user.click(star("Cleanliness", 4));
  await user.click(star("Location", 5));
  await user.click(screen.getByRole("button", { name: "Submit review" }));
  expect(screen.getByRole("status")).toHaveTextContent("Saved: cleanliness 4, location 5");
});`,
  followUps: [
    {
      title: "Controlled and uncontrolled",
      prompt: `<p>Another team keeps the rating in their own state. Support <code>value</code> and <code>onChange(number)</code> as well as <code>defaultValue</code>. When <code>value</code> is given, the parent decides: a click calls <code>onChange</code>, and the stars change only if <code>value</code> does.</p>`,
      tests: `
test("defaultValue is the starting rating", () => {
  render(<StarRating name="a" label="A" defaultValue={3} />);
  expect(filled("A")).toBe(3);
  expect(star("A", 3)).toBeChecked();
});
test("with value, the parent decides", async () => {
  const onChange = fn();
  const { rerender } = render(<StarRating name="a" label="A" value={2} onChange={onChange} />);
  await user.click(star("A", 4));
  await user.unhover(star("A", 4));
  expect(onChange).toHaveBeenCalledWith(4);
  expect(filled("A")).toBe(2);
  rerender(<StarRating name="a" label="A" value={4} onChange={onChange} />);
  expect(filled("A")).toBe(4);
});`,
    },
  ],
  solutions: [
    {
      label: "radio buttons underneath",
      files: {
        "StarRating.jsx": `import { useState } from "react";

const STARS = [1, 2, 3, 4, 5];

export default function StarRating({ name, label, value, defaultValue = 0, onChange }) {
  const [own, setOwn] = useState(defaultValue);
  const [hovered, setHovered] = useState(0);
  const chosen = value ?? own; // controlled when the parent passes a value

  function choose(star) {
    if (value === undefined) setOwn(star);
    onChange?.(star);
  }

  return (
    <fieldset onMouseLeave={() => setHovered(0)}>
      <legend className="font-medium">{label}</legend>
      <div className="flex">
        {STARS.map((star) => {
          const filled = star <= (hovered || chosen);
          return (
            <label
              key={star}
              data-filled={filled}
              onMouseEnter={() => setHovered(star)}
              className={
                "cursor-pointer px-0.5 text-3xl has-focus-visible:outline-2 " + (filled ? "text-amber-400" : "text-slate-300")
              }
            >
              <input
                type="radio"
                name={name}
                value={star}
                checked={chosen === star}
                onChange={() => choose(star)}
                className="sr-only"
              />
              <span className="sr-only">{star === 1 ? "1 star" : \`\${star} stars\`}</span>
              <span aria-hidden="true">★</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
`,
      },
      note: `The browser does the form submission, the arrow keys and the "one of five" rule. Five <code>&lt;button&gt;</code>s would need a hidden input, key handling and ARIA to get the same.`,
    },
  ],
  traps: [
    {
      label: "both ratings share one name",
      files: {
        "StarRating.jsx": `import { useState } from "react";
export default function StarRating({ label }) {
  const [chosen, setChosen] = useState(0);
  const [hovered, setHovered] = useState(0);
  return (
    <fieldset onMouseLeave={() => setHovered(0)}>
      <legend>{label}</legend>
      {[1, 2, 3, 4, 5].map((s) => (
        <label key={s} data-filled={s <= (hovered || chosen)} onMouseEnter={() => setHovered(s)}>
          <input type="radio" value={s} checked={chosen === s} onChange={() => setChosen(s)} />
          {s === 1 ? "1 star" : s + " stars"}
        </label>
      ))}
    </fieldset>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> did you reach for form controls before writing event handlers, do two instances stay independent, and can you explain when a component should be controlled.`,
};
