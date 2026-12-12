/** Bonus for solving the day's challenge for the first time: its XP is multiplied. */
export const DAILY_BONUS = 2;

/** A 32-bit hash of a string (FNV-1a): the same text always gives the same number, on every device, offline. */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * The challenge of a calendar day (YYYY-MM-DD, local): the same ids always give the same pick for the same day, and a
 * new day gives a new pick at local midnight. `ids` is the pool to choose from, in a stable order.
 */
export function pickDaily(day: string, ids: readonly string[]): string | undefined {
  return ids.length ? ids[hash(day) % ids.length] : undefined;
}
