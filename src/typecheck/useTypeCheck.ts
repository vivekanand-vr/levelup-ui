import { useEffect, useMemo, useRef, useState } from "react";
import type { Files } from "@/worlds";
import { checkTypes } from "./client";
import type { Diagnostic } from "./checker";

export type TypeCheckStatus = "off" | "loading" | "checking" | "ready" | "error";

export interface TypeCheckResult {
  status: TypeCheckStatus;
  /** Problems by file name. */
  byFile: Record<string, Diagnostic[]>;
  /** Everything, in file order. */
  problems: Diagnostic[];
  errorCount: number;
}

const DEBOUNCE_MS = 350;
const NONE: Diagnostic[] = [];

const sameFiles = (a: Files, b: Files) => {
  const names = Object.keys(a);
  return names.length === Object.keys(b).length && names.every((n) => a[n] === b[n]);
};

/** The same object for as long as the files hold the same text, whatever object they arrive in. */
function useStableFiles(files: Files): Files {
  const previous = useRef(files);
  if (!sameFiles(previous.current, files)) previous.current = files;
  return previous.current;
}

/**
 * Type-checks the project in a worker shortly after the learner stops typing. Does nothing (and loads nothing) while
 * `enabled` is false, which is the case in JavaScript mode. The first check also downloads the compiler.
 */
export function useTypeCheck(input: Files, enabled: boolean, check: typeof checkTypes = checkTypes): TypeCheckResult {
  const files = useStableFiles(input);
  const [problems, setProblems] = useState<Diagnostic[]>(NONE);
  const [status, setStatus] = useState<TypeCheckStatus>("off");
  const first = useRef(true);
  const latest = useRef(0);

  useEffect(() => {
    if (!enabled) {
      setStatus("off");
      setProblems(NONE);
      first.current = true;
      return;
    }
    const run = ++latest.current;
    setStatus(first.current ? "loading" : "checking");
    const timer = setTimeout(
      () => {
        check(files).then(
          (found) => {
            if (run !== latest.current) return; // a newer check is on its way
            first.current = false;
            setProblems(found);
            setStatus("ready");
          },
          () => run === latest.current && setStatus("error"),
        );
      },
      first.current ? 0 : DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [files, enabled, check]);

  return useMemo(() => {
    const byFile: Record<string, Diagnostic[]> = {};
    for (const p of problems) (byFile[p.file] ??= []).push(p);
    return { status, byFile, problems, errorCount: problems.filter((p) => p.severity === "error").length };
  }, [problems, status]);
}
