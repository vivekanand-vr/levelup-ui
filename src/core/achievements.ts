import type { Difficulty, WorldSummary } from "@/worlds";
import { streak } from "./progress";
import type { SpeedrunRecord } from "./speedrun";
import type { SolvedEntry } from "./types";

export interface Badge {
  id: string;
  title: string;
  description: string;
  /** A name registered in components/ui/icons.ts. */
  icon: string;
}

/** What the rules look at: a plain snapshot of the learner's progress. */
export interface Snapshot {
  solved: Record<string, SolvedEntry>;
  hints: Record<string, boolean | number>;
  revealed: Record<string, boolean>;
  days: readonly string[];
  speedruns: Record<string, SpeedrunRecord>;
  /** Days on which the daily challenge was completed. */
  dailyDone: readonly string[];
  worlds: readonly WorldSummary[];
  now: Date;
}

interface Rule extends Badge {
  earned: (s: Snapshot) => boolean;
}

const solvedCount = (s: Snapshot) => Object.keys(s.solved).length;
const usedHelp = (s: Snapshot, id: string) => !!s.hints[id] || !!s.revealed[id];
/** Solved with no hint and without looking at the solution. */
const cleanSolves = (s: Snapshot) => Object.keys(s.solved).filter((id) => !usedHelp(s, id));
const difficultyOf = (s: Snapshot, id: string): Difficulty | undefined => {
  for (const w of s.worlds) for (const c of w.challenges) if (c.id === id) return c.difficulty;
};

const STATIC_RULES: Rule[] = [
  { id: "first-solve", title: "First solve", description: "Pass your first challenge.", icon: "check", earned: (s) => solvedCount(s) >= 1 },
  { id: "ten-solves", title: "Warming up", description: "Solve 10 challenges.", icon: "list-checks", earned: (s) => solvedCount(s) >= 10 },
  { id: "fifty-solves", title: "In the flow", description: "Solve 50 challenges.", icon: "zap", earned: (s) => solvedCount(s) >= 50 },
  { id: "hundred-solves", title: "Centurion", description: "Solve 100 challenges.", icon: "crown", earned: (s) => solvedCount(s) >= 100 },
  { id: "streak-3", title: "On a roll", description: "Solve something three days in a row.", icon: "flame", earned: (s) => streak(s.days, s.now) >= 3 },
  { id: "streak-7", title: "A week of React", description: "Keep a 7-day streak.", icon: "flame", earned: (s) => streak(s.days, s.now) >= 7 },
  { id: "streak-30", title: "A month of React", description: "Keep a 30-day streak.", icon: "flame", earned: (s) => streak(s.days, s.now) >= 30 },
  {
    id: "boss-no-hints",
    title: "Boss slayer",
    description: "Solve a boss challenge without hints or the solution.",
    icon: "swords",
    earned: (s) => cleanSolves(s).some((id) => difficultyOf(s, id) === 4),
  },
  {
    id: "clean-ten",
    title: "No help needed",
    description: "Solve 10 challenges without hints or the solution.",
    icon: "lightbulb",
    earned: (s) => cleanSolves(s).length >= 10,
  },
  { id: "daily-first", title: "Daily challenger", description: "Complete a daily challenge.", icon: "sparkles", earned: (s) => s.dailyDone.length >= 1 },
  { id: "daily-seven", title: "Regular", description: "Complete 7 daily challenges.", icon: "sparkles", earned: (s) => s.dailyDone.length >= 7 },
  { id: "speedrun-first", title: "Against the clock", description: "Finish a speed run.", icon: "gauge", earned: (s) => Object.keys(s.speedruns).length >= 1 },
  { id: "speedrun-five", title: "Quick hands", description: "Set speed run times on 5 challenges.", icon: "gauge", earned: (s) => Object.keys(s.speedruns).length >= 5 },
];

/** One badge per world: every challenge in it solved. */
const worldRule = (w: WorldSummary): Rule => ({
  id: `world-${w.id}`,
  title: w.track ? `Hired: ${w.title}` : `Finished World ${w.id}`,
  description: w.track ? `Solve every interview question in ${w.title}.` : `Solve every challenge in ${w.title}.`,
  icon: w.icon,
  earned: (s) => w.challenges.length > 0 && w.challenges.every((c) => s.solved[c.id]),
});

/** Every badge there is, for a list of worlds. */
export const rulesFor = (worlds: readonly WorldSummary[]): Rule[] => [...STATIC_RULES, ...worlds.map(worldRule)];
export const badgesFor = (worlds: readonly WorldSummary[]): Badge[] => rulesFor(worlds).map(({ id, title, description, icon }) => ({ id, title, description, icon }));

/** The ids of the badges whose rule holds now and that are not unlocked yet. */
export function newlyEarned(snapshot: Snapshot, unlocked: Readonly<Record<string, number>>): string[] {
  return rulesFor(snapshot.worlds)
    .filter((r) => !unlocked[r.id] && r.earned(snapshot))
    .map((r) => r.id);
}
