import { describe, expect, it } from "vitest";
import type { Challenge } from "@/worlds";
import { draftKey, entryOf, solutionFiles, starterFiles, testNames, toTs } from "@/core/files";

const challenge: Challenge = {
  id: "w9-01",
  title: "Demo",
  difficulty: 1,
  prompt: "",
  files: { "App.jsx": "app", "util.js": "util" },
  tsFiles: { "App.tsx": "typed app" },
  tests: `test("renders", () => {});\ntest('says "hi"', () => {});\ntest(\`uses a template\`, () => {});`,
  solutions: [
    { files: { "util.js": "fixed" }, ts: undefined },
    { files: { "App.jsx": "x" }, ts: { "App.tsx": "typed x" } },
  ],
};

describe("file naming", () => {
  it("renames .jsx / .js for TypeScript mode", () => {
    expect(toTs("A.jsx")).toBe("A.tsx");
    expect(toTs("hooks.js")).toBe("hooks.ts");
    expect(toTs("style.css")).toBe("style.css");
  });

  it("picks the entry file per mode", () => {
    expect(entryOf(challenge, false)).toBe("App.jsx");
    expect(entryOf(challenge, true)).toBe("App.tsx");
    expect(entryOf({ ...challenge, entry: "util.js" }, true)).toBe("util.ts");
  });

  it("keeps drafts apart per mode", () => {
    expect(draftKey(challenge, false)).toBe("w9-01:js");
    expect(draftKey(challenge, true)).toBe("w9-01:ts");
  });
});

describe("starter and solution files", () => {
  it("uses the JS starter in JS mode", () => {
    expect(starterFiles(challenge, false)).toEqual({ "App.jsx": "app", "util.js": "util" });
  });

  it("renames files and applies tsFiles overrides in TS mode", () => {
    expect(starterFiles(challenge, true)).toEqual({ "App.tsx": "typed app", "util.ts": "util" });
  });

  it("merges a solution over the starter", () => {
    expect(solutionFiles(challenge, challenge.solutions[0], false)).toEqual({ "App.jsx": "app", "util.js": "fixed" });
    expect(solutionFiles(challenge, challenge.solutions[0], true)).toEqual({ "App.tsx": "typed app", "util.ts": "fixed" });
  });

  it("prefers a solution's own TypeScript version", () => {
    expect(solutionFiles(challenge, challenge.solutions[1], true)).toEqual({ "App.tsx": "typed x", "util.ts": "util" });
  });
});

describe("testNames", () => {
  it("lists test titles for the idle checklist", () => {
    expect(testNames(challenge.tests)).toEqual(["renders", 'says "hi"', "uses a template"]);
  });
});
