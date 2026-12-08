import { WORLDS, type Challenge, type World } from "@/worlds";
import { XP_BY_DIFFICULTY } from "./constants";

export interface CatalogEntry {
  challenge: Challenge;
  world: World;
}

/** Every challenge of every world, in order. */
export const CHALLENGES: CatalogEntry[] = WORLDS.flatMap((world) => world.challenges.map((challenge) => ({ challenge, world })));

export const CHALLENGE_BY_ID: ReadonlyMap<string, CatalogEntry> = new Map(CHALLENGES.map((e) => [e.challenge.id, e]));

export const getWorld = (id: number | string): World | undefined => WORLDS.find((w) => w.id === Number(id));

export const worldXP = (world: World): number => world.challenges.reduce((sum, c) => sum + XP_BY_DIFFICULTY[c.difficulty], 0);

export const TOTAL_XP: number = WORLDS.reduce((sum, w) => sum + worldXP(w), 0);
