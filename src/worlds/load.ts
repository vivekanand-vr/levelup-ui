import type { World } from "./types";

/**
 * Each world's content (lesson, examples, challenges) is its own chunk, fetched the first time the world is opened.
 * The glob finds every `wNN-topic/index.ts`, so a new world needs no registration here.
 */
const modules = import.meta.glob<{ default: World }>("./w[0-9][0-9]-*/index.ts");

const importers = new Map<number, () => Promise<{ default: World }>>();
for (const [file, importer] of Object.entries(modules)) {
  const id = /\/w(\d+)-/.exec(file)?.[1];
  if (id) importers.set(Number(id), importer);
}

/** The ids of the worlds that have a content chunk. */
export const loadableWorldIds = (): number[] => [...importers.keys()].sort((a, b) => a - b);

const loading = new Map<number, Promise<World>>();
const loaded = new Map<number, World>();

/** Fetch a world's content once; later calls share the same promise. A failed fetch can be retried. */
export function loadWorld(id: number): Promise<World> {
  const cached = loading.get(id);
  if (cached) return cached;
  const importer = importers.get(id);
  if (!importer) return Promise.reject(new Error(`World ${id} has no content`));
  const promise = importer().then(
    (m) => {
      loaded.set(id, m.default);
      return m.default;
    },
    (error: unknown) => {
      loading.delete(id); // a dropped connection should not poison later attempts
      throw error;
    },
  );
  loading.set(id, promise);
  return promise;
}

/** The world's content if it has already been loaded. */
export const peekWorld = (id: number): World | undefined => loaded.get(id);

/** Start loading in the background (the next world, a hovered map card); failures are ignored. */
export function prefetchWorld(id: number): void {
  if (!importers.has(id) || loaded.has(id)) return;
  loadWorld(id).catch(() => undefined);
}

/** For tests: forget what has been loaded, so the loading state can be seen again. */
export function resetWorldCache(): void {
  loading.clear();
  loaded.clear();
}
