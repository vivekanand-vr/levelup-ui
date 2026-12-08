import type { Files } from "@/worlds";

/** Messages the sandbox frame (public/sandbox/sandbox.js) sends to the app. */
export type SandboxMessage =
  | { __rq: true; type: "ready" }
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

/** Messages the app sends to the sandbox frame. */
export type HostMessage =
  | { __rq: true; type: "preview"; files: Files; entry: string; dark: boolean }
  | { __rq: true; type: "dark"; dark: boolean }
  | { __rq: true; type: "test"; files: Files; entry: string; tests: string; runId: string };

export const isSandboxMessage = (data: unknown): data is SandboxMessage =>
  typeof data === "object" && data !== null && (data as { __rq?: unknown }).__rq === true;
