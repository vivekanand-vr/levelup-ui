import { useCallback, useEffect, useState } from "react";
import { loadWorld, peekWorld, type World } from "@/worlds";

/** A world's content (lesson, examples, challenges) while it is fetched, once it is here, or when fetching failed. */
export type WorldContent =
  | { status: "loading" }
  | { status: "ready"; world: World }
  | { status: "error"; message: string; retry: () => void };

type Fetched = { id: number } & ({ error: string } | { world: World });

/**
 * Loads a world's content chunk. Already-loaded worlds are ready on the first render (no flash); `null` loads nothing.
 */
export function useLoadWorld(id: number | null): WorldContent {
  const [fetched, setFetched] = useState<Fetched | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (id === null || peekWorld(id)) return;
    let live = true;
    loadWorld(id).then(
      (world) => live && setFetched({ id, world }),
      (e: unknown) => live && setFetched({ id, error: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      live = false;
    };
  }, [id, attempt]);

  const retry = useCallback(() => {
    setFetched(null);
    setAttempt((n) => n + 1);
  }, []);

  if (id === null) return { status: "loading" };
  const ready = peekWorld(id);
  if (ready) return { status: "ready", world: ready };
  if (fetched && fetched.id === id && "error" in fetched) return { status: "error", message: fetched.error, retry };
  return { status: "loading" };
}
