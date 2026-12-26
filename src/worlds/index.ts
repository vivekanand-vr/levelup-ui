/**
 * The light side of the course: the map's data, loaded with the app. Everything heavy (lessons, challenge files and
 * tests, solutions) stays in per-world chunks, fetched with `loadWorld` (see load.ts).
 *
 * `manifest.json` is generated from the worlds by `npm run build:worlds`; a test fails when it is stale.
 */
import manifest from "./manifest.json";
import type { WorldSummary } from "./types";

/** Every world there is, the interview track's included. */
export const ALL_SUMMARIES: WorldSummary[] = manifest as unknown as WorldSummary[];

/** The course: every world of the map, in map order (by `order`, then id). */
export const WORLDS: WorldSummary[] = ALL_SUMMARIES.filter((w) => !w.track);

/** The levels of the interview track (/interview), in order. */
export const INTERVIEW_WORLDS: WorldSummary[] = ALL_SUMMARIES.filter((w) => w.track === "interview");

export { loadWorld, peekWorld, prefetchWorld } from "./load";
export type {
  World,
  WorldSummary,
  Challenge,
  FollowUp,
  ChallengeSummary,
  Files,
  Difficulty,
  Solution,
  Trap,
  ExampleSpec,
  Examples,
  WorldMeta,
  LessonComponent,
} from "./types";
export type { LibraryName } from "../sandbox/libraries";
