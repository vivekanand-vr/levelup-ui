import { describe, expect, it } from "vitest";
import { WORLDS, type WorldSummary } from "@/worlds";
import { TOTAL_XP } from "@/core/catalog";
import { XP_BY_DIFFICULTY } from "@/core/constants";
import { dayStr, gateOf, hintCount, isWorldUnlocked, rankFor, solvedIn, streak, xpForSolve, xpTotal } from "@/core/progress";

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

describe("optional worlds", () => {
  const world = (id: number, challenges: number, optional?: boolean): WorldSummary => ({
    id,
    title: `World ${id}`,
    icon: "atom",
    tagline: "",
    optional,
    challenges: Array.from({ length: challenges }, (_, i) => ({ id: `w${id}-${i + 1}`, title: "", difficulty: 1 as const })),
  });
  const solvedOf = (w: WorldSummary, n: number) => Object.fromEntries(w.challenges.slice(0, n).map((c) => [c.id, { xp: 10, at: 0 }]));

  // World 14 used to follow World 13 directly; three optional worlds now sit between them
  const [w13, o1, o2, w14] = [world(13, 5), world(21, 5, true), world(22, 5, true), world(14, 5)];
  const chain = [w13, o1, o2, w14];

  it("gates an optional world by the previous required world", () => {
    expect(gateOf(chain, o1)).toBe(w13);
    expect(gateOf(chain, o2)).toBe(w13);
    expect(isWorldUnlocked(chain, o2, solvedOf(w13, 2), false)).toBe(false);
    expect(isWorldUnlocked(chain, o2, solvedOf(w13, 3), false)).toBe(true);
  });

  it("gates the next required world by the last required one, not by an optional one", () => {
    expect(gateOf(chain, w14)).toBe(w13);
    expect(isWorldUnlocked(chain, w14, solvedOf(w13, 3), false)).toBe(true);
    expect(isWorldUnlocked(chain, w14, { ...solvedOf(o1, 5), ...solvedOf(o2, 5) }, false)).toBe(false);
  });
});

describe("an old save", () => {
  // Saved before the optional worlds, the Next.js worlds and the capstone existed: only the first 14 worlds, 60% each
  const required = WORLDS.filter((w) => !w.optional);
  const oldWorlds = required.filter((w) => w.id <= 13);
  const oldSave = Object.fromEntries(
    oldWorlds.flatMap((w) => w.challenges.slice(0, Math.ceil(w.challenges.length * 0.6)).map((c) => [c.id, { xp: 10, at: 0 }])),
  );

  it("still opens every world it opened before, and the worlds added since open the same way", () => {
    for (const w of oldWorlds) expect(isWorldUnlocked(WORLDS, w, oldSave, false), `world ${w.id}`).toBe(true);
    // World 14 (Redux Toolkit) follows World 13, so the old save opens it; World 15 needs 60% of it
    const w14 = WORLDS.find((w) => w.id === 14);
    const w15 = WORLDS.find((w) => w.id === 15);
    expect(w14 && isWorldUnlocked(WORLDS, w14, oldSave, false)).toBe(true);
    expect(w15 && isWorldUnlocked(WORLDS, w15, oldSave, false)).toBe(false);
    // an optional world opens like the required world after it: those up to World 13 are open, those deeper in the course are not yet
    for (const w of WORLDS.filter((x) => x.optional)) {
      expect(isWorldUnlocked(WORLDS, w, oldSave, false), `optional world ${w.id}`).toBe((w.order ?? w.id) < 14);
    }
  });

  it("keeps the old save's solved challenges, which all still exist", () => {
    const ids = new Set(WORLDS.flatMap((w) => w.challenges.map((c) => c.id)));
    for (const id of Object.keys(oldSave)) expect(ids.has(id), id).toBe(true);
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
