import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

type Kind = "ok" | "bad" | "err";

const STYLE: Record<Kind, { box: string; icon: string; name: string }> = {
  ok: { box: "border-success/35 bg-success-soft", icon: "text-success", name: "circle-check" },
  bad: { box: "border-danger/35 bg-danger-soft", icon: "text-danger", name: "circle-x" },
  err: {
    box: "whitespace-pre-wrap border-warning/35 bg-warning-soft font-mono text-[0.8rem]",
    icon: "text-warning",
    name: "triangle-alert",
  },
};

/** A coloured message box: green for success, red for failed tests, amber for an error in the learner's code. */
export function Feedback({ kind, children }: { kind: Kind; children: ReactNode }) {
  const s = STYLE[kind];
  return (
    <div className={cn("mb-3.5 flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-[0.9rem]", s.box)} role="status">
      <Icon name={s.name} className={cn("mt-[3px]", s.icon)} />
      <div>{children}</div>
    </div>
  );
}
