import type { CatalogEntry } from "./catalog";
import type { ProgressState } from "./types";

/** A random challenge from the given pool, leaning (60%) towards ones not solved yet. */
export function pickPractice(
  pool: CatalogEntry[],
  solved: ProgressState["solved"],
  rng: () => number = Math.random,
): CatalogEntry | undefined {
  const unsolved = pool.filter((e) => !solved[e.challenge.id]);
  const source = unsolved.length && rng() < 0.6 ? unsolved : pool;
  return source[Math.floor(rng() * source.length)];
}
