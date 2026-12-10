/** The content contract every world follows. See docs/AUTHORING.md. */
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
}

export interface World extends WorldMeta {
  /** HTML with `<div data-example="name"></div>` slots. */
  lesson: string;
  examples: Examples;
  challenges: Challenge[];
}
