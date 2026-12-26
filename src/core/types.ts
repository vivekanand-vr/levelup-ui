import type { Files } from "@/worlds";
import type { ReviewData } from "./review";

/** "js" or "ts": the language the learner is working in. Drafts are saved per mode. */
export type Mode = "js" | "ts";

export interface SolvedEntry {
  xp: number;
  at: number;
}

/** Everything the learner has done. Persisted. */
export interface ProgressState {
  solved: Record<string, SolvedEntry>;
  /** Challenges whose solution was shown before solving (worth 0 XP). */
  revealed: Record<string, boolean>;
  /** Hints shown per challenge (older saves stored `true` for one hint). */
  hints: Record<string, boolean | number>;
  /** Editor contents per `${challengeId}:${mode}`. */
  drafts: Record<string, Files>;
  /** Days (YYYY-MM-DD) with at least one solve, for the streak. */
  days: string[];
  /** Playground files per mode. */
  playground: Partial<Record<Mode, { files: Files }>>;
  /** When each solved challenge is next due for review (Practice). Saves from before it existed get these when loaded. */
  reviews: Record<string, ReviewData>;
  /** Test runs since the challenge was last passed: how many tries a solve took. */
  runs: Record<string, number>;
  /** Follow-up stages reached per challenge (interview track): 1 once the base task passes. */
  stages: Record<string, number>;
}

export interface SettingsState {
  unlockAll: boolean;
  ts: boolean;
}

export type Theme = "dark" | "light";
