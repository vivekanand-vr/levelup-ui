import type { CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";
import { CHALLENGES, TOTAL_XP } from "@/core/catalog";
import { RANKS } from "@/core/constants";
import { rankFor, solvedIn, streak, xpTotal } from "@/core/progress";
import type { ProgressState } from "@/core/types";
import { cn } from "@/lib/cn";
import { WORLDS } from "@/worlds";
import { worldHue, type JourneyState } from "./journey";

interface PlayerCardProps {
  solved: ProgressState["solved"];
  days: string[];
  path: JourneyState;
}

function Stat({ icon, value, total, label, tone }: { icon: string; value: number; total?: number; label: string; tone?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface-2/60 px-3 py-2.5">
      <div className={cn("mb-1 flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-faint uppercase", tone)}>
        <Icon name={icon} size="sm" />
        {label}
      </div>
      <b className="block font-display text-[1.45rem] leading-none font-semibold tracking-tight tabular-nums">
        {value}
        {total !== undefined && <span className="text-[0.85rem] font-medium text-faint">/{total}</span>}
      </b>
    </div>
  );
}

/** The learner's "character sheet": rank and level, XP towards the next rank, headline stats and a mosaic of every world. */
export function PlayerCard({ solved, days, path }: PlayerCardProps) {
  const xp = xpTotal(solved);
  const rank = rankFor(xp, TOTAL_XP);
  const level = RANKS.findIndex((r) => r[1] === rank.name) + 1;
  const nextRank = RANKS[level]?.[1];
  const cleared = WORLDS.filter((w) => path.status(w) === "cleared").length;

  return (
    <div className="player-card relative rounded-[22px] border border-line bg-surface/85 p-5 shadow-pop backdrop-blur-xl max-sm:p-4">
      <div className="mb-4 flex items-center gap-3.5">
        <div className="level-badge" title={`Level ${level} of ${RANKS.length}`}>
          <span className="text-[0.55rem] font-semibold tracking-[0.14em] uppercase opacity-80">Lv</span>
          <span className="font-display text-[1.35rem] leading-none font-bold">{level}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[0.7rem] font-medium tracking-[0.12em] text-faint uppercase">Current rank</div>
          <div className="flex items-center gap-1.5 truncate font-display text-[1.3rem] font-semibold tracking-tight">
            {rank.isTop && <Icon name="crown" className="text-warning" />}
            {rank.name}
          </div>
        </div>
      </div>

      <div className="mb-1.5 flex items-baseline justify-between text-[0.76rem]">
        <span className="font-semibold tabular-nums">{xp} XP</span>
        <span className="text-faint">{rank.isTop ? "Top rank reached" : `${rank.toNext} XP to ${nextRank}`}</span>
      </div>
      <div className="xp-bar mb-4" role="progressbar" aria-label="Progress to next rank" aria-valuenow={Math.round(rank.fraction * 100)}>
        <span style={{ width: `${Math.max(2, rank.fraction * 100)}%` }} />
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2">
        <Stat icon="list-checks" value={Object.keys(solved).length} total={CHALLENGES.length} label="Solved" />
        <Stat icon="sparkles" value={xp} label="XP" />
        <Stat icon="flame" value={streak(days)} label="Streak" tone={streak(days) > 0 ? "text-warning" : undefined} />
      </div>

      <div className="mb-2 flex items-baseline justify-between text-[0.72rem]">
        <span className="font-medium tracking-[0.12em] text-faint uppercase">World map</span>
        <span className="text-faint">
          <b className="font-semibold text-fg">{cleared}</b> / {WORLDS.length} cleared
        </span>
      </div>
      <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
        {WORLDS.map((w, i) => {
          const total = w.challenges.length;
          const share = total ? solvedIn(w, solved) / total : 0;
          const status = path.status(w);
          return (
            <span
              key={w.id}
              title={`World ${w.id}: ${w.title}`}
              data-status={status}
              className="mosaic-cell"
              style={{ "--h": worldHue(i, WORLDS.length), "--fill": `${share * 100}%` } as CSSProperties}
            >
              <span className="relative font-mono text-[0.62rem] font-semibold">{String(w.id).padStart(2, "0")}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
