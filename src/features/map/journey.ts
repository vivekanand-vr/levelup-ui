import { UNLOCK_RATIO } from "@/core/constants";
import { isWorldUnlocked, solvedIn } from "@/core/progress";
import type { ProgressState } from "@/core/types";
import type { Challenge, World } from "@/worlds";

type Solved = ProgressState["solved"];

/** The worlds grouped into acts: the chapters of the landing page. Worlds not listed fall into a final "Side quests" act. */
export interface Act {
  numeral: string;
  title: string;
  blurb: string;
  worlds: World[];
}

const ACTS: ReadonlyArray<{ numeral: string; title: string; blurb: string; ids: number[] }> = [
  { numeral: "I", title: "Foundations", blurb: "JSX, utility styling, props and lists: the shape of every React UI.", ids: [0, 1, 2, 3] },
  { numeral: "II", title: "Interactivity", blurb: "State, forms, effects and refs: make the store respond to people.", ids: [4, 5, 6, 7] },
  {
    numeral: "III",
    title: "Architecture",
    blurb: "Context, custom hooks, rendering and patterns that scale past one file.",
    ids: [8, 9, 10, 11],
  },
  { numeral: "IV", title: "Mastery", blurb: "Modern React 19, then boss projects that pull everything together.", ids: [12, 13] },
  {
    numeral: "V",
    title: "Ecosystem",
    blurb: "The libraries real React apps are built with: Redux Toolkit, RTK Query and shadcn/ui.",
    ids: [14, 15, 16],
  },
  {
    numeral: "VI",
    title: "Next.js",
    blurb: "The App Router: file-based routes and layouts, Server Components, and Server Actions.",
    ids: [17, 18, 19],
  },
];

export function groupIntoActs(worlds: readonly World[]): Act[] {
  const used = new Set<number>();
  const acts: Act[] = ACTS.map(({ ids, ...meta }) => {
    const list = worlds.filter((w) => ids.includes(w.id));
    list.forEach((w) => used.add(w.id));
    return { ...meta, worlds: list };
  }).filter((a) => a.worlds.length > 0);
  const rest = worlds.filter((w) => !used.has(w.id));
  if (rest.length) acts.push({ numeral: "+", title: "Side quests", blurb: "Extra worlds beyond the main path.", worlds: rest });
  return acts;
}

/** A hue (0-360) for each world, so the path reads as a spectrum from the first world to the last. */
export const worldHue = (index: number, count: number): number => Math.round(275 + (index * 320) / Math.max(1, count - 1)) % 360;

export type WorldStatus = "locked" | "current" | "progress" | "cleared" | "open";

export interface JourneyState {
  /** The world to continue in: the first unlocked world that is not cleared (the last world when everything is). */
  current: World;
  /** The next unsolved challenge in `current`, if any. */
  nextChallenge: Challenge | undefined;
  fresh: boolean;
  status: (world: World) => WorldStatus;
  /** How many more solves the previous world needs before `world` opens (0 when open). */
  toUnlock: (world: World) => number;
}

export function journey(worlds: readonly World[], solved: Solved, unlockAll: boolean): JourneyState {
  const unlocked = (w: World) => isWorldUnlocked(worlds, w, solved, unlockAll);
  const cleared = (w: World) => w.challenges.length > 0 && solvedIn(w, solved) === w.challenges.length;
  const current = worlds.find((w) => unlocked(w) && !cleared(w)) ?? worlds[worlds.length - 1];
  return {
    current,
    nextChallenge: current.challenges.find((c) => !solved[c.id]),
    fresh: Object.keys(solved).length === 0,
    status(w) {
      if (!unlocked(w)) return "locked";
      if (cleared(w)) return "cleared";
      if (w === current) return "current";
      return solvedIn(w, solved) > 0 ? "progress" : "open";
    },
    toUnlock(w) {
      const i = worlds.indexOf(w);
      if (i <= 0 || unlocked(w)) return 0;
      const prev = worlds[i - 1];
      return Math.max(0, Math.ceil(prev.challenges.length * UNLOCK_RATIO) - solvedIn(prev, solved));
    },
  };
}
