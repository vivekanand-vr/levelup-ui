import { badgesFor, newlyEarned, type Snapshot } from "@/core/achievements";
import { CHALLENGE_BY_ID, CHALLENGES } from "@/core/catalog";
import { DAILY_BONUS, pickDaily } from "@/core/daily";
import { dayStr, isWorldUnlocked, xpForSolve } from "@/core/progress";
import { qualityOf, replayQuality, schedule } from "@/core/review";
import { speedrunKey, withTime } from "@/core/speedrun";
import { ALL_SUMMARIES, WORLDS, type WorldSummary } from "@/worlds";
import type { AppThunk, RootState } from "./index";
import { achievementsUnlocked, dailyCompleted, dailyPicked, speedrunRecorded } from "./gameSlice";
import { challengeSolved, reviewRecorded } from "./progressSlice";
import { toastShown } from "./uiSlice";

export interface SolveResult {
  /** False when the challenge had been solved before (nothing changes then, except its review is rescheduled). */
  first: boolean;
  xp: number;
  /** The first world this solve opened, if any. */
  newlyUnlocked?: WorldSummary;
  /** It was the day's challenge, and the XP includes the bonus. */
  daily?: boolean;
}

const today = () => dayStr(new Date());

/** The challenges a learner can open, in course order. */
const unlockedEntries = (state: RootState) =>
  CHALLENGES.filter((e) => isWorldUnlocked(WORLDS, e.world, state.progress.solved, state.settings.unlockAll));

/** The id of today's challenge. Chosen once per day from what is open and not solved yet, and then kept. */
export const ensureDailyPick =
  (day: string = today()): AppThunk<string | undefined> =>
  (dispatch, getState) => {
    const existing = getState().game.dailyPick[day];
    if (existing) return existing;
    const state = getState();
    const open = unlockedEntries(state);
    const fresh = open.filter((e) => !state.progress.solved[e.challenge.id]);
    const id = pickDaily(day, (fresh.length ? fresh : open).map((e) => e.challenge.id));
    if (id) dispatch(dailyPicked({ day, id }));
    return id;
  };

const snapshot = (state: RootState): Snapshot => ({
  solved: state.progress.solved,
  hints: state.progress.hints,
  revealed: state.progress.revealed,
  days: state.progress.days,
  speedruns: state.game.speedruns,
  dailyDone: state.game.dailyDone,
  worlds: ALL_SUMMARIES,
  now: new Date(),
});

/** After a solve the XP toast is on screen; the badge toast waits for it (only one toast shows at a time). */
const AFTER_XP_TOAST_MS = 2800;

/**
 * Grant the badges whose rule now holds (each once), with one toast naming them. `silent` grants without a toast: used
 * once when the app starts, for saves that earned badges before badges existed. `toastDelayMs` holds the toast back.
 */
export const checkAchievements =
  (silent = false, toastDelayMs = 0): AppThunk<string[]> =>
  (dispatch, getState) => {
    const ids = newlyEarned(snapshot(getState()), getState().game.achievements);
    if (!ids.length) return ids;
    dispatch(achievementsUnlocked({ ids, at: Date.now() }));
    if (!silent) {
      const titles = new Map(badgesFor(ALL_SUMMARIES).map((b) => [b.id, b.title]));
      const names = ids.map((id) => titles.get(id) ?? id);
      const message = names.length === 1 ? `Badge unlocked: ${names[0]}` : `${names.length} badges unlocked: ${names.join(", ")}`;
      const show = () => dispatch(toastShown(message, "trophy", 3500));
      if (toastDelayMs > 0) setTimeout(show, toastDelayMs);
      else show();
    }
    return ids;
  };

/**
 * Record a passing test run. The first pass awards XP once (double for the day's challenge), extends the streak,
 * schedules the first review, and reports any world it unlocks. Passing a solved challenge again (Practice) only
 * schedules its next review.
 */
export const recordSolve =
  (challengeId: string): AppThunk<SolveResult> =>
  (dispatch, getState) => {
    const entry = CHALLENGE_BY_ID.get(challengeId);
    const before = getState();
    if (!entry) return { first: false, xp: 0 };
    const day = today();
    const runs = Math.max(1, before.progress.runs[challengeId] ?? 1);

    // the day's challenge is decided before anything changes, so solving it cannot change which one it was
    const dailyId = dispatch(ensureDailyPick(day));
    const isDaily = dailyId === challengeId;
    if (isDaily) dispatch(dailyCompleted(day));

    if (before.progress.solved[challengeId]) {
      const what = { runs, hints: 0, revealed: false };
      const review = schedule(before.progress.reviews[challengeId], replayQuality(runs), day, what);
      dispatch(reviewRecorded({ id: challengeId, review, day }));
      dispatch(checkAchievements(false, AFTER_XP_TOAST_MS));
      return { first: false, xp: 0 };
    }

    const revealed = !!before.progress.revealed[challengeId];
    const hints = before.progress.hints[challengeId];
    const hintCount = hints === true ? 1 : Number(hints || 0);
    const base = xpForSolve(entry.challenge.difficulty, revealed, hints);
    const xp = isDaily ? base * DAILY_BONUS : base;
    const what = { runs, hints: hintCount, revealed };
    const review = schedule(undefined, qualityOf(what), day, what);

    const wasOpen = WORLDS.map((w) => isWorldUnlocked(WORLDS, w, before.progress.solved, before.settings.unlockAll));
    dispatch(challengeSolved({ id: challengeId, xp, at: Date.now(), day, review }));

    const after = getState();
    const newlyUnlocked = WORLDS.find((w, i) => !wasOpen[i] && isWorldUnlocked(WORLDS, w, after.progress.solved, after.settings.unlockAll));
    dispatch(checkAchievements(false, AFTER_XP_TOAST_MS));
    return { first: true, xp, newlyUnlocked, daily: isDaily };
  };

/** Record a finished speed run: keeps the best time per challenge and mode, and says whether this one was it. */
export const recordSpeedrun =
  (challengeId: string, mode: "js" | "ts", ms: number): AppThunk<{ best: number; improved: boolean }> =>
  (dispatch, getState) => {
    const key = speedrunKey(challengeId, mode);
    const { record, improved } = withTime(getState().game.speedruns[key], ms, Date.now());
    if (improved) dispatch(speedrunRecorded({ key, record }));
    dispatch(checkAchievements(false, AFTER_XP_TOAST_MS));
    return { best: record.best, improved };
  };
