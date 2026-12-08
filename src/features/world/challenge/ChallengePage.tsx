import { Navigate, useParams } from "react-router-dom";
import { CHALLENGE_BY_ID } from "@/core/catalog";
import { modeOf } from "@/core/files";
import { useAppSelector } from "@/store/hooks";
import { selectTs } from "@/store/selectors";
import { useWorld } from "../useWorld";
import { ChallengeView } from "./ChallengeView";

/** Route element for /w/:worldId/c/:challengeId. Remounts the view when the challenge or the JS / TS mode changes. */
export function ChallengePage() {
  const world = useWorld();
  const { challengeId = "" } = useParams();
  const ts = useAppSelector(selectTs);
  const entry = CHALLENGE_BY_ID.get(challengeId);

  if (!entry || entry.world.id !== world.id) return <Navigate to={`/w/${world.id}/lesson`} replace />;
  return <ChallengeView key={`${entry.challenge.id}:${modeOf(ts)}`} world={world} challenge={entry.challenge} ts={ts} />;
}
