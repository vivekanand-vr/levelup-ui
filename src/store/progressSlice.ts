import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Files } from "@/worlds";
import type { Mode, ProgressState, SettingsState } from "@/core/types";
import { seedReviews, type ReviewData } from "@/core/review";
import type { GameState } from "./gameSlice";

export const initialProgress: ProgressState = {
  solved: {},
  revealed: {},
  hints: {},
  drafts: {},
  days: [],
  playground: {},
  reviews: {},
  runs: {},
  stages: {},
};

/** The shape of an exported / saved progress file. */
export type PersistedData = ProgressState & GameState & Pick<SettingsState, "unlockAll" | "ts">;

const progressSlice = createSlice({
  name: "progress",
  initialState: initialProgress,
  reducers: {
    challengeSolved(state, { payload }: PayloadAction<{ id: string; xp: number; at: number; day: string; review: ReviewData }>) {
      state.solved[payload.id] = { xp: payload.xp, at: payload.at };
      if (!state.days.includes(payload.day)) state.days.push(payload.day);
      state.reviews[payload.id] = payload.review;
      delete state.runs[payload.id];
    },
    /** The tests were run once more (counted until the challenge is passed). */
    testRan(state, { payload: id }: PayloadAction<string>) {
      state.runs[id] = (state.runs[id] ?? 0) + 1;
    },
    /** A solved challenge was passed again in Practice: its next review is scheduled. */
    reviewRecorded(state, { payload }: PayloadAction<{ id: string; review: ReviewData; day: string }>) {
      state.reviews[payload.id] = payload.review;
      delete state.runs[payload.id];
      if (!state.days.includes(payload.day)) state.days.push(payload.day);
    },
    /** A stage of an interview question was passed: its next follow-up is shown from now on. */
    stageReached(state, { payload }: PayloadAction<{ id: string; stage: number }>) {
      state.stages[payload.id] = Math.max(state.stages[payload.id] ?? 0, payload.stage);
    },
    hintShown(state, { payload }: PayloadAction<{ id: string; count: number }>) {
      state.hints[payload.id] = payload.count;
    },
    solutionRevealed(state, { payload: id }: PayloadAction<string>) {
      state.revealed[id] = true;
    },
    draftSaved(state, { payload }: PayloadAction<{ key: string; files: Files }>) {
      state.drafts[payload.key] = payload.files;
    },
    draftCleared(state, { payload: key }: PayloadAction<string>) {
      delete state.drafts[key];
    },
    playgroundSaved(state, { payload }: PayloadAction<{ mode: Mode; files: Files }>) {
      state.playground[payload.mode] = { files: payload.files };
    },
    playgroundCleared(state, { payload: mode }: PayloadAction<Mode>) {
      delete state.playground[mode];
    },
    /** Replace progress with an imported file (unknown keys are ignored). */
    progressImported(_state, { payload }: PayloadAction<Partial<PersistedData>>) {
      const solved = payload.solved ?? {};
      const hints = payload.hints ?? {};
      const revealed = payload.revealed ?? {};
      return {
        solved,
        revealed,
        hints,
        drafts: payload.drafts ?? {},
        days: payload.days ?? [],
        playground: payload.playground ?? {},
        // an older file has no reviews: solved challenges get one, scheduled from the day they were solved
        reviews: seedReviews(solved, hints, revealed, payload.reviews ?? {}),
        runs: payload.runs ?? {},
        stages: payload.stages ?? {},
      };
    },
  },
});

export const {
  challengeSolved,
  testRan,
  reviewRecorded,
  stageReached,
  hintShown,
  solutionRevealed,
  draftSaved,
  draftCleared,
  playgroundSaved,
  playgroundCleared,
  progressImported,
} = progressSlice.actions;
export const progressReducer = progressSlice.reducer;
