/** The content contract every world follows. See docs/AUTHORING.md. */
import type { FunctionComponent } from "react";
import type { MDXComponents } from "mdx/types";
import type { LibraryName } from "../sandbox/libraries";

/** File name -> source code. */
export type Files = Record<string, string>;

export type Difficulty = 1 | 2 | 3 | 4;

export interface WorldMeta {
  id: number;
  title: string;
  /** A Lucide icon name registered in `components/ui/icons.ts`. */
  icon: string;
  tagline: string;
  keywords?: string[];
  /**
   * Optional libraries (src/sandbox/libraries.json) the world's challenges, tests and lesson examples may import,
   * for example `["@reduxjs/toolkit", "react-redux"]`. They load only when the world is opened.
   */
  libs?: LibraryName[];
  /**
   * Position on the map and in the unlock chain; defaults to `id`. Worlds are never renumbered (saved progress is
   * keyed by challenge ids), so a world added later can be placed anywhere with, say, `order: 13.5`.
   */
  order?: number;
  /** The last world: solving its last challenge shows a summary of the whole course and offers the project as a download. */
  finale?: boolean;
  /** Not part of the unlock chain: opened by the same world as the next required world, and not needed to go on. */
  optional?: boolean;
  /**
   * A world outside the map: "interview" worlds are the levels of the interview track (/interview). They are always
   * open, gate nothing, and count towards neither the rank nor the course totals.
   */
  track?: "interview";
}

/** A runnable / readable code sample inside a lesson, referenced by `<div data-example="name">`. */
export type ExampleSpec =
  | string
  | {
      code: string;
      /** File name shown on the sample; defaults to App.jsx (App.tsx for `ts` samples). */
      file?: string;
      /** A .tsx example, shown only in TypeScript mode. */
      ts?: boolean;
      /** Shown, but without a Run button. */
      norun?: boolean;
      /** Allowed to log React warnings (used by the verifier). */
      warns?: boolean;
    };
export type Examples = Record<string, ExampleSpec>;

export interface Solution {
  label?: string;
  /** Only the files this solution changes; merged over the starter files. */
  files?: Files;
  /** TypeScript-mode version of `files`. */
  ts?: Files;
  /** HTML shown under the code. */
  note?: string;
}

/** A classic wrong answer: it must fail at least one test. */
export interface Trap {
  files: Files;
  label?: string;
}

/** What the interviewer asks next. It is shown, and its tests run, once everything before it passes. */
export interface FollowUp {
  title: string;
  /** HTML. */
  prompt: string;
  /** Added to the challenge's own tests, so helpers declared there are in scope. */
  tests: string;
}

export interface Challenge {
  id: string;
  title: string;
  difficulty: Difficulty;
  /** HTML. */
  prompt: string;
  files: Files;
  /** Entry file; defaults to the first file. */
  entry?: string;
  /** Starter overrides in TypeScript mode. */
  tsFiles?: Files;
  /** Test source run inside the sandbox (see AUTHORING.md for what is in scope). */
  tests: string;
  /** One hint or several, revealed one at a time. HTML. */
  hint?: string | string[];
  solutions: Solution[];
  traps?: Trap[];
  /** HTML shown under the solutions. */
  explain?: string;
  /** Companies whose candidates reported this question (interview track; sources in docs/INTERVIEW-QUESTIONS.md). */
  companies?: string[];
  /** Later stages of the same task. The solutions must pass all of them; the challenge is solved when they all pass. */
  followUps?: FollowUp[];
}

/** A lesson written as MDX (`lesson.mdx`): a component that takes the lesson components (see features/world/lesson). */
export type LessonComponent = FunctionComponent<{ components?: MDXComponents }>;

/** The whole world: its content is loaded on demand (see `loadWorld`). */
export interface World extends WorldMeta {
  /** Either HTML with `<div data-example="name"></div>` slots, or an MDX component. */
  lesson: string | LessonComponent;
  examples: Examples;
  challenges: Challenge[];
}

/** What the map, the sidebar, unlocking and XP need to know about a challenge. */
export interface ChallengeSummary extends Pick<Challenge, "id" | "title" | "difficulty" | "companies"> {
  /** How many follow-up stages it has. */
  followUps?: number;
}

/** A world without its content: small, generated into `manifest.json` and loaded with the app. */
export interface WorldSummary extends WorldMeta {
  challenges: ChallengeSummary[];
}
