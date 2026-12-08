import type { ConsoleLevel } from "@/sandbox/protocol";
import { cn } from "@/lib/cn";

export interface LogLine {
  id: number;
  level: ConsoleLevel;
  text: string;
}

const COLOR: Partial<Record<ConsoleLevel, string>> = { warn: "text-warning", error: "text-danger" };

/** Output of console.* calls (and React warnings) from the learner's app. */
export function ConsolePanel({ logs }: { logs: LogLine[] }) {
  if (!logs.length) return <div className="py-1.5 text-[0.84rem] text-faint">console.log output from the preview appears here.</div>;
  return (
    <div>
      {logs.map((l) => (
        <div
          key={l.id}
          className={cn(
            "flex gap-2 border-b border-line py-[3px] font-mono text-[0.78rem] leading-normal break-words whitespace-pre-wrap",
            COLOR[l.level],
          )}
        >
          <span className="min-w-[38px] text-faint">{l.level}</span>
          <span>{l.text}</span>
        </div>
      ))}
    </div>
  );
}
