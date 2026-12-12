import { WORLDS, type ChallengeSummary, type WorldSummary } from "@/worlds";
import { XP_BY_DIFFICULTY } from "./constants";

/** A challenge's light data and its world. The challenge's files, tests and solutions come with `loadWorld`. */
export interface CatalogEntry {
  challenge: ChallengeSummary;
  world: WorldSummary;
}

/** Every challenge of every world, in map order. */
export const CHALLENGES: CatalogEntry[] = WORLDS.flatMap((world) => world.challenges.map((challenge) => ({ challenge, world })));

export const CHALLENGE_BY_ID: ReadonlyMap<string, CatalogEntry> = new Map(CHALLENGES.map((e) => [e.challenge.id, e]));

export const getWorld = (id: number | string): WorldSummary | undefined => WORLDS.find((w) => w.id === Number(id));

export const worldXP = (world: Pick<WorldSummary, "challenges">): number =>
  world.challenges.reduce((sum, c) => sum + XP_BY_DIFFICULTY[c.difficulty], 0);

export const TOTAL_XP: number = WORLDS.reduce((sum, w) => sum + worldXP(w), 0);
