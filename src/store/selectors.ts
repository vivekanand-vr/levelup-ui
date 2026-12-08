import type { RootState } from "./index";

export const selectTs = (s: RootState) => s.settings.ts;
export const selectUnlockAll = (s: RootState) => s.settings.unlockAll;
export const selectTheme = (s: RootState) => s.settings.theme;
export const selectSolved = (s: RootState) => s.progress.solved;
export const selectRevealed = (s: RootState) => s.progress.revealed;
export const selectDays = (s: RootState) => s.progress.days;
