/**
 * The light side of the course: the map's data, loaded with the app. Everything heavy (lessons, challenge files and
 * tests, solutions) stays in per-world chunks, fetched with `loadWorld` (see load.ts).
 *
 * `manifest.json` is generated from the worlds by `npm run build:worlds`; a test fails when it is stale.
 */
import manifest from "./manifest.json";
import type { WorldSummary } from "./types";

/** Every world in map order (by `order`, then id). */
export const WORLDS: WorldSummary[] = manifest as unknown as WorldSummary[];

export { loadWorld, peekWorld, prefetchWorld } from "./load";
export type {
  World,
  WorldSummary,
  Challenge,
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
