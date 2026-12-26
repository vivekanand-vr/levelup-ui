import type { Difficulty, WorldSummary } from "@/worlds";
import { RANKS, UNLOCK_RATIO, XP_BY_DIFFICULTY } from "./constants";
import type { ProgressState } from "./types";

type Solved = ProgressState["solved"];

export const xpTotal = (solved: Solved): number => Object.values(solved).reduce((sum, v) => sum + (v.xp || 0), 0);

export const solvedIn = (world: Pick<WorldSummary, "challenges">, solved: Solved): number =>
  world.challenges.filter((c) => solved[c.id]).length;

/**
 * The world whose progress opens `world`: the nearest earlier world that is not optional. Optional worlds are side
 * paths, so they never stand between a learner and the next required world; adding one changes nobody's unlocks.
 */
export function gateOf(worlds: readonly WorldSummary[], world: WorldSummary): WorldSummary | undefined {
  for (let i = worlds.indexOf(world) - 1; i >= 0; i--) if (!worlds[i].optional) return worlds[i];
  return undefined;
}

/** A world is open when it has no gate, "unlock all" is on, or enough of its gate world is solved. */
export function isWorldUnlocked(worlds: readonly WorldSummary[], world: WorldSummary, solved: Solved, unlockAll: boolean): boolean {
  if (unlockAll || world.track) return true;
  const gate = gateOf(worlds, world);
  return !gate || solvedIn(gate, solved) >= Math.ceil(gate.challenges.length * UNLOCK_RATIO);
}

/** XP for a first solve: 0 if the solution was revealed, half if hints were used. */
export function xpForSolve(difficulty: Difficulty, revealed: boolean, hints: boolean | number | undefined): number {
  if (revealed) return 0;
  return hints ? Math.floor(XP_BY_DIFFICULTY[difficulty] / 2) : XP_BY_DIFFICULTY[difficulty];
}

/** Number of hints currently shown (older saves stored `true`). */
export const hintCount = (h: boolean | number | undefined): number => (h ? (h === true ? 1 : h) : 0);

// ------------------------------------------------------------------ streak
export const dayStr = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Consecutive days (ending today, or yesterday if today has no solve yet) with at least one solve. */
export function streak(days: readonly string[], now: Date = new Date()): number {
  const set = new Set(days);
  let n = 0;
  const d = new Date(now);
  if (!set.has(dayStr(d))) d.setDate(d.getDate() - 1);
  while (set.has(dayStr(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// ------------------------------------------------------------------ ranks
export interface RankInfo {
  name: string;
  /** XP already earned inside the current rank, and the width of the rank, for the progress bar. */
  fraction: number;
  /** XP still needed for the next rank; null at the top rank. */
  toNext: number | null;
  isTop: boolean;
}

export function rankFor(xp: number, totalXp: number): RankInfo {
  const share = totalXp ? xp / totalXp : 0;
  let idx = 0;
  RANKS.forEach((r, i) => {
    if (share >= r[0]) idx = i;
  });
  const next = RANKS[idx + 1];
  const lo = RANKS[idx][0] * totalXp;
  const hi = next ? next[0] * totalXp : totalXp;
  return {
    name: RANKS[idx][1],
    fraction: Math.min(1, Math.max(0, (xp - lo) / Math.max(1, hi - lo))),
    toNext: next ? Math.ceil(hi - xp) : null,
    isTop: !next,
  };
}
