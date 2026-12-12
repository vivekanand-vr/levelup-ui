import { useEffect, useRef } from "react";
import { indentWithTab } from "@codemirror/commands";
import { lintGutter, setDiagnostics, type Diagnostic as CmDiagnostic } from "@codemirror/lint";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { basicSetup } from "codemirror";
import type { Diagnostic } from "@/typecheck/checker";
import type { Files } from "@/worlds";
import { cn } from "@/lib/cn";
import { tailwindClassCompletion } from "./tailwind/completion";
import { editorTheme, highlighting, languageFor } from "./theme";

interface CodeEditorProps {
  /** All project files; only `active` is shown. Changes the learner types are reported through `onChange`. */
  files: Files;
  active: string;
  /** Bump to throw away editor history and reload every file from `files` (after Reset or "Load into editor"). */
  resetKey: number;
  onChange: (fileName: string, code: string) => void;
  /** Ctrl/Cmd + Enter or Ctrl/Cmd + S. */
  onRun?: () => void;
  /** Type problems in the active file (TypeScript mode): shown as squiggles, a gutter mark and a tooltip. */
  diagnostics?: readonly Diagnostic[];
  /** Move the cursor to a position of a file (the problems list). `nonce` makes the same jump possible twice. */
  jump?: { file: string; pos: number; nonce: number };
  className?: string;
}

const toCm = (d: Diagnostic, length: number): CmDiagnostic => ({
  from: Math.min(d.from, length),
  to: Math.min(Math.max(d.to, d.from + 1), length),
  severity: d.severity,
  message: d.message,
  source: `TS${d.code}`,
});

/**
 * A CodeMirror editor for a multi-file project.
 * It is uncontrolled while typing (CodeMirror owns the text); `files` is only read when a file is opened or `resetKey` changes.
 * One EditorState is kept per file, so undo history survives switching tabs.
 */
export function CodeEditor({ files, active, resetKey, onChange, onRun, diagnostics, jump, className }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const states = useRef<Record<string, EditorState>>({});
  const lastActive = useRef<string | null>(null);
  const lastReset = useRef(resetKey);

  // latest props, readable from CodeMirror callbacks without recreating the editor
  const latest = useRef({ files, onChange, onRun });
  useEffect(() => {
    latest.current = { files, onChange, onRun };
  });

  useEffect(() => {
    const v = new EditorView({ parent: host.current! });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
      states.current = {};
      lastActive.current = null;
    };
  }, []);

  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const { files: current } = latest.current;

    if (lastReset.current !== resetKey) {
      states.current = {};
      lastReset.current = resetKey;
    } else if (lastActive.current && lastActive.current in current) {
      states.current[lastActive.current] = v.state; // remember the file we are leaving
    }
    for (const name of Object.keys(states.current)) if (!(name in current)) delete states.current[name]; // deleted files

    lastActive.current = active;
    states.current[active] ??= EditorState.create({
      doc: current[active] ?? "",
      extensions: [
        keymap.of([
          {
            key: "Mod-Enter",
            run: () => {
              latest.current.onRun?.();
              return true;
            },
          },
          {
            key: "Mod-s",
            run: () => {
              latest.current.onRun?.();
              return true;
            },
          },
          indentWithTab,
        ]),
        basicSetup,
        lintGutter(),
        tailwindClassCompletion(), // suggests Tailwind classes inside className strings; its data loads on first use
        languageFor(active),
        highlighting,
        editorTheme,
        EditorState.tabSize.of(2),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) latest.current.onChange(active, u.state.doc.toString());
        }),
      ],
    });
    v.setState(states.current[active]);
  }, [active, resetKey]);

  // Type problems: shown on whatever file is open (the diagnostics belong to it), and again after a file switch
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const length = v.state.doc.length;
    v.dispatch(setDiagnostics(v.state, (diagnostics ?? []).map((d) => toCm(d, length))));
  }, [diagnostics, active, resetKey]);

  useEffect(() => {
    const v = view.current;
    if (!v || !jump || jump.file !== active) return;
    const pos = Math.min(jump.pos, v.state.doc.length);
    v.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: "center" }) });
    v.focus();
  }, [jump, active]);

  return (
    <div
      ref={host}
      className={cn(
        "min-h-0 min-w-0 overflow-hidden bg-code [&_.cm-editor]:h-full [&_.cm-editor]:text-[0.88rem] max-sm:[&_.cm-editor]:text-sm",
        className,
      )}
    />
  );
}
