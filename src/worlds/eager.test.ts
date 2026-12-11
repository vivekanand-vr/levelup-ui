import { describe, expect, it } from "vitest";

// The app must never import the eager registry (all.ts): it would put every lesson, challenge and solution into
// the first download. Only tests and tools (outside src/) may.
const files = import.meta.glob<string>(["/src/**/*.{ts,tsx}", "!/src/**/*.test.{ts,tsx}", "!/src/worlds/**"], {
  query: "?raw",
  import: "default",
  eager: true,
});

describe("bundle size guard", () => {
  it("no app file imports worlds/all", () => {
    const offenders = Object.entries(files)
      .filter(([, source]) => /from\s+["'][^"']*worlds\/all["']/.test(source))
      .map(([file]) => file);
    expect(offenders).toEqual([]);
  });

  it("no app file imports a world's folder directly (use loadWorld)", () => {
    const offenders = Object.entries(files)
      .filter(([, source]) => /from\s+["'][^"']*worlds\/w\d+-/.test(source))
      .map(([file]) => file);
    expect(offenders).toEqual([]);
  });
});
