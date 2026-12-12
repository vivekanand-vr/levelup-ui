/// <reference lib="webworker" />
import ts from "typescript5";
import { assets } from "./assets";
import { createChecker, type Diagnostic } from "./checker";

/** Messages between the app and this worker (src/typecheck/client.ts). */
export type CheckRequest = { id: number; files: Record<string, string> };
export type CheckResponse = { id: number; diagnostics: Diagnostic[] } | { id: number; error: string };

// TypeScript and its declaration files are loaded here, once, in a worker: typing in the editor is never blocked.
const checker = createChecker(ts, assets);

self.onmessage = (event: MessageEvent<CheckRequest>) => {
  const { id, files } = event.data;
  let response: CheckResponse;
  try {
    response = { id, diagnostics: checker.check(files) };
  } catch (e) {
    response = { id, error: e instanceof Error ? e.message : String(e) };
  }
  (self as unknown as Worker).postMessage(response);
};
