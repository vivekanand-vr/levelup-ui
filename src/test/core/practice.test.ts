import { describe, expect, it } from "vitest";
import type { CatalogEntry } from "@/core/catalog";
import { pickPractice } from "@/core/practice";
import { schedule } from "@/core/review";
import type { WorldSummary } from "@/worlds";

const world = { id: 1, title: "W", icon: "atom", tagline: "", challenges: [] } as WorldSummary;
const entry = (id: string): CatalogEntry => ({ world, challenge: { id, title: id, difficulty: 1 } });
const pool = ["a", "b", "c", "d"].map(entry);
const solved = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, { xp: 10, at: 0 }]));
const review = (due: string) => ({ ...schedule(undefined, 5, "2026-03-01", { runs: 1, hints: 0, revealed: false }), due });
const first = () => 0;

describe("pickPractice", () => {
  it("offers a due challenge before anything else, the most overdue first", () => {
    const reviews = { a: review("2026-03-09"), b: review("2026-03-05"), c: review("2026-03-30") };
    const pick = pickPractice(pool, solved("a", "b", "c"), reviews, "2026-03-10", first);
    expect(pick).toEqual({ entry: entry("b"), reason: "due" });
  });

  it("does not offer one that is not due yet", () => {
    const reviews = { a: review("2026-03-11") };
    expect(pickPractice(pool, solved("a"), reviews, "2026-03-10", first)?.reason).toBe("new");
  });

  it("then a challenge that is not solved yet", () => {
    const pick = pickPractice(pool, solved("a", "b"), { a: review("2026-04-01"), b: review("2026-04-01") }, "2026-03-10", first);
    expect(pick?.reason).toBe("new");
    expect(["c", "d"]).toContain(pick?.entry.challenge.id);
  });

  it("then any challenge, when everything is solved and nothing is due", () => {
    const all = solved("a", "b", "c", "d");
    const reviews = Object.fromEntries(["a", "b", "c", "d"].map((id) => [id, review("2026-04-01")]));
    expect(pickPractice(pool, all, reviews, "2026-03-10", first)?.reason).toBe("random");
  });

  it("ignores a due review whose world is locked (not in the pool)", () => {
    const reviews = { z: review("2026-03-01") };
    expect(pickPractice(pool, solved("z"), reviews, "2026-03-10", first)?.reason).toBe("new");
  });

  it("returns nothing for an empty pool", () => {
    expect(pickPractice([], {}, {}, "2026-03-10")).toBeUndefined();
  });
});
