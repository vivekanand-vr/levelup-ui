import { Navigate, Outlet, useParams } from "react-router-dom";
import { getWorld } from "@/core/catalog";
import { isWorldUnlocked } from "@/core/progress";
import { useAppSelector } from "@/store/hooks";
import { selectSolved, selectUnlockAll } from "@/store/selectors";
import { WORLDS } from "@/worlds";
import { WorldSidebar } from "./WorldSidebar";
import type { WorldOutletContext } from "./useWorld";

/** Route layout for /w/:worldId/*: sidebar on the left, the lesson or a challenge on the right. Unknown or locked worlds go back to the map. */
export function WorldLayout() {
  const { worldId } = useParams();
  const solved = useAppSelector(selectSolved);
  const unlockAll = useAppSelector(selectUnlockAll);
  const world = getWorld(worldId ?? "");

  if (!world || !isWorldUnlocked(WORLDS, world, solved, unlockAll)) return <Navigate to="/" replace />;

  const context: WorldOutletContext = { world };
  return (
    <div className="grid grid-cols-[256px_minmax(0,1fr)] items-start gap-5 max-[960px]:grid-cols-1 max-[960px]:gap-3">
      <WorldSidebar world={world} />
      <section className="min-w-0">
        <Outlet context={context} />
      </section>
    </div>
  );
}
