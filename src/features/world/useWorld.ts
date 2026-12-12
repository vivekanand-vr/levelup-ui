import { useOutletContext } from "react-router-dom";
import type { WorldSummary } from "@/worlds";
import type { WorldContent } from "./useLoadWorld";

export interface WorldOutletContext {
  world: WorldSummary;
  content: WorldContent;
}

/** The world a child route (lesson, challenge) is showing: its light data, always available. Only valid below `WorldLayout`. */
export const useWorld = (): WorldSummary => useOutletContext<WorldOutletContext>().world;

/** The same world's content (lesson, examples, challenge files and tests): loading, ready or failed. */
export const useWorldContent = (): WorldContent => useOutletContext<WorldOutletContext>().content;
