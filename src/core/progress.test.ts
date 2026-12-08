import { describe, expect, it } from "vitest";
import { WORLDS } from "@/worlds";
import { TOTAL_XP } from "./catalog";
import { XP_BY_DIFFICULTY } from "./constants";
import { dayStr, hintCount, isWorldUnlocked, rankFor, solvedIn, streak, xpForSolve, xpTotal } from "./progress";

const solveAll = (n: number, world = WORLDS[0]) =>
  Object.fromEntries(world.challenges.slice(0, n).map((c) => [c.id, { xp: XP_BY_DIFFICULTY[c.difficulty], at: 0 }]));

describe("xp", () => {
  it("awards full XP, half with a hint, none when the solution was revealed", () => {
    expect(xpForSolve(3, false, undefined)).toBe(35);
    expect(xpForSolve(3, false, 1)).toBe(17);
    expect(xpForSolve(3, false, true)).toBe(17);
    expect(xpForSolve(3, true, 2)).toBe(0);
  });

  it("adds up solved XP", () => {
    expect(xpTotal({ a: { xp: 10, at: 0 }, b: { xp: 20, at: 0 } })).toBe(30);
    expect(xpTotal({})).toBe(0);
  });

  it("reads old (boolean) and new (count) hint saves", () => {
    expect(hintCount(undefined)).toBe(0);
    expect(hintCount(true)).toBe(1);
    expect(hintCount(3)).toBe(3);
  });
});

describe("world unlocking", () => {
  const [w0, w1] = WORLDS;

  it("always opens the first world", () => {
    expect(isWorldUnlocked(WORLDS, w0, {}, false)).toBe(true);
  });

  it("opens the next world after 60% of the previous one", () => {
    const need = Math.ceil(w0.challenges.length * 0.6);
    expect(isWorldUnlocked(WORLDS, w1, solveAll(need - 1), false)).toBe(false);
    expect(isWorldUnlocked(WORLDS, w1, solveAll(need), false)).toBe(true);
    expect(solvedIn(w0, solveAll(need))).toBe(need);
  });

  it("opens everything with unlock-all", () => {
    expect(isWorldUnlocked(WORLDS, WORLDS[WORLDS.length - 1], {}, true)).toBe(true);
  });
});

describe("streak", () => {
  const now = new Date(2026, 5, 10, 12);
  const day = (offset: number) => dayStr(new Date(2026, 5, 10 + offset));

  it("counts consecutive days ending today", () => {
    expect(streak([day(0), day(-1), day(-2)], now)).toBe(3);
  });

  it("keeps the streak alive until the end of the day after the last solve", () => {
    expect(streak([day(-1), day(-2)], now)).toBe(2);
  });

  it("breaks after a missed day", () => {
    expect(streak([day(-2), day(-3)], now)).toBe(0);
    expect(streak([day(0), day(-2)], now)).toBe(1);
  });
});

describe("ranks", () => {
  it("starts as Rookie and ends as React Architect", () => {
    expect(rankFor(0, TOTAL_XP).name).toBe("Rookie");
    const top = rankFor(TOTAL_XP, TOTAL_XP);
    expect(top.name).toBe("React Architect");
    expect(top.isTop).toBe(true);
    expect(top.toNext).toBeNull();
  });

  it("reports XP to the next rank", () => {
    const r = rankFor(1, TOTAL_XP);
    expect(r.name).toBe("Rookie");
    expect(r.toNext).toBeGreaterThan(0);
    expect(r.fraction).toBeGreaterThan(0);
  });
});
