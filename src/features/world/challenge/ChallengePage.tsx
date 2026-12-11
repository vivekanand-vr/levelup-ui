import { Navigate, useParams } from "react-router-dom";
import { CHALLENGE_BY_ID } from "@/core/catalog";
import { modeOf } from "@/core/files";
import { useAppSelector } from "@/store/hooks";
import { selectTs } from "@/store/selectors";
import { useWorld, useWorldContent } from "../useWorld";
import { WorldLoading } from "../WorldLoading";
import { ChallengeView } from "./ChallengeView";

/** Route element for /w/:worldId/c/:challengeId. Remounts the view when the challenge or the JS / TS mode changes. */
export function ChallengePage() {
  const world = useWorld();
  const content = useWorldContent();
  const { challengeId = "" } = useParams();
  const ts = useAppSelector(selectTs);
  const entry = CHALLENGE_BY_ID.get(challengeId);

  // The challenge id is known from the manifest, so a wrong URL redirects at once; the files come with the chunk
  if (!entry || entry.world.id !== world.id) return <Navigate to={`/w/${world.id}/lesson`} replace />;
  if (content.status !== "ready") return <WorldLoading content={content} what="the challenge" />;
  const challenge = content.world.challenges.find((c) => c.id === challengeId);
  if (!challenge) return <Navigate to={`/w/${world.id}/lesson`} replace />;
  return <ChallengeView key={`${challenge.id}:${modeOf(ts)}`} world={world} challenge={challenge} ts={ts} />;
}
