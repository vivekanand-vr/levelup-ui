import { describe, expect, it } from "vitest";
import { WORLDS, type WorldSummary } from "@/worlds";
import { groupIntoActs, journey } from "@/features/map/journey";

const solveAll = (worlds: readonly WorldSummary[]) =>
  Object.fromEntries(worlds.flatMap((w) => w.challenges.map((c) => [c.id, { xp: 10, at: 0 }])));

describe("journey", () => {
  const required = WORLDS.filter((w) => !w.optional);

  it("starts in the first world, and is not complete", () => {
    const path = journey(WORLDS, {}, false);
    expect(path.current).toBe(WORLDS[0]);
    expect(path.fresh).toBe(true);
    expect(path.complete).toBe(false);
  });

  it("continues in the next required world, skipping optional ones", () => {
    const before = required.findIndex((w) => w.id === 14);
    const solved = solveAll(required.slice(0, before));
    const path = journey(WORLDS, solved, false);
    expect(path.current.id).toBe(14);
    expect(path.current.optional).toBeFalsy();
  });

  it("is complete when every required world is cleared, even if optional worlds are not", () => {
    const path = journey(WORLDS, solveAll(required), false);
    expect(path.complete).toBe(true);
    expect(path.current).toBe(required[required.length - 1]);
    for (const w of WORLDS.filter((x) => x.optional)) expect(path.status(w)).not.toBe("cleared");
  });

  it("is not complete while one required world is missing a challenge", () => {
    const solved = solveAll(required);
    const last = required[required.length - 1];
    delete solved[last.challenges[0].id];
    expect(journey(WORLDS, solved, false).complete).toBe(false);
  });

  it("names the gate of each world, and how many solves it still needs", () => {
    const path = journey(WORLDS, {}, false);
    const w1 = WORLDS[1];
    expect(path.gate(WORLDS[0])).toBeUndefined();
    expect(path.gate(w1)).toBe(WORLDS[0]);
    expect(path.toUnlock(w1)).toBe(Math.ceil(WORLDS[0].challenges.length * 0.6));
    expect(path.toUnlock(WORLDS[0])).toBe(0);
  });
});

describe("acts", () => {
  it("places every world in exactly one act, in map order", () => {
    const acts = groupIntoActs(WORLDS);
    const ids = acts.flatMap((a) => a.worlds.map((w) => w.id));
    expect([...ids].sort((a, b) => a - b)).toEqual(WORLDS.map((w) => w.id).sort((a, b) => a - b));
    expect(acts.some((a) => a.title === "Side quests")).toBe(false); // no world is left over
  });

  it("puts the optional worlds before Redux Toolkit in the same act", () => {
    const ecosystem = groupIntoActs(WORLDS).find((a) => a.title === "Ecosystem");
    const ids = ecosystem?.worlds.map((w) => w.id) ?? [];
    expect(ids.indexOf(21)).toBeLessThan(ids.indexOf(14));
  });
});
