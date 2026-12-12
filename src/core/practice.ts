import type { CatalogEntry } from "./catalog";
import { isDue, type ReviewData } from "./review";
import type { ProgressState } from "./types";

/** Why a challenge was picked: it is due for review, not solved yet, or just another one to keep sharp. */
export type PracticeReason = "due" | "new" | "random";

export interface PracticePick {
  entry: CatalogEntry;
  reason: PracticeReason;
}

export const PRACTICE_LABEL: Record<PracticeReason, string> = {
  due: "Due for review",
  new: "New",
  random: "Extra practice",
};

/**
 * What Practice offers next: a challenge that is due for review first (the most overdue), then one that is not solved
 * yet, then any. `pool` is what the learner may open.
 */
export function pickPractice(
  pool: CatalogEntry[],
  solved: ProgressState["solved"],
  reviews: Record<string, ReviewData>,
  today: string,
  rng: () => number = Math.random,
): PracticePick | undefined {
  const pickFrom = (list: CatalogEntry[]) => list[Math.floor(rng() * list.length)];

  const due = pool
    .filter((e) => solved[e.challenge.id] && reviews[e.challenge.id] && isDue(reviews[e.challenge.id], today))
    .sort((a, b) => reviews[a.challenge.id].due.localeCompare(reviews[b.challenge.id].due));
  if (due.length) {
    // among the challenges due on the earliest day, any
    const first = reviews[due[0].challenge.id].due;
    return { entry: pickFrom(due.filter((e) => reviews[e.challenge.id].due === first)), reason: "due" };
  }

  const unsolved = pool.filter((e) => !solved[e.challenge.id]);
  if (unsolved.length) return { entry: pickFrom(unsolved), reason: "new" };

  return pool.length ? { entry: pickFrom(pool), reason: "random" } : undefined;
}
