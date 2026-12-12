import { describe, expect, it } from "vitest";
import { addDays, daysBetween, dueIds, isDue, qualityOf, replayQuality, schedule, seedReviews, MIN_EASE, type ReviewData } from "@/core/review";

const clean = { runs: 1, hints: 0, revealed: false };
const T = "2026-03-10";

describe("quality", () => {
  it("rates a first-try solve 5, more runs 4 then 3, hints 3 or 2, a shown solution 1", () => {
    expect(qualityOf(clean)).toBe(5);
    expect(qualityOf({ ...clean, runs: 3 })).toBe(4);
    expect(qualityOf({ ...clean, runs: 6 })).toBe(3);
    expect(qualityOf({ ...clean, hints: 1 })).toBe(3);
    expect(qualityOf({ ...clean, hints: 3 })).toBe(2);
    expect(qualityOf({ ...clean, hints: 3, revealed: true })).toBe(1);
  });

  it("rates a replay by runs alone", () => {
    expect([replayQuality(1), replayQuality(3), replayQuality(9)]).toEqual([5, 4, 3]);
  });
});

describe("dates", () => {
  it("adds days across months, years and daylight saving changes", () => {
    expect(addDays("2026-01-30", 3)).toBe("2026-02-02");
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-03-28", 2)).toBe("2026-03-30"); // the EU clocks change on 2026-03-29
    expect(addDays("2026-03-10", 0)).toBe("2026-03-10");
  });

  it("counts whole days between days", () => {
    expect(daysBetween("2026-03-10", "2026-03-13")).toBe(3);
    expect(daysBetween("2026-03-13", "2026-03-10")).toBe(-3);
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
  });
});

describe("schedule", () => {
  it("brings a challenge solved with a hint back sooner than one solved cleanly", () => {
    const cleanly = schedule(undefined, qualityOf(clean), T, clean);
    const withHint = schedule(undefined, qualityOf({ ...clean, hints: 1 }), T, { ...clean, hints: 1 });
    const shown = schedule(undefined, qualityOf({ ...clean, revealed: true }), T, { ...clean, revealed: true });
    expect(cleanly.interval).toBe(3);
    expect(withHint.interval).toBe(1);
    expect(shown.interval).toBe(1);
    expect(withHint.due < cleanly.due).toBe(true);
    expect(cleanly.due).toBe("2026-03-13");
  });

  it("grows the interval with each good review: 3, 6, then by the ease factor", () => {
    let r: ReviewData = schedule(undefined, 5, T, clean);
    expect(r.interval).toBe(3);
    r = schedule(r, 5, r.due, clean);
    expect(r.interval).toBe(6);
    expect(r.reps).toBe(2);
    const third = schedule(r, 5, r.due, clean);
    expect(third.interval).toBe(Math.round(6 * third.ease));
    expect(third.interval).toBeGreaterThan(14);
  });

  it("starts over after a bad review, and makes later intervals shorter by lowering the ease", () => {
    let r = schedule(undefined, 5, T, clean);
    r = schedule(r, 5, r.due, clean);
    const lapsed = schedule(r, 2, r.due, { ...clean, hints: 3 });
    expect(lapsed.reps).toBe(0);
    expect(lapsed.interval).toBe(1);
    expect(lapsed.ease).toBeLessThan(r.ease);
    const steady = schedule(r, 5, r.due, clean);
    const wobbly = schedule(r, 3, r.due, clean);
    expect(wobbly.ease).toBeLessThan(steady.ease);
  });

  it("never lets the ease fall below the minimum", () => {
    let r: ReviewData | undefined;
    for (let i = 0; i < 20; i++) r = schedule(r, 1, T, clean);
    expect(r?.ease).toBe(MIN_EASE);
  });

  it("remembers what happened, and when", () => {
    const r = schedule(undefined, 3, T, { runs: 4, hints: 1, revealed: false });
    expect(r).toMatchObject({ last: T, runs: 4, hints: 1, revealed: false });
  });
});

describe("due", () => {
  const review = (due: string): ReviewData => ({ reps: 1, ease: 2.5, interval: 3, last: "2026-03-01", due, runs: 1, hints: 0, revealed: false });
  const solved = { a: { xp: 10, at: 0 }, b: { xp: 10, at: 0 }, c: { xp: 10, at: 0 } };

  it("is due on the due day and after, not before", () => {
    expect(isDue(review("2026-03-10"), "2026-03-09")).toBe(false);
    expect(isDue(review("2026-03-10"), "2026-03-10")).toBe(true);
    expect(isDue(review("2026-03-10"), "2026-03-20")).toBe(true);
  });

  it("lists due challenges, most overdue first, only for solved ones", () => {
    const reviews = { a: review("2026-03-09"), b: review("2026-03-05"), c: review("2026-03-20"), gone: review("2026-03-01") };
    expect(dueIds(reviews, solved, "2026-03-10")).toEqual(["b", "a"]);
  });
});

describe("loading an old save", () => {
  const at = new Date(2026, 2, 1, 15).getTime();

  it("gives solved challenges without a review a schedule from the day they were solved", () => {
    const reviews = seedReviews({ clean: { xp: 10, at }, hinted: { xp: 5, at } }, { hinted: 1 }, {}, {});
    expect(reviews.clean.last).toBe("2026-03-01");
    expect(reviews.clean.due).toBe("2026-03-04");
    expect(reviews.hinted.due).toBe("2026-03-02");
    expect(reviews.hinted.hints).toBe(1);
  });

  it("reads the old boolean hint format, and a shown solution", () => {
    const reviews = seedReviews({ a: { xp: 0, at }, b: { xp: 0, at } }, { a: true }, { b: true }, {});
    expect(reviews.a.hints).toBe(1);
    expect(reviews.b.revealed).toBe(true);
    expect(reviews.b.interval).toBe(1);
  });

  it("keeps the reviews it already has, and does not depend on today's date", () => {
    const existing = { a: schedule(undefined, 5, T, clean) };
    const out = seedReviews({ a: { xp: 10, at }, b: { xp: 10, at } }, {}, {}, existing);
    expect(out.a).toBe(existing.a);
    expect(seedReviews({ b: { xp: 10, at } }, {}, {}, {})).toEqual(seedReviews({ b: { xp: 10, at } }, {}, {}, {}));
  });

  it("an empty save stays empty", () => {
    expect(seedReviews({}, {}, {}, {})).toEqual({});
  });
});
