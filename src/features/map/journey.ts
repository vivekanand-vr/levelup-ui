import { UNLOCK_RATIO } from "@/core/constants";
import { gateOf, isWorldUnlocked, solvedIn } from "@/core/progress";
import type { ProgressState } from "@/core/types";
import type { ChallengeSummary, WorldSummary } from "@/worlds";

type Solved = ProgressState["solved"];

/** The worlds grouped into acts: the chapters of the landing page. Worlds not listed fall into a final "Side quests" act. */
export interface Act {
  numeral: string;
  title: string;
  blurb: string;
  worlds: WorldSummary[];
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
  { numeral: "IV", title: "Mastery", blurb: "Modern React 19, then boss projects that pull everything together.", ids: [12, 24, 13] },
  {
    numeral: "V",
    title: "Ecosystem",
    blurb: "The tools real React apps are built with: routing, server-state caches, testing, forms, stores and component kits.",
    ids: [21, 22, 23, 25, 26, 14, 15, 27, 16],
  },
  {
    numeral: "VI",
    title: "Next.js",
    blurb: "The App Router: file-based routes and layouts, Server Components, Server Actions and the server side around them.",
    ids: [17, 18, 19, 28],
  },
  {
    numeral: "VII",
    title: "Capstone",
    blurb: "Everything at once: a Next.js storefront with shadcn/ui components, a Redux cart and a Server Action checkout.",
    ids: [20],
  },
];

export function groupIntoActs(worlds: readonly WorldSummary[]): Act[] {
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
  /** The world to continue in: the first unlocked world that is not cleared, skipping optional ones (the last world when everything is). */
  current: WorldSummary;
  /** The next unsolved challenge in `current`, if any. */
  nextChallenge: ChallengeSummary | undefined;
  fresh: boolean;
  /** Every required (not optional) world is cleared: the course is complete. */
  complete: boolean;
  status: (world: WorldSummary) => WorldStatus;
  /** The world whose progress opens `world` (none for the first). */
  gate: (world: WorldSummary) => WorldSummary | undefined;
  /** How many more solves its gate world needs before `world` opens (0 when open). */
  toUnlock: (world: WorldSummary) => number;
}

export function journey(worlds: readonly WorldSummary[], solved: Solved, unlockAll: boolean): JourneyState {
  const unlocked = (w: WorldSummary) => isWorldUnlocked(worlds, w, solved, unlockAll);
  const cleared = (w: WorldSummary) => w.challenges.length > 0 && solvedIn(w, solved) === w.challenges.length;
  const required = worlds.filter((w) => !w.optional);
  const current = required.find((w) => unlocked(w) && !cleared(w)) ?? required[required.length - 1] ?? worlds[worlds.length - 1];
  return {
    current,
    nextChallenge: current.challenges.find((c) => !solved[c.id]),
    fresh: Object.keys(solved).length === 0,
    complete: required.length > 0 && required.every(cleared),
    status(w) {
      if (!unlocked(w)) return "locked";
      if (cleared(w)) return "cleared";
      if (w === current) return "current";
      return solvedIn(w, solved) > 0 ? "progress" : "open";
    },
    gate: (w) => gateOf(worlds, w),
    toUnlock(w) {
      const gate = gateOf(worlds, w);
      if (!gate || unlocked(w)) return 0;
      return Math.max(0, Math.ceil(gate.challenges.length * UNLOCK_RATIO) - solvedIn(gate, solved));
    },
  };
}
