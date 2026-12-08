import { useCallback, useRef, useState } from "react";
import type { Files } from "@/worlds";

/**
 * The learner's project files, plus a `resetKey` that tells the editor to reload them.
 *  - edit / add / remove: the learner changed something; `onChange` gets the new files (to save a draft).
 *  - replace: swap everything (Reset, "Load into editor"); the editor reloads, `onChange` is NOT called.
 */
export function useProjectFiles(initial: () => Files, onChange?: (files: Files) => void) {
  const [files, setFiles] = useState<Files>(initial);
  const [resetKey, setResetKey] = useState(0);
  const filesRef = useRef(files);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const commit = useCallback((next: Files, notify: boolean) => {
    filesRef.current = next;
    setFiles(next);
    if (notify) onChangeRef.current?.(next);
  }, []);

  const edit = useCallback((name: string, code: string) => commit({ ...filesRef.current, [name]: code }, true), [commit]);
  const add = useCallback((name: string, code: string) => commit({ ...filesRef.current, [name]: code }, true), [commit]);
  const remove = useCallback(
    (name: string) => {
      const { [name]: _removed, ...rest } = filesRef.current;
      commit(rest, true);
    },
    [commit],
  );
  const replace = useCallback(
    (next: Files) => {
      commit({ ...next }, false);
      setResetKey((k) => k + 1);
    },
    [commit],
  );

  /** The latest files, readable inside async callbacks without stale closures. */
  const getFiles = useCallback(() => filesRef.current, []);

  return { files, resetKey, edit, add, remove, replace, getFiles };
}
