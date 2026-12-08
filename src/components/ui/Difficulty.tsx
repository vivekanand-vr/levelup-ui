import type { Difficulty } from "@/worlds";
import { DIFFICULTY_LABEL, XP_BY_DIFFICULTY } from "@/core/constants";
import { cn } from "@/lib/cn";

const COLOR: Record<Difficulty, string> = { 1: "text-success", 2: "text-accent-text", 3: "text-warning", 4: "text-danger" };

/** A coloured dot, optionally with the label and XP ("Medium · 20 XP") as a pill. */
export function DifficultyBadge({ level, pill }: { level: Difficulty; pill?: boolean }) {
  return (
    <span
      title={DIFFICULTY_LABEL[level]}
      className={cn(
        "inline-flex items-center gap-[5px] whitespace-nowrap text-[0.7rem] font-semibold before:size-1.5 before:rounded-full before:bg-current before:content-['']",
        COLOR[level],
        pill && "rounded-full border border-line bg-surface-2 px-[9px] py-[3px]",
      )}
    >
      {pill && `${DIFFICULTY_LABEL[level]} · ${XP_BY_DIFFICULTY[level]} XP`}
    </span>
  );
}
