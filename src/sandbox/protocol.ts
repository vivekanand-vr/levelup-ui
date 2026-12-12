import type { Files } from "@/worlds";
import type { LibraryName } from "./libraries";

/** Messages the sandbox frame (public/sandbox/sandbox.js) sends to the app. */
export type SandboxMessage =
  | { __rq: true; type: "ready" }
  /** The frame is fetching optional libraries before it can run (first use in this frame). */
  | { __rq: true; type: "loading"; libs: string[] }
  | { __rq: true; type: "console"; level: ConsoleLevel; text: string }
  | { __rq: true; type: "error"; message: string }
  | { __rq: true; type: "rendered" }
  | { __rq: true; type: "height"; height: number }
  | { __rq: true; type: "results"; runId: string; results: TestResult[]; error: string | null };

export type ConsoleLevel = "log" | "info" | "warn" | "error" | "debug";

export interface TestResult {
  name: string;
  pass: boolean;
  error?: string;
}

export interface TestOutcome {
  /** Set when the run could not finish (compile error, timeout, ...). */
  error?: string;
  results: TestResult[];
}

/**
 * Messages the app sends to the sandbox frame. `libs` lists the optional libraries (src/sandbox/libraries.json)
 * the code may import; the frame loads them before it runs anything.
 */
export type HostMessage =
  | { __rq: true; type: "preview"; files: Files; entry: string; dark: boolean; libs: LibraryName[] }
  | { __rq: true; type: "dark"; dark: boolean }
  | { __rq: true; type: "test"; files: Files; entry: string; tests: string; runId: string; libs: LibraryName[] };

export const previewMessage = (files: Files, entry: string, dark: boolean, libs: readonly LibraryName[] = []): HostMessage => ({
  __rq: true,
  type: "preview",
  files,
  entry,
  dark,
  libs: [...libs],
});

export const testMessage = (files: Files, entry: string, tests: string, runId: string, libs: readonly LibraryName[] = []): HostMessage => ({
  __rq: true,
  type: "test",
  files,
  entry,
  tests,
  runId,
  libs: [...libs],
});

export const isSandboxMessage = (data: unknown): data is SandboxMessage =>
  typeof data === "object" && data !== null && (data as { __rq?: unknown }).__rq === true;
