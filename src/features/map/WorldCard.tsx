import type { CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";
import { worldXP } from "@/core/catalog";
import { cn } from "@/lib/cn";
import { prefetchWorld, type WorldSummary } from "@/worlds";
import type { WorldStatus } from "./journey";

interface WorldCardProps {
  world: WorldSummary;
  /** Ids of solved challenges, to draw one pip per challenge. */
  solvedIds: ReadonlySet<string>;
  status: WorldStatus;
  hue: number;
  /** Position in the whole list, for the staggered entrance. */
  index: number;
  /** Solves still needed in the previous world (locked worlds only). */
  toUnlock: number;
  prevId?: number;
  onOpen: () => void;
}

const STATUS_PILL: Record<Exclude<WorldStatus, "open">, { icon: string; text: string }> = {
  locked: { icon: "lock", text: "Locked" },
  current: { icon: "play", text: "Up next" },
  progress: { icon: "circle-dashed", text: "In progress" },
  cleared: { icon: "trophy", text: "Cleared" },
};

/** Ring around the world icon showing the share of challenges solved. */
function ProgressRing({ value }: { value: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 60 60" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
      <circle cx="30" cy="30" r={r} fill="none" strokeWidth="3" className="wc-ring-track" />
      <circle
        cx="30"
        cy="30"
        r={r}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
        className="wc-ring-fill transition-[stroke-dashoffset] duration-700 ease-out"
      />
    </svg>
  );
}

/** One world on the journey: a colour-coded cover with its number and progress ring, then title, topics and a pip per challenge. */
export function WorldCard({ world, solvedIds, status, hue, index, toUnlock, prevId, onOpen }: WorldCardProps) {
  const total = world.challenges.length;
  const solved = world.challenges.filter((c) => solvedIds.has(c.id)).length;
  const locked = status === "locked";
  const pill = status === "open" ? null : STATUS_PILL[status];
  const num = String(world.id).padStart(2, "0");
  const keywords = world.keywords ?? [];

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`World ${world.id}: ${world.title}`}
      onClick={onOpen}
      // an unlocked world's content starts downloading when the card is pointed at or focused
      onPointerEnter={() => !locked && prefetchWorld(world.id)}
      onFocus={() => !locked && prefetchWorld(world.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      data-status={status}
      style={{ "--h": hue, "--i": index } as CSSProperties}
      className={cn("wc group", locked ? "cursor-not-allowed" : "cursor-pointer")}
    >
      <div className="wc-cover">
        <span className="wc-num" aria-hidden="true">
          {num}
        </span>
        <span className="relative grid size-[60px] place-items-center">
          <ProgressRing value={total ? solved / total : 0} />
          <span className="wc-icon">
            <Icon name={locked ? "lock" : world.icon} size="lg" />
          </span>
        </span>
        {pill && (
          <span className="wc-pill">
            <Icon name={pill.icon} size="sm" />
            <span>{pill.text}</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 pt-4 pb-5">
        <div>
          <div className="mb-1 font-mono text-[0.7rem] tracking-[0.12em] text-faint uppercase">
            World {num} · {total} challenges
          </div>
          <h3 className="m-0 font-display text-[1.18rem] font-semibold tracking-[-0.02em]">{world.title}</h3>
        </div>
        <p className={cn("m-0 line-clamp-2 text-[0.86rem] text-muted", locked && "opacity-60")}>{world.tagline}</p>

        {locked ? (
          <p className="m-0 mt-auto flex items-center gap-2 rounded-lg border border-dashed border-line-strong px-3 py-2 text-[0.78rem] text-muted">
            <Icon name="flag" size="sm" />
            {toUnlock > 0 ? `Solve ${toUnlock} more in World ${prevId} to open` : "Opens after the previous world"}
          </p>
        ) : (
          <div className="flex flex-wrap gap-1">
            {keywords.slice(0, 4).map((k) => (
              <span key={k} className="wc-chip">
                {k}
              </span>
            ))}
            {keywords.length > 4 && <span className="wc-chip opacity-70">+{keywords.length - 4}</span>}
          </div>
        )}

        <div className={cn("mt-auto pt-1", locked && "opacity-50")}>
          <div className="mb-2 flex gap-[3px]" aria-hidden="true">
            {world.challenges.map((c) => (
              <span key={c.id} className={cn("wc-pip", solvedIds.has(c.id) && "wc-pip-on")} />
            ))}
          </div>
          <div className="flex items-center justify-between text-[0.76rem] text-faint">
            <span>
              <b className="font-semibold text-fg">{solved}</b> / {total} solved
            </span>
            <span className="inline-flex items-center gap-1">
              <Icon name="sparkles" size="sm" />
              {worldXP(world)} XP
            </span>
          </div>
        </div>
      </div>

      {!locked && (
        <span className="wc-go" aria-hidden="true">
          <Icon name="arrow-right" />
        </span>
      )}
    </div>
  );
}
