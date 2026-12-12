import { Icon } from "@/components/ui/Icon";
import type { TypeCheckResult } from "@/typecheck/useTypeCheck";
import type { Diagnostic } from "@/typecheck/checker";

/** 1-based line and column of an offset in a text. */
export function lineColumn(text: string, offset: number): { line: number; column: number } {
  const before = text.slice(0, offset);
  const line = before.split("\n").length;
  return { line, column: offset - before.lastIndexOf("\n") };
}

interface ProblemsPanelProps {
  result: TypeCheckResult;
  /** Current text of each file, to turn offsets into line and column. */
  texts: Record<string, string>;
  onOpen: (problem: Diagnostic) => void;
}

/** The type problems of the whole project, one line each. Clicking one opens the file at that spot. */
export function ProblemsPanel({ result, texts, onOpen }: ProblemsPanelProps) {
  if (result.status === "error") {
    return <div className="py-1.5 text-[0.84rem] text-warning">The type checker could not start. Reload the page to try again; your code still runs.</div>;
  }
  if (result.status === "loading") {
    return <div className="py-1.5 text-[0.84rem] text-faint">Loading the type checker (first time only)…</div>;
  }
  if (result.problems.length === 0) {
    return (
      <div className="flex items-center gap-2 py-1.5 text-[0.84rem] text-faint">
        <Icon name="circle-check" className="text-success" />
        {result.status === "checking" ? "Checking types…" : "No type problems."}
      </div>
    );
  }
  return (
    <ul className="m-0 list-none p-0 text-[0.84rem]" aria-label="Type problems">
      {result.problems.map((p, i) => {
        const { line, column } = lineColumn(texts[p.file] ?? "", p.from);
        return (
          <li key={`${p.file}:${p.from}:${p.code}:${i}`} className="not-first:border-t not-first:border-line">
            <button
              type="button"
              onClick={() => onOpen(p)}
              className="flex w-full cursor-pointer items-start gap-2.5 py-1.5 text-left hover:bg-surface-3"
            >
              <Icon name={p.severity === "error" ? "circle-x" : "triangle-alert"} className={p.severity === "error" ? "mt-0.5 text-danger" : "mt-0.5 text-warning"} />
              <span className="min-w-0 flex-1">
                <span className="break-words whitespace-pre-wrap">{p.message}</span>
                <span className="ml-2 font-mono text-[0.74rem] text-faint">
                  {p.file}:{line}:{column} · TS{p.code}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
