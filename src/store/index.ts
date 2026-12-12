import { configureStore, type ThunkAction, type UnknownAction } from "@reduxjs/toolkit";
import { gameReducer } from "./gameSlice";
import { progressReducer } from "./progressSlice";
import { settingsReducer } from "./settingsSlice";
import { uiReducer } from "./uiSlice";
import type { Preloaded } from "./persistence";

/** Build a store. The app passes saved state in (see main.tsx); tests start empty or pass their own. */
export function makeStore(preloadedState?: Preloaded) {
  return configureStore({
    reducer: { progress: progressReducer, settings: settingsReducer, game: gameReducer, ui: uiReducer },
    preloadedState,
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>;
