import type { Difficulty } from "@/worlds";

export const XP_BY_DIFFICULTY: Record<Difficulty, number> = { 1: 10, 2: 20, 3: 35, 4: 60 };
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { 1: "Easy", 2: "Medium", 3: "Hard", 4: "Boss" };

/** Share of a world's challenges you must solve to unlock the next world. */
export const UNLOCK_RATIO = 0.6;

/** [minimum share of all XP, rank name] */
export const RANKS: ReadonlyArray<readonly [number, string]> = [
  [0, "Rookie"],
  [0.04, "Component Cadet"],
  [0.12, "Props Pilot"],
  [0.24, "State Shaper"],
  [0.36, "Effect Explorer"],
  [0.5, "Hook Smith"],
  [0.62, "Context Captain"],
  [0.75, "Render Ranger"],
  [0.9, "React Architect"],
];

/** localStorage keys. Unchanged from the first, plain-JavaScript version so saved progress carries over. */
// The "reactquest" key names predate the rename to LevelUp UI. Do not change them: saved progress lives there.
export const STORAGE_KEY = "reactquest.v1";
export const THEME_KEY = "reactquest.theme";
