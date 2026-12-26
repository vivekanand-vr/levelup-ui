import type { CSSProperties } from "react";
import { TOTAL_XP } from "@/core/catalog";
import { RANKS } from "@/core/constants";
import { rankFor, xpTotal } from "@/core/progress";
import { Icon } from "@/components/ui/Icon";
import { useAppSelector } from "@/store/hooks";
import { selectCourseSolved } from "@/store/selectors";

/** Level badge, current rank name, XP text and a progress bar towards the next rank. */
export function RankMeter() {
  const solved = useAppSelector(selectCourseSolved);
  const xp = xpTotal(solved);
  const rank = rankFor(xp, TOTAL_XP);
  const level = RANKS.findIndex((r) => r[1] === rank.name) + 1;
  return (
    <div className="flex items-center gap-2.5" title={`Your rank · ${xp} XP`}>
      <span
        className="level-chip"
        aria-label={`Level ${level}`}
        style={{ "--p": `${(rank.isTop ? 1 : rank.fraction) * 100}%` } as CSSProperties}
      >
        <span>{level}</span>
      </span>
      <div className="w-[150px] max-[1100px]:w-[110px] max-[820px]:hidden">
        <div className="mb-[3px] flex items-baseline justify-between gap-2">
          <span className="inline-flex items-center gap-1 truncate text-[0.76rem] leading-tight font-semibold">
            {rank.isTop && <Icon name="crown" size="sm" className="text-warning" />}
            {rank.name}
          </span>
          <span className="text-[0.68rem] whitespace-nowrap text-faint tabular-nums max-[1100px]:hidden">
            {rank.isTop ? `${xp} XP` : `${rank.toNext} to go`}
          </span>
        </div>
        <div className="h-[5px] overflow-hidden rounded-full bg-surface-3">
          <div
            className="rank-fill h-full rounded-full transition-[width] duration-600 ease-out"
            style={{ width: `${Math.max(3, rank.fraction * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
