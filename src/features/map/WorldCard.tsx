import { Icon } from "@/components/ui/Icon";
import { Eyebrow } from "@/components/ui/Card";
import { Tile } from "@/components/ui/Tile";
import { worldXP } from "@/core/catalog";
import { cn } from "@/lib/cn";
import type { World } from "@/worlds";

interface WorldCardProps {
  world: World;
  solved: number;
  unlocked: boolean;
  onOpen: () => void;
}

/** One world on the map: icon, title, tagline, topics and progress. Locked worlds still respond (with a hint). */
export function WorldCard({ world, solved, unlocked, onOpen }: WorldCardProps) {
  const total = world.challenges.length;
  const done = total > 0 && solved === total;
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`World ${world.id}: ${world.title}`}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className={cn(
        "relative flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-[18px] transition-[border-color,transform,box-shadow] hover:-translate-y-px hover:border-line-strong hover:shadow-pop",
        unlocked ? "cursor-pointer" : "cursor-not-allowed",
      )}
    >
      <div className="flex items-start justify-between">
        <Tile icon={unlocked ? world.icon : "lock"} tone={!unlocked ? "muted" : done ? "success" : "accent"} />
        {!unlocked && (
          <span className="inline-flex items-center gap-[5px] text-[0.72rem] text-faint">
            <Icon name="lock" />
            Locked
          </span>
        )}
        {unlocked && done && (
          <span className="inline-flex items-center gap-[5px] text-[0.72rem] text-success">
            <Icon name="circle-check" />
            Complete
          </span>
        )}
      </div>
      <div className={cn("flex flex-1 flex-col gap-2.5", !unlocked && "opacity-45")}>
        <div>
          <Eyebrow>World {String(world.id).padStart(2, "0")}</Eyebrow>
          <h3 className="m-0 text-[1.02rem]">{world.title}</h3>
        </div>
        <p className="m-0 flex-1 text-[0.86rem] text-muted">{world.tagline}</p>
        <div className="flex flex-wrap gap-1">
          {(world.keywords ?? []).slice(0, 8).map((k) => (
            <span key={k} className="rounded-[5px] border border-line bg-surface-2 px-1.5 py-px font-mono text-[0.68rem] text-muted">
              {k}
            </span>
          ))}
        </div>
        <div className="h-[3px] overflow-hidden rounded-sm bg-surface-3">
          <div
            className={cn("h-full rounded-sm", done ? "bg-success" : "bg-accent")}
            style={{ width: `${total ? (solved / total) * 100 : 0}%` }}
          />
        </div>
        <div className="flex justify-between text-[0.76rem] text-faint">
          <span>
            {solved} / {total} solved
          </span>
          <span>{worldXP(world)} XP</span>
        </div>
      </div>
    </div>
  );
}
