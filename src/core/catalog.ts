import { ALL_SUMMARIES, INTERVIEW_WORLDS, WORLDS, type ChallengeSummary, type WorldSummary } from "@/worlds";
import { XP_BY_DIFFICULTY } from "./constants";
import type { ProgressState } from "./types";

/** A challenge's light data and its world. The challenge's files, tests and solutions come with `loadWorld`. */
export interface CatalogEntry {
  challenge: ChallengeSummary;
  world: WorldSummary;
}

const entriesOf = (worlds: WorldSummary[]): CatalogEntry[] =>
  worlds.flatMap((world) => world.challenges.map((challenge) => ({ challenge, world })));

/** Every challenge of the course, in map order. */
export const CHALLENGES: CatalogEntry[] = entriesOf(WORLDS);

/** Every challenge of the interview track, level by level. */
export const INTERVIEW_CHALLENGES: CatalogEntry[] = entriesOf(INTERVIEW_WORLDS);

/** The course and the interview track. */
export const CHALLENGE_BY_ID: ReadonlyMap<string, CatalogEntry> = new Map(
  [...CHALLENGES, ...INTERVIEW_CHALLENGES].map((e) => [e.challenge.id, e]),
);

export const getWorld = (id: number | string): WorldSummary | undefined => ALL_SUMMARIES.find((w) => w.id === Number(id));

/** The world after this one on the map, or the next level of the interview track. */
export function nextWorldOf(world: WorldSummary): WorldSummary | undefined {
  const list = world.track ? INTERVIEW_WORLDS : WORLDS;
  return list[list.indexOf(world) + 1];
}

/** "World 4", or "Interview track" for its levels, which are not on the map. */
export const worldLabel = (world: Pick<WorldSummary, "id" | "track">): string => (world.track ? "Interview track" : `World ${world.id}`);

/** The solved challenges that count for the course: rank, XP and map totals leave the interview track out. */
export const courseSolved = (solved: ProgressState["solved"]): ProgressState["solved"] =>
  Object.fromEntries(Object.entries(solved).filter(([id]) => !CHALLENGE_BY_ID.get(id)?.world.track));

export const worldXP = (world: Pick<WorldSummary, "challenges">): number =>
  world.challenges.reduce((sum, c) => sum + XP_BY_DIFFICULTY[c.difficulty], 0);

export const TOTAL_XP: number = WORLDS.reduce((sum, w) => sum + worldXP(w), 0);
