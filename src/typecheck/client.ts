import type { Diagnostic } from "./checker";
import type { CheckResponse } from "./worker";

type Files = Record<string, string>;

let worker: Worker | null = null;
let nextId = 0;
const waiting = new Map<number, { resolve: (d: Diagnostic[]) => void; reject: (e: Error) => void }>();

function start(): Worker {
  if (worker) return worker;
  // Created on first use, so nobody downloads TypeScript unless TS mode is on and a file is checked
  const w = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  w.onmessage = (event: MessageEvent<CheckResponse>) => {
    const pending = waiting.get(event.data.id);
    if (!pending) return;
    waiting.delete(event.data.id);
    if ("error" in event.data) pending.reject(new Error(event.data.error));
    else pending.resolve(event.data.diagnostics);
  };
  w.onerror = (event) => {
    const error = new Error(event.message || "The type checker could not start");
    for (const p of waiting.values()) p.reject(error);
    waiting.clear();
    w.terminate();
    worker = null; // a later check tries again
  };
  worker = w;
  return w;
}

/** Type-check a project in the worker. Resolves with the problems; rejects if the checker could not run. */
export function checkTypes(files: Files): Promise<Diagnostic[]> {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    waiting.set(id, { resolve, reject });
    start().postMessage({ id, files });
  });
}
