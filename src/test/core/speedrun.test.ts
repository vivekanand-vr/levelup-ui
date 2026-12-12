import { describe, expect, it } from "vitest";
import { formatTime, speedrunKey, withTime } from "@/core/speedrun";

describe("speed runs", () => {
  it("keeps a record per challenge and per mode", () => {
    expect(speedrunKey("w4-03", "js")).toBe("w4-03:js");
    expect(speedrunKey("w4-03", "ts")).not.toBe(speedrunKey("w4-03", "js"));
  });

  it("formats times as minutes and seconds", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(59_999)).toBe("0:59");
    expect(formatTime(83_000)).toBe("1:23");
    expect(formatTime(3_725_000)).toBe("1:02:05");
    expect(formatTime(-5)).toBe("0:00");
  });

  it("the first time is the best; only a faster one replaces it", () => {
    const first = withTime(undefined, 90_000, 1);
    expect(first).toEqual({ record: { best: 90_000, at: 1 }, improved: true });
    expect(withTime(first.record, 120_000, 2)).toEqual({ record: { best: 90_000, at: 1 }, improved: false });
    expect(withTime(first.record, 90_000, 3).improved).toBe(false);
    expect(withTime(first.record, 60_000, 4)).toEqual({ record: { best: 60_000, at: 4 }, improved: true });
  });
});
