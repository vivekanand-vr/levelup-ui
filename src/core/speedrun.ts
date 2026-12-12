import type { Mode } from "./types";

/** A speed run record is kept per challenge and per mode, like drafts: `w4-03:js`. */
export const speedrunKey = (challengeId: string, mode: Mode): string => `${challengeId}:${mode}`;

export interface SpeedrunRecord {
  /** The best time, in milliseconds. */
  best: number;
  /** When it was set (epoch ms). */
  at: number;
}

/** 83_000 → "1:23". Hours only when there are some: "1:02:05". */
export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

/** The record after a new time: only a faster one replaces the best. */
export function withTime(prev: SpeedrunRecord | undefined, ms: number, at: number): { record: SpeedrunRecord; improved: boolean } {
  if (prev && prev.best <= ms) return { record: prev, improved: false };
  return { record: { best: ms, at }, improved: true };
}
