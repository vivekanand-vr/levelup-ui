import { useOutletContext } from "react-router-dom";
import type { World } from "@/worlds";

export interface WorldOutletContext {
  world: World;
}

/** The world a child route (lesson, challenge) is showing. Only valid below `WorldLayout`. */
export const useWorld = (): World => useOutletContext<WorldOutletContext>().world;
