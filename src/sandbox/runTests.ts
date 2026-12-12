import type { Files } from "@/worlds";
import { registerFrame, SANDBOX_URL, unregisterFrame } from "./frames";
import type { LibraryName } from "./libraries";
import { testMessage, type SandboxMessage, type TestOutcome } from "./protocol";

export interface RunTestsOptions {
  /** Optional libraries the code may import (the world's `libs`). */
  libs?: readonly LibraryName[];
  /** Called when the frame starts fetching libraries (first run of a library world). */
  onLoadingLibs?: () => void;
}

const TIMEOUT_MS = 30_000;

/**
 * Run a challenge's tests. Every run gets a brand-new hidden frame, so nothing leaks between runs.
 * Resolves with the results, or with `error` if the frame never answered (endless loop, crash).
 * Library files are cached by the browser (their names carry a content hash), so only the first run downloads them.
 */
export function runTestsInFrame(files: Files, entry: string, tests: string, { libs = [], onLoadingLibs }: RunTestsOptions = {}): Promise<TestOutcome> {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:absolute;width:1024px;height:768px;left:-10000px;top:0;border:0;visibility:hidden";
    frame.setAttribute("aria-hidden", "true");
    const runId = Math.random().toString(36).slice(2);
    let done = false;

    const finish = (outcome: TestOutcome) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      unregisterFrame(frame.contentWindow);
      frame.remove();
      resolve(outcome);
    };
    const timer = setTimeout(
      () =>
        finish({
          error: "The tests did not finish within 30 seconds. Is there an endless loop or a promise that never resolves?",
          results: [],
        }),
      TIMEOUT_MS,
    );

    const handle = (m: SandboxMessage) => {
      if (m.type === "ready") {
        frame.contentWindow?.postMessage(testMessage(files, entry, tests, runId, libs), "*");
      } else if (m.type === "loading") {
        onLoadingLibs?.();
      } else if (m.type === "results" && m.runId === runId) {
        finish({ error: m.error ?? undefined, results: m.results ?? [] });
      }
    };

    frame.addEventListener("load", () => frame.contentWindow && registerFrame(frame.contentWindow, handle));
    frame.src = `${SANDBOX_URL}#test`;
    document.body.appendChild(frame);
    if (frame.contentWindow) registerFrame(frame.contentWindow, handle);
  });
}
