import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { Icon } from "@/components/ui/Icon";
import { CodeEditor } from "@/editor/CodeEditor";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/lib/cn";
import { usePreview, type PreviewStatus } from "@/sandbox/usePreview";
import { useTypeCheck } from "@/typecheck/useTypeCheck";
import { useAppSelector } from "@/store/hooks";
import { selectTs } from "@/store/selectors";
import type { Files, LibraryName } from "@/worlds";
import { ConsolePanel, type LogLine } from "./ConsolePanel";
import { FileTabs } from "./FileTabs";
import { PreviewPane } from "./PreviewPane";
import { ProblemsPanel } from "./ProblemsPanel";

const PREVIEW_DEBOUNCE_MS = 450;
const MAX_LOG_LINES = 300;
const NO_LIBS: readonly LibraryName[] = [];

export interface WorkspaceHandle {
  /** Switch the bottom panel to the Tests tab (used when a test run starts). */
  showTests(): void;
}

interface WorkspaceProps {
  files: Files;
  entry: string;
  /** The file tab that is open at the start; defaults to the entry. */
  openFile?: string;
  /** Optional libraries the code may import (the world's `libs`; every library in the Playground). */
  libs?: readonly LibraryName[];
  /** From `useProjectFiles`: bump to reload the editor. */
  resetKey: number;
  onEdit: (fileName: string, code: string) => void;
  /** Playground: let the learner add and delete files. */
  canEditFiles?: boolean;
  onAddFile?: (fileName: string, code: string) => void;
  onDeleteFile?: (fileName: string) => void;
  /** Ctrl/Cmd + Enter in the editor. */
  onRun?: () => void;
  /** Buttons shown on the right of the file-tab bar. */
  toolbar?: ReactNode;
  /** Challenges: the finished project, shown by the "Target" button. */
  targetFiles?: Files;
  /** Challenges: content of the Tests tab and its count badge ("2/5"). */
  tests?: { count: string; content: ReactNode };
  ref?: Ref<WorkspaceHandle>;
}

