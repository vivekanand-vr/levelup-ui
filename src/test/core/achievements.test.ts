import { describe, expect, it } from "vitest";
import type { WorldSummary } from "@/worlds";
import { badgesFor, newlyEarned, type Snapshot } from "@/core/achievements";
import { dayStr } from "@/core/progress";

const world = (id: number, difficulties: (1 | 2 | 3 | 4)[]): WorldSummary => ({
  id,
  title: `World ${id}`,
  icon: "atom",
  tagline: "",
  challenges: difficulties.map((difficulty, i) => ({ id: `w${id}-${i + 1}`, title: "", difficulty })),
});
const worlds = [world(0, [1, 1, 4]), world(1, [1, 2])];
const solve = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, { xp: 10, at: 0 }]));
const now = new Date(2026, 2, 10, 12);
const day = (offset: number) => dayStr(new Date(2026, 2, 10 + offset));
const snap = (over: Partial<Snapshot> = {}): Snapshot => ({
  solved: {},
  hints: {},
  revealed: {},
  days: [],
  speedruns: {},
  dailyDone: [],
  worlds,
  now,
  ...over,
});

describe("badges", () => {
  it("lists the rules and one badge per world, with unique ids", () => {
    const badges = badgesFor(worlds);
    expect(new Set(badges.map((b) => b.id)).size).toBe(badges.length);
    expect(badges.map((b) => b.id)).toEqual(expect.arrayContaining(["first-solve", "streak-7", "boss-no-hints", "world-0", "world-1"]));
    expect(badges.find((b) => b.id === "world-1")?.title).toBe("Finished World 1");
  });

  it("grants nothing to a new learner", () => {
    expect(newlyEarned(snap(), {})).toEqual([]);
  });

  it("grants First solve, and Finished World N when every challenge of it is solved", () => {
    expect(newlyEarned(snap({ solved: solve("w0-1") }), {})).toEqual(["first-solve"]);
    expect(newlyEarned(snap({ solved: solve("w1-1") }), {})).toEqual(["first-solve"]);
    expect(newlyEarned(snap({ solved: solve("w1-1", "w1-2") }), {})).toEqual(["first-solve", "world-1"]);
  });

  it("grants streak badges from the streak ending today or yesterday", () => {
    const days3 = [day(0), day(-1), day(-2)];
    expect(newlyEarned(snap({ days: days3 }), {})).toContain("streak-3");
    expect(newlyEarned(snap({ days: days3 }), {})).not.toContain("streak-7");
    const days7 = Array.from({ length: 7 }, (_, i) => day(-i));
    expect(newlyEarned(snap({ days: days7 }), {})).toEqual(expect.arrayContaining(["streak-3", "streak-7"]));
    expect(newlyEarned(snap({ days: [day(-3), day(-4), day(-5)] }), {})).not.toContain("streak-3"); // broken
  });

  it("grants Boss slayer only for a boss solved without a hint or the solution", () => {
    const solved = solve("w0-3");
    expect(newlyEarned(snap({ solved }), {})).toContain("boss-no-hints");
    expect(newlyEarned(snap({ solved, hints: { "w0-3": 1 } }), {})).not.toContain("boss-no-hints");
    expect(newlyEarned(snap({ solved, hints: { "w0-3": true } }), {})).not.toContain("boss-no-hints");
    expect(newlyEarned(snap({ solved, revealed: { "w0-3": true } }), {})).not.toContain("boss-no-hints");
    expect(newlyEarned(snap({ solved: solve("w0-1") }), {})).not.toContain("boss-no-hints");
  });

  it("counts daily challenges and speed runs", () => {
    expect(newlyEarned(snap({ dailyDone: [day(0)] }), {})).toContain("daily-first");
    expect(newlyEarned(snap({ speedruns: { "w0-1:js": { best: 1000, at: 1 } } }), {})).toContain("speedrun-first");
    const many = Object.fromEntries(["a", "b", "c", "d", "e"].map((id) => [`${id}:js`, { best: 1, at: 1 }]));
    expect(newlyEarned(snap({ speedruns: many }), {})).toContain("speedrun-five");
  });

  it("grants a badge once: already unlocked ones are not granted again", () => {
    const s = snap({ solved: solve("w1-1", "w1-2") });
    expect(newlyEarned(s, { "first-solve": 1 })).toEqual(["world-1"]);
    expect(newlyEarned(s, { "first-solve": 1, "world-1": 2 })).toEqual([]);
  });
});
