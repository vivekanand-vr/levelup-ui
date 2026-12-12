import { dayStr } from "./progress";
import type { SolvedEntry } from "./types";

/**
 * Spaced repetition for challenges (a variant of SM-2). Each solved challenge has a review: how well it went, and when
 * it is due again. The scheduler is pure; the store keeps the results (progress.reviews).
 */
export interface ReviewData {
  /** Reviews in a row that went well. A bad one starts over. */
  reps: number;
  /** How fast intervals grow (SM-2's "easiness factor"), never below 1.3. */
  ease: number;
  /** Days until the next review. */
  interval: number;
  /** Day (YYYY-MM-DD) of the last time it was solved or practised. */
  last: string;
  /** Day it comes back in Practice. */
  due: string;
  /** What happened the last time: test runs it took, hints used, whether the solution was shown. */
  runs: number;
  hints: number;
  revealed: boolean;
}

export const INITIAL_EASE = 2.5;
export const MIN_EASE = 1.3;

/** `day` plus `n` days, as YYYY-MM-DD, in local time (so it follows the learner's calendar, DST included). */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return dayStr(new Date(y, m - 1, d + n));
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  const at = (day: string) => {
    const [y, m, d] = day.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

/**
 * How well it went, from 1 (the solution was shown) to 5 (first try, no help):
 * 5 first try, 4 within three runs, 3 after more runs or with one hint, 2 with two or more hints, 1 revealed.
 */
export function qualityOf({ runs, hints, revealed }: { runs: number; hints: number; revealed: boolean }): 1 | 2 | 3 | 4 | 5 {
  if (revealed) return 1;
  if (hints >= 2) return 2;
  if (hints === 1) return 3;
  if (runs <= 1) return 5;
  if (runs <= 3) return 4;
  return 3;
}

/** How a repeat go at a solved challenge is rated (no hints count: the challenge is already solved): by runs only. */
export const replayQuality = (runs: number) => qualityOf({ runs, hints: 0, revealed: false });

/**
 * The next review. A rating below 3 means "needs relearning": the interval restarts at one day.
 * Otherwise the interval grows: after the first good review 1, 2 or 3 days (by rating), after the second 3 or 6 days,
 * then by the ease factor. A hint or a shown solution therefore always brings a challenge back sooner than a clean solve.
 */
export function schedule(
  prev: ReviewData | undefined,
  quality: 1 | 2 | 3 | 4 | 5,
  today: string,
  what: { runs: number; hints: number; revealed: boolean },
): ReviewData {
  const q = quality;
  const ease = Math.max(MIN_EASE, (prev?.ease ?? INITIAL_EASE) + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  let reps: number;
  let interval: number;
  if (q < 3) {
    reps = 0;
    interval = 1;
  } else {
    reps = (prev?.reps ?? 0) + 1;
    if (reps === 1) interval = q === 5 ? 3 : q === 4 ? 2 : 1;
    else if (reps === 2) interval = q >= 4 ? 6 : 3;
    else interval = Math.max(1, Math.round((prev?.interval ?? 1) * ease));
  }
  return { reps, ease: Math.round(ease * 100) / 100, interval, last: today, due: addDays(today, interval), ...what };
}

export const isDue = (review: ReviewData, today: string): boolean => review.due <= today;

/** Ids of the solved challenges that are due on `today`, most overdue first. */
export function dueIds(reviews: Record<string, ReviewData>, solved: Record<string, SolvedEntry>, today: string): string[] {
  return Object.entries(reviews)
    .filter(([id, r]) => solved[id] && isDue(r, today))
    .sort(([, a], [, b]) => a.due.localeCompare(b.due))
    .map(([id]) => id);
}

/**
 * Reviews for solved challenges that have none: saves made before spaced repetition existed. Each is scheduled as if it
 * had been reviewed on the day it was solved, so old progress comes back sensibly (a challenge solved with a hint sooner).
 * Deterministic: it depends only on the save, not on today's date.
 */
export function seedReviews(
  solved: Record<string, SolvedEntry>,
  hints: Record<string, boolean | number>,
  revealed: Record<string, boolean>,
  reviews: Record<string, ReviewData>,
): Record<string, ReviewData> {
  const out = { ...reviews };
  for (const [id, entry] of Object.entries(solved)) {
    if (out[id]) continue;
    const h = hints[id] === true ? 1 : Number(hints[id] || 0);
    const what = { runs: 1, hints: h, revealed: !!revealed[id] };
    out[id] = schedule(undefined, qualityOf(what), dayStr(new Date(entry.at || 0)), what);
  }
  return out;
}