/** Editor on the left, live preview on the right, Tests / Console panel underneath. */
export function Workspace({
  files,
  entry,
  openFile = entry,
  libs = NO_LIBS,
  resetKey,
  onEdit,
  canEditFiles,
  onAddFile,
  onDeleteFile,
  onRun,
  toolbar,
  targetFiles,
  tests,
  ref,
}: WorkspaceProps) {
  const toast = useToast();
  const ts = useAppSelector(selectTs);

  const names = Object.keys(files);
  const [selected, setSelected] = useState(openFile in files ? openFile : names[0]);
  const active = selected in files ? selected : names[0];

  const [dark, setDark] = useState(false);
  const [status, setStatus] = useState<PreviewStatus>("ok");
  const [showTarget, setShowTarget] = useState(false);
  const [tab, setTab] = useState<"tests" | "console" | "problems">(tests ? "tests" : "console");
  const [jump, setJump] = useState<{ file: string; pos: number; nonce: number } | undefined>();
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [logCount, setLogCount] = useState(0);
  const logId = useRef(0);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const preview = usePreview(iframeRef, {
    onConsole: (level, text) => {
      setLogCount((n) => n + 1);
      setLogs((l) => (l.length >= MAX_LOG_LINES ? l : [...l, { id: logId.current++, level, text }]));
    },
    onStatus: (s) => setStatus(s),
  });

  useImperativeHandle(ref, () => ({ showTests: () => setTab("tests") }), []);

  // TypeScript mode: type-check the project in a worker (the compiler is downloaded on first use; JS mode loads nothing)
  const check = useTypeCheck(files, ts && names.some((n) => /\.tsx?$/.test(n)));
  const typeErrors = check.errorCount;

  // Re-run the preview shortly after the learner stops typing; immediately for the first run, a reset or the Target toggle.
  const previewFiles = showTarget && targetFiles ? targetFiles : files;
  const lastRun = useRef<{ files: Files; reset: number; target: boolean } | null>(null);
  useEffect(() => {
    const prev = lastRun.current;
    const immediate = !prev || prev.reset !== resetKey || prev.target !== showTarget;
    const timer = setTimeout(
      () => {
        lastRun.current = { files: previewFiles, reset: resetKey, target: showTarget };
        setLogs([]);
        setLogCount(0);
        preview.run(previewFiles, entry, libs);
      },
      immediate ? 0 : PREVIEW_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [previewFiles, entry, libs, resetKey, showTarget, preview]);

  function handleEdit(name: string, code: string) {
    setShowTarget(false);
    onEdit(name, code);
  }

  function addFile() {
    const ext = ts ? ".tsx" : ".jsx";
    const input = window.prompt(`New file name (for example Button${ext})`, `Button${ext}`);
    if (!input) return;
    let name = input.trim().replace(/^\.\//, "");
    if (!/\.(jsx?|tsx?|css)$/.test(name)) name += ext;
    if (name in files) return toast("That file already exists", "triangle-alert");
    const component = name.replace(/\.[^.]+$/, "").replace(/[^A-Za-z0-9_]/g, "") || "Component";
    onAddFile?.(name, `export default function ${component}() {\n  return <div>${component}</div>;\n}\n`);
    setSelected(name);
  }

  function deleteFile(name: string) {
    if (!window.confirm(`Delete ${name}?`)) return;
    onDeleteFile?.(name);
  }

  return (
    <div className="mb-3.5 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-line px-2.5 py-2">
        <FileTabs
          names={names}
          active={active}
          entry={entry}
          onSelect={setSelected}
          editable={canEditFiles}
          onAdd={addFile}
          onDelete={deleteFile}
        />
        <span className="flex-1" />
        {toolbar}
      </div>

      <div className="grid h-[480px] grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] max-[960px]:h-auto max-[960px]:grid-cols-1">
        <CodeEditor
          files={files}
          active={active}
          resetKey={resetKey}
          onChange={handleEdit}
          onRun={onRun}
          diagnostics={check.byFile[active]}
          jump={jump}
          className="border-r border-line max-[960px]:h-[360px] max-[960px]:border-r-0 max-[960px]:border-b"
        />
        <PreviewPane
          iframeRef={iframeRef}
          status={status}
          showingTarget={showTarget}
          dark={dark}
          onToggleDark={() => {
            preview.setDark(!dark);
            setDark(!dark);
          }}
          onReload={() => {
            preview.reload();
            setLogs([]);
            setLogCount(0);
            preview.run(previewFiles, entry, libs); // held by usePreview until the reloaded frame reports ready
          }}
          onToggleTarget={targetFiles ? () => setShowTarget((t) => !t) : undefined}
        />
      </div>

      <div className="border-t border-line">
        <div className="flex gap-0.5 px-2.5 pt-1.5" role="tablist" aria-label="Results">
          {tests && (
            <ResultTab active={tab === "tests"} onClick={() => setTab("tests")} icon="list-checks" label="Tests" count={tests.count} />
          )}
          <ResultTab
            active={tab === "console"}
            onClick={() => setTab("console")}
            icon="terminal"
            label="Console"
            count={String(logCount)}
          />
          {check.status !== "off" && (
            <ResultTab
              active={tab === "problems"}
              onClick={() => setTab("problems")}
              icon={typeErrors ? "circle-x" : "circle-check"}
              label="Problems"
              count={check.status === "loading" ? "…" : String(check.problems.length)}
            />
          )}
        </div>
        <div className="max-h-[300px] overflow-auto border-t border-line bg-surface-2 px-3.5 py-2.5">
          {tab === "problems" && check.status !== "off" ? (
            <ProblemsPanel
              result={check}
              texts={files}
              onOpen={(p) => {
                setSelected(p.file);
                setJump({ file: p.file, pos: p.from, nonce: Date.now() });
              }}
            />
          ) : tests && tab === "tests" ? (
            <>
              {typeErrors > 0 && (
                <div className="mb-2 flex items-center gap-2 rounded-lg border border-warning/35 bg-warning-soft px-3 py-1.5 text-[0.82rem]">
                  <Icon name="triangle-alert" className="text-warning" />
                  <span>
                    {typeErrors} type {typeErrors === 1 ? "error" : "errors"}: the tests still run, because types are removed before the code runs.{" "}
                    <button type="button" onClick={() => setTab("problems")} className="cursor-pointer font-medium underline">
                      Show problems
                    </button>
                  </span>
                </div>
              )}
              {tests.content}
            </>
          ) : (
            <ConsolePanel logs={logs} />
          )}
        </div>
      </div>
    </div>
  );
}

function ResultTab({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  count: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-[7px] rounded-t-md border border-b-0 px-3 py-[7px] text-[0.8rem] font-medium",
        active ? "border-line bg-surface-2 text-fg" : "border-transparent text-muted hover:text-fg",
      )}
    >
      <Icon name={icon} />
      {label}
      {count && <span className="rounded-full bg-surface-3 px-1.5 text-[0.7rem] text-muted">{count}</span>}
    </button>
  );
}
