import { TOTAL_XP } from "@/core/catalog";
import { rankFor, xpTotal } from "@/core/progress";
import { Icon } from "@/components/ui/Icon";
import { useAppSelector } from "@/store/hooks";
import { selectSolved } from "@/store/selectors";

/** Current rank name, XP text and a progress bar towards the next rank. */
export function RankMeter() {
  const solved = useAppSelector(selectSolved);
  const xp = xpTotal(solved);
  const rank = rankFor(xp, TOTAL_XP);
  return (
    <div className="w-[190px] max-[1100px]:w-[140px] max-sm:w-20" title="Your rank">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[0.78rem] font-semibold whitespace-nowrap">
          {rank.isTop && <Icon name="crown" />}
          {rank.name}
        </span>
        <span className="overflow-hidden text-[0.72rem] text-ellipsis whitespace-nowrap text-faint max-[1100px]:hidden">
          {rank.isTop ? `${xp} / ${TOTAL_XP} XP` : `${xp} XP · ${rank.toNext} to next`}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded bg-surface-3">
        <div className="h-full rounded bg-accent transition-[width] duration-600 ease-out" style={{ width: `${rank.fraction * 100}%` }} />
      </div>
    </div>
  );
}
