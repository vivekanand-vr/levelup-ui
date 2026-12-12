import { describe, expect, it } from "vitest";
import { dayStr } from "@/core/progress";
import { hash, pickDaily } from "@/core/daily";

const ids = Array.from({ length: 50 }, (_, i) => `w1-${i + 1}`);

describe("pickDaily", () => {
  it("gives the same challenge for the same day, every time", () => {
    expect(pickDaily("2026-03-10", ids)).toBe(pickDaily("2026-03-10", ids));
    expect(hash("2026-03-10")).toBe(hash("2026-03-10"));
  });

  it("changes with the day (not the same challenge for a month)", () => {
    const picks = new Set(Array.from({ length: 30 }, (_, i) => pickDaily(dayStr(new Date(2026, 2, 1 + i)), ids)));
    expect(picks.size).toBeGreaterThan(15);
  });

  it("changes at local midnight: the day string is the local date", () => {
    const beforeMidnight = new Date(2026, 2, 10, 23, 59, 59);
    const afterMidnight = new Date(2026, 2, 11, 0, 0, 1);
    expect(dayStr(beforeMidnight)).toBe("2026-03-10");
    expect(dayStr(afterMidnight)).toBe("2026-03-11");
    expect(pickDaily(dayStr(beforeMidnight), ids)).not.toBe(pickDaily(dayStr(afterMidnight), ids));
  });

  it("stays inside the pool, and returns nothing for an empty one", () => {
    for (let d = 1; d <= 28; d++) expect(ids).toContain(pickDaily(`2026-02-${String(d).padStart(2, "0")}`, ids));
    expect(pickDaily("2026-03-10", [])).toBeUndefined();
  });

  it("pins known values, so a change to the hash is noticed (it would change everyone's daily challenge)", () => {
    expect(hash("2026-03-10")).toBe(2815780391);
    expect(pickDaily("2026-03-10", ids)).toBe(ids[2815780391 % 50]);
  });
});
