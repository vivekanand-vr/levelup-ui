import { Card, Eyebrow } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { badgesFor } from "@/core/achievements";
import { CHALLENGE_BY_ID, worldLabel } from "@/core/catalog";
import { formatTime } from "@/core/speedrun";
import { cn } from "@/lib/cn";
import { useAppSelector } from "@/store/hooks";
import { selectAchievements, selectGame } from "@/store/selectors";
import { ALL_SUMMARIES } from "@/worlds";

const BADGES = badgesFor(ALL_SUMMARIES);

/** Route element for /badges: every badge (unlocked or not), the best speed run times, and daily challenge totals. */
export function BadgesPage() {
  const unlocked = useAppSelector(selectAchievements);
  const game = useAppSelector(selectGame);
  const count = BADGES.filter((b) => unlocked[b.id]).length;
  const runs = Object.entries(game.speedruns)
    .map(([key, record]) => {
      const [id, mode] = key.split(":");
      return { key, mode, record, entry: CHALLENGE_BY_ID.get(id) };
    })
    .filter((r) => r.entry)
    .sort((a, b) => a.record.best - b.record.best);

  return (
    <>
      <Card>
        <Eyebrow>Achievements</Eyebrow>
        <h2 className="mt-1.5 mb-1 text-[1.3rem]">Badges</h2>
        <p className="m-0 text-muted">
          <b className="text-fg">{count}</b> of {BADGES.length} unlocked · {game.dailyDone.length} daily challenge
          {game.dailyDone.length === 1 ? "" : "s"} completed
        </p>
      </Card>

      <ul aria-label="Badges" className="m-0 mb-4 grid list-none grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3 p-0">
        {BADGES.map((badge) => {
          const at = unlocked[badge.id];
          return (
            <li
              key={badge.id}
              data-unlocked={at ? "true" : "false"}
              className={cn("flex items-start gap-3 rounded-xl border p-3.5", at ? "border-success/40 bg-success-soft" : "border-line bg-surface opacity-70")}
            >
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", at ? "bg-success text-on-accent" : "bg-surface-3 text-faint")}>
                <Icon name={at ? badge.icon : "lock"} size="lg" />
              </span>
              <span className="min-w-0">
                <b className="block text-[0.95rem]">{badge.title}</b>
                <span className="block text-[0.82rem] text-muted">{badge.description}</span>
                <span className="mt-1 block text-[0.74rem] text-faint">{at ? `Unlocked ${new Date(at).toLocaleDateString()}` : "Locked"}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <Card>
        <Eyebrow>Speed runs</Eyebrow>
        {runs.length === 0 ? (
          <p className="m-0 mt-1.5 text-muted">
            Solve a challenge, then press <b>Speed run</b> to replay it against the clock. Your best times show up here, one per challenge and language mode.
          </p>
        ) : (
          <ol aria-label="Best speed run times" className="mt-2 mb-0 grid list-none gap-1 p-0">
            {runs.map(({ key, mode, record, entry }) => (
              <li key={key} className="flex items-baseline justify-between gap-3 text-[0.9rem]">
                <span className="min-w-0 truncate">
                  {entry?.challenge.title}{" "}
                  <span className="text-faint">
                    · {entry && worldLabel(entry.world)} · {mode.toUpperCase()}
                  </span>
                </span>
                <b className="font-mono tabular-nums">{formatTime(record.best)}</b>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </>
  );
}
