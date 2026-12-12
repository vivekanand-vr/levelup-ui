import type { WorldMeta } from "./types";

/** Map order: by `order` (default: the id), then by id. */
export const worldOrder = (w: Pick<WorldMeta, "id" | "order">): number => w.order ?? w.id;

export function sortWorlds<T extends Pick<WorldMeta, "id" | "order">>(worlds: readonly T[]): T[] {
  return [...worlds].sort((a, b) => worldOrder(a) - worldOrder(b) || a.id - b.id);
}
