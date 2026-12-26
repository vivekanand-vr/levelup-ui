import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w30-06",
  title: "Carousel with a duration per slide",
  difficulty: 3,
  companies: ["Airbnb", "Amazon", "Microsoft", "Dropbox", "Razorpay"],
  prompt: `<p>Write <code>Carousel</code> in <code>Carousel.jsx</code>. It takes <code>slides</code>: <code>{ id, src, alt, durationMs }</code>. Each slide has its <b>own</b> duration.</p>
<ul>
<li>Show one image at a time and the text <b>1 / 3</b>.</li>
<li>After a slide's duration the next one appears. The carousel <b>stops on the last slide</b>.</li>
<li>Buttons <b>Previous slide</b> and <b>Next slide</b> are disabled at the ends. After using them, the new slide gets its full duration.</li>
</ul>`,
  hint: [
    `Use a timeout per slide, not an interval: an effect on the index that starts <code>setTimeout</code> with that slide's duration.`,
  ],
  files: {
    "App.jsx": `import Carousel from "./Carousel";

const picture = (color) => "data:image/svg+xml," + encodeURIComponent(\`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="\${color}"/></svg>\`);

const SLIDES = [
  { id: "a", src: picture("#0f766e"), alt: "Green hills", durationMs: 4000 },
  { id: "b", src: picture("#b45309"), alt: "Desert at noon", durationMs: 2000 },
  { id: "c", src: picture("#1d4ed8"), alt: "Open sea", durationMs: 3000 },
];

export default function App() {
  return (
    <main className="mx-auto max-w-md p-6">
      <Carousel slides={SLIDES} />
    </main>
  );
}
`,
    "Carousel.jsx": `export default function Carousel({ slides }) {
  // TODO
  return <img src={slides[0].src} alt={slides[0].alt} />;
}
`,
  },
  tests: `
import Carousel from "./Carousel";
const slides = (...durations) => durations.map((durationMs, i) => ({ id: "s" + i, src: "data:," + i, alt: "Slide " + (i + 1), durationMs }));
const shown = () => screen.getAllByRole("img").map((i) => i.getAttribute("alt"));
const next = () => screen.getByRole("button", { name: "Next slide" });
const previous = () => screen.getByRole("button", { name: "Previous slide" });
test("shows one slide and its position", () => {
  render(<App />);
  expect(shown()).toEqual(["Green hills"]);
  expect(screen.getByText("1 / 3")).toBeInTheDocument();
  expect(previous()).toBeDisabled();
});
test("each slide stays for its own duration", async () => {
  render(<Carousel slides={slides(40, 5000, 40)} />);
  await waitFor(() => expect(shown()).toEqual(["Slide 2"]));
  await act(() => sleep(200));
  expect(shown()).toEqual(["Slide 2"]);
});
test("stops on the last slide", async () => {
  render(<Carousel slides={slides(30, 30, 30)} />);
  await waitFor(() => expect(shown()).toEqual(["Slide 3"]));
  await act(() => sleep(150));
  expect(shown()).toEqual(["Slide 3"]);
  expect(next()).toBeDisabled();
});
test("the buttons work, and the new slide gets its full time", async () => {
  render(<Carousel slides={slides(300, 300, 5000)} />);
  await act(() => sleep(200));
  fireEvent.click(next());
  expect(shown()).toEqual(["Slide 2"]);
  await act(() => sleep(180));
  expect(shown()).toEqual(["Slide 2"]);
  fireEvent.click(previous());
  expect(shown()).toEqual(["Slide 1"]);
});`,
  followUps: [
    {
      title: "Show the time left",
      prompt: `<p>Show the seconds left on the current slide, rounded up, in an element with <code>role="timer"</code>: <b>4s</b>, <b>3s</b> … The last slide has no timer. Add <b>Pause</b> / <b>Play</b>: pausing holds the time that is left.</p>`,
      tests: `
test("shows the seconds left, but not on the last slide", async () => {
  render(<Carousel slides={slides(2400, 5000)} />);
  expect(screen.getByRole("timer")).toHaveTextContent("3s");
  await waitFor(() => expect(screen.getByRole("timer")).toHaveTextContent("2s"));
  fireEvent.click(next());
  expect(screen.queryByRole("timer")).toBeNull();
});
test("Pause holds the time left, Play continues", async () => {
  render(<Carousel slides={slides(400, 5000)} />);
  await act(() => sleep(150));
  fireEvent.click(screen.getByRole("button", { name: "Pause" }));
  await act(() => sleep(500));
  expect(shown()).toEqual(["Slide 1"]);
  const start = Date.now();
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  await waitFor(() => expect(shown()).toEqual(["Slide 2"]), { interval: 10 });
  expect(Date.now() - start).toBeLessThan(380);
});`,
    },
  ],
  solutions: [
    {
      label: "one countdown drives the slides",
      files: {
        "Carousel.jsx": `import { useEffect, useState } from "react";

const TICK = 50;

export default function Carousel({ slides }) {
  // The slide and its remaining time change together, so they are one piece of state
  const [{ index, left }, setCurrent] = useState({ index: 0, left: slides[0].durationMs });
  const [paused, setPaused] = useState(false);
  const isLast = index === slides.length - 1;
  const slide = slides[index];

  const goTo = (i) => setCurrent({ index: i, left: slides[i].durationMs });

  useEffect(() => {
    if (paused || isLast) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const passed = now - last;
      last = now;
      setCurrent((prev) => {
        if (prev.index !== index) return prev;
        if (prev.left > passed) return { ...prev, left: prev.left - passed };
        return { index: index + 1, left: slides[index + 1].durationMs };
      });
    }, TICK);
    return () => clearInterval(id);
  }, [index, isLast, paused, slides]);

  return (
    <section aria-label="Carousel" className="space-y-3">
      <img src={slide.src} alt={slide.alt} className="aspect-video w-full rounded-xl object-cover" />
      <div className="flex items-center justify-between">
        <button aria-label="Previous slide" disabled={index === 0} onClick={() => goTo(index - 1)} className="px-3 disabled:opacity-30">
          ←
        </button>
        <span>{\`\${index + 1} / \${slides.length}\`}</span>
        {!isLast && (
          <>
            <span role="timer" className="tabular-nums">
              {Math.ceil(left / 1000)}s
            </span>
            <button onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
          </>
        )}
        <button aria-label="Next slide" disabled={isLast} onClick={() => goTo(index + 1)} className="px-3 disabled:opacity-30">
          →
        </button>
      </div>
    </section>
  );
}
`,
      },
      note: `Without the countdown, a single <code>setTimeout</code> per slide is simpler and better. The follow-up is why this version counts what is left.`,
    },
  ],
  traps: [
    {
      label: "one interval for every slide",
      files: {
        "Carousel.jsx": `import { useEffect, useState } from "react";
export default function Carousel({ slides }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => Math.min(n + 1, slides.length - 1)), slides[0].durationMs);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      <img src={slides[i].src} alt={slides[i].alt} />
      <span>{i + 1 + " / " + slides.length}</span>
      <button aria-label="Previous slide" disabled={!i} onClick={() => setI(i - 1)} />
      <button aria-label="Next slide" disabled={i === slides.length - 1} onClick={() => setI(i + 1)} />
    </>
  );
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> timers inside <code>useEffect</code> with a cleanup. A candidate's tip calls the countdown the hard part: the slide and its time must change in the same update.`,
};
