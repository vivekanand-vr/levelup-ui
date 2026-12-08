import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SettingsState, Theme } from "@/core/types";
import { progressImported } from "./progressSlice";

export interface Settings extends SettingsState {
  theme: Theme;
}

export const initialSettings: Settings = { unlockAll: false, ts: false, theme: "dark" };

const settingsSlice = createSlice({
  name: "settings",
  initialState: initialSettings,
  reducers: {
    unlockAllSet(state, { payload }: PayloadAction<boolean>) {
      state.unlockAll = payload;
    },
    tsSet(state, { payload }: PayloadAction<boolean>) {
      state.ts = payload;
    },
    themeToggled(state) {
      state.theme = state.theme === "dark" ? "light" : "dark";
    },
  },
  extraReducers: (builder) => {
    // An imported progress file also carries the two settings that used to be saved with it.
    builder.addCase(progressImported, (state, { payload }) => {
      if (typeof payload.unlockAll === "boolean") state.unlockAll = payload.unlockAll;
      if (typeof payload.ts === "boolean") state.ts = payload.ts;
    });
  },
});

export const { unlockAllSet, tsSet, themeToggled } = settingsSlice.actions;
export const settingsReducer = settingsSlice.reducer;
