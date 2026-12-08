import { useId, type CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";
import { CHALLENGES, TOTAL_XP } from "@/core/catalog";
import { RANKS } from "@/core/constants";
import { rankFor, solvedIn, streak, xpTotal } from "@/core/progress";
import type { ProgressState } from "@/core/types";
import { cn } from "@/lib/cn";
import { WORLDS } from "@/worlds";
import type { JourneyState } from "./journey";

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

/** The level number inside a ring that fills towards the next rank. */
function LevelRing({ level, fraction, top }: { level: number; fraction: number; top: boolean }) {
  const id = useId();
  const r = 25;
  const c = 2 * Math.PI * r;
  const value = top ? 1 : fraction;
  return (
    <div className="relative grid size-[60px] shrink-0 place-items-center" title={`Level ${level} of ${RANKS.length}`}>
      <svg viewBox="0 0 60 60" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--accent)" />
            <stop offset="1" stopColor="var(--accent-2)" />
          </linearGradient>
        </defs>
        <circle cx="30" cy="30" r={r} fill="none" strokeWidth="4" stroke="var(--surface-3)" />
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          stroke={`url(#${id})`}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0.03, value))}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <span className="relative flex flex-col items-center leading-none">
        <span className="text-[0.52rem] font-semibold tracking-[0.16em] text-faint uppercase">Lvl</span>
        <span className="font-display text-[1.3rem] font-bold">{level}</span>
      </span>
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
        <LevelRing level={level} fraction={rank.fraction} top={rank.isTop} />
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
        {WORLDS.map((w) => {
          const total = w.challenges.length;
          const share = total ? solvedIn(w, solved) / total : 0;
          const status = path.status(w);
          return (
            <span
              key={w.id}
              title={`World ${w.id}: ${w.title}`}
              data-status={status}
              className="mosaic-cell"
              style={{ "--fill": `${share * 100}%` } as CSSProperties}
            >
              <span className="relative font-mono text-[0.62rem] font-semibold">{String(w.id).padStart(2, "0")}</span>
              {status === "current" && <span className="mosaic-ping" />}
            </span>
          );
        })}
      </div>
    </div>
  );
}
