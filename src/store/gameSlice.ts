import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SpeedrunRecord } from "@/core/speedrun";
import { progressImported, type PersistedData } from "./progressSlice";

/** Game features, saved with the progress: badges, speed run records, and the daily challenge. */
export interface GameState {
  /** Badge id -> when it was unlocked (epoch ms). A badge is granted once. */
  achievements: Record<string, number>;
  /** `challengeId:mode` -> the best speed run time. */
  speedruns: Record<string, SpeedrunRecord>;
  /** Day (YYYY-MM-DD) -> the challenge chosen for it. Kept, so the day's challenge never changes after it was shown. */
  dailyPick: Record<string, string>;
  /** Days on which the day's challenge was completed. */
  dailyDone: string[];
}

export const initialGame: GameState = { achievements: {}, speedruns: {}, dailyPick: {}, dailyDone: [] };

const gameSlice = createSlice({
  name: "game",
  initialState: initialGame,
  reducers: {
    achievementsUnlocked(state, { payload }: PayloadAction<{ ids: string[]; at: number }>) {
      for (const id of payload.ids) state.achievements[id] ??= payload.at;
    },
    speedrunRecorded(state, { payload }: PayloadAction<{ key: string; record: SpeedrunRecord }>) {
      state.speedruns[payload.key] = payload.record;
    },
    dailyPicked(state, { payload }: PayloadAction<{ day: string; id: string }>) {
      state.dailyPick[payload.day] ??= payload.id;
    },
    dailyCompleted(state, { payload: day }: PayloadAction<string>) {
      if (!state.dailyDone.includes(day)) state.dailyDone.push(day);
    },
  },
  extraReducers: (builder) => {
    // importing (or resetting) progress replaces the game state too
    builder.addCase(progressImported, (_state, { payload }: PayloadAction<Partial<PersistedData>>) => ({
      achievements: payload.achievements ?? {},
      speedruns: payload.speedruns ?? {},
      dailyPick: payload.dailyPick ?? {},
      dailyDone: payload.dailyDone ?? [],
    }));
  },
});

export const { achievementsUnlocked, speedrunRecorded, dailyPicked, dailyCompleted } = gameSlice.actions;
export const gameReducer = gameSlice.reducer;
