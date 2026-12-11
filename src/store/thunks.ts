import { CHALLENGE_BY_ID } from "@/core/catalog";
import { dayStr, isWorldUnlocked, xpForSolve } from "@/core/progress";
import { WORLDS, type WorldSummary } from "@/worlds";
import type { AppThunk } from "./index";
import { challengeSolved } from "./progressSlice";

export interface SolveResult {
  /** False when the challenge had been solved before (nothing changes then). */
  first: boolean;
  xp: number;
  /** The first world this solve opened, if any. */
  newlyUnlocked?: WorldSummary;
}

/** Record a passing test run: award XP once, extend the streak, and report any world that just unlocked. */
export const recordSolve =
  (challengeId: string): AppThunk<SolveResult> =>
  (dispatch, getState) => {
    const entry = CHALLENGE_BY_ID.get(challengeId);
    const before = getState();
    if (!entry || before.progress.solved[challengeId]) return { first: false, xp: 0 };

    const xp = xpForSolve(entry.challenge.difficulty, !!before.progress.revealed[challengeId], before.progress.hints[challengeId]);
    const wasOpen = WORLDS.map((w) => isWorldUnlocked(WORLDS, w, before.progress.solved, before.settings.unlockAll));
    dispatch(challengeSolved({ id: challengeId, xp, at: Date.now(), day: dayStr(new Date()) }));

    const after = getState();
    const newlyUnlocked = WORLDS.find((w, i) => !wasOpen[i] && isWorldUnlocked(WORLDS, w, after.progress.solved, after.settings.unlockAll));
    return { first: true, xp, newlyUnlocked };
  };
