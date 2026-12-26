import { createSelector } from "@reduxjs/toolkit";
import { courseSolved } from "@/core/catalog";
import type { RootState } from "./index";

export const selectTs = (s: RootState) => s.settings.ts;
export const selectUnlockAll = (s: RootState) => s.settings.unlockAll;
export const selectTheme = (s: RootState) => s.settings.theme;
export const selectSolved = (s: RootState) => s.progress.solved;
/** Solved challenges of the course only (not the interview track): what rank, XP and the map count. */
export const selectCourseSolved = createSelector([selectSolved], courseSolved);
export const selectRevealed = (s: RootState) => s.progress.revealed;
export const selectDays = (s: RootState) => s.progress.days;

export const selectReviews = (s: RootState) => s.progress.reviews;
export const selectGame = (s: RootState) => s.game;
export const selectAchievements = (s: RootState) => s.game.achievements;
export const selectSpeedruns = (s: RootState) => s.game.speedruns;
