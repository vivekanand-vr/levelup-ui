import type { Challenge, Files, Solution } from "@/worlds";
import type { Mode } from "./types";

/** `Foo.jsx` -> `Foo.tsx`, `util.js` -> `util.ts`. */
export const toTs = (name: string): string => name.replace(/\.jsx$/, ".tsx").replace(/\.js$/, ".ts");

export const renameAll = (files: Files): Files => Object.fromEntries(Object.entries(files).map(([k, v]) => [toTs(k), v]));

export const modeOf = (ts: boolean): Mode => (ts ? "ts" : "js");

export function entryOf(ch: Challenge, ts: boolean): string {
  const entry = ch.entry || Object.keys(ch.files)[0];
  return ts ? toTs(entry) : entry;
}

export function starterFiles(ch: Challenge, ts: boolean): Files {
  if (!ts) return { ...ch.files };
  return { ...renameAll(ch.files), ...(ch.tsFiles || {}) };
}

/** Just the files a solution changes, named for the current mode. */
export function solutionChanged(s: Solution, ts: boolean): Files {
  if (ts && s.ts) return { ...s.ts };
  return ts ? renameAll(s.files || {}) : { ...(s.files || {}) };
}

/** The complete project for a solution: starter files with the solution merged over them. */
export const solutionFiles = (ch: Challenge, s: Solution, ts: boolean): Files => ({
  ...starterFiles(ch, ts),
  ...solutionChanged(s, ts),
});

export const draftKey = (ch: Challenge, ts: boolean): string => `${ch.id}:${modeOf(ts)}`;

/** The test source for a challenge with its first `followUps` follow-up stages (default: all of them). */
export const testsOf = (ch: Pick<Challenge, "tests" | "followUps">, followUps = Infinity): string =>
  [ch.tests, ...(ch.followUps ?? []).slice(0, followUps).map((f) => f.tests)].join("\n");

/** The names of the `test("…")` calls in a challenge's test source, for the idle checklist. */
export function testNames(src: string): string[] {
  return [...String(src).matchAll(/\btest\(\s*(["'`])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2].replace(/\\(.)/g, "$1"));
}
