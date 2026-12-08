import { Navigate } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";
import { selectSolved } from "@/store/selectors";
import { useWorld } from "./useWorld";

/** /w/:worldId: the lesson for a fresh world, otherwise the next unsolved challenge (or the lesson when all are solved). */
export function WorldIndexRedirect() {
  const world = useWorld();
  const solved = useAppSelector(selectSolved);
  const next = world.challenges.find((c) => !solved[c.id]);
  const started = world.challenges.some((c) => solved[c.id]);
  return <Navigate to={started && next ? `c/${next.id}` : "lesson"} replace />;
}
