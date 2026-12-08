import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Files } from "@/worlds";
import type { Mode, ProgressState, SettingsState } from "@/core/types";

export const initialProgress: ProgressState = {
  solved: {},
  revealed: {},
  hints: {},
  drafts: {},
  days: [],
  playground: {},
};

/** The shape of an exported / saved progress file. */
export type PersistedData = ProgressState & Pick<SettingsState, "unlockAll" | "ts">;

const progressSlice = createSlice({
  name: "progress",
  initialState: initialProgress,
  reducers: {
    challengeSolved(state, { payload }: PayloadAction<{ id: string; xp: number; at: number; day: string }>) {
      state.solved[payload.id] = { xp: payload.xp, at: payload.at };
      if (!state.days.includes(payload.day)) state.days.push(payload.day);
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
      return {
        solved: payload.solved ?? {},
        revealed: payload.revealed ?? {},
        hints: payload.hints ?? {},
        drafts: payload.drafts ?? {},
        days: payload.days ?? [],
        playground: payload.playground ?? {},
      };
    },
  },
});

export const {
  challengeSolved,
  hintShown,
  solutionRevealed,
  draftSaved,
  draftCleared,
  playgroundSaved,
  playgroundCleared,
  progressImported,
} = progressSlice.actions;
export const progressReducer = progressSlice.reducer;
