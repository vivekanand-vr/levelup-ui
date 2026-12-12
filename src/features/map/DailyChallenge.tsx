import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { CHALLENGE_BY_ID } from "@/core/catalog";
import { DAILY_BONUS } from "@/core/daily";
import { XP_BY_DIFFICULTY } from "@/core/constants";
import { streak } from "@/core/progress";
import { useToday } from "@/hooks/useToday";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectDays, selectGame, selectSolved } from "@/store/selectors";
import { ensureDailyPick } from "@/store/thunks";

/** Today's challenge: the same for the whole calendar day, with bonus XP the first time it is solved. */
export function DailyChallenge() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const day = useToday();
  const game = useAppSelector(selectGame);
  const solved = useAppSelector(selectSolved);
  const days = useAppSelector(selectDays);

  // choose today's challenge the first time it is needed (and again after midnight)
  useEffect(() => {
    dispatch(ensureDailyPick(day));
  }, [dispatch, day]);

  const id = game.dailyPick[day];
  const entry = id ? CHALLENGE_BY_ID.get(id) : undefined;
  if (!entry) return null;

  const done = game.dailyDone.includes(day);
  const alreadySolved = !!solved[entry.challenge.id];
  const bonusXp = XP_BY_DIFFICULTY[entry.challenge.difficulty] * DAILY_BONUS;

  return (
    <section aria-label="Daily challenge" className="mb-8 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface/70 p-4 backdrop-blur">
      <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent-text">
        <Icon name={done ? "circle-check" : "sparkles"} size="lg" />
      </span>
      <div className="min-w-[220px] flex-1">
        <div className="font-mono text-[0.7rem] tracking-[0.14em] text-accent-text uppercase">Daily challenge</div>
        <div className="font-display text-[1.05rem] font-semibold">{entry.challenge.title}</div>
        <div className="text-[0.82rem] text-muted">
          World {entry.world.id} · {entry.world.title}
          {done ? " · done for today, come back tomorrow" : alreadySolved ? " · solved before: no bonus, but it still counts for badges" : ` · ${bonusXp} XP (×${DAILY_BONUS} bonus)`}
          {streak(days) > 0 && !done ? ` · solve it to keep your ${streak(days)}-day streak` : ""}
        </div>
      </div>
      <Button variant={done ? "ghost" : "primary"} onClick={() => navigate(`/w/${entry.world.id}/c/${entry.challenge.id}`)}>
        <Icon name={done ? "rotate-ccw" : "play"} />
        {done ? "Play again" : "Play today's challenge"}
      </Button>
    </section>
  );
}
