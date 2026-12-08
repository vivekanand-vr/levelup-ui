import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Toast {
  id: number;
  message: string;
  /** A Lucide icon name registered in components/ui/icons.ts. */
  icon: string;
  ms: number;
}

interface UiState {
  toast: Toast | null;
  drawerOpen: boolean;
}

let nextToastId = 1;

const uiSlice = createSlice({
  name: "ui",
  initialState: { toast: null, drawerOpen: false } as UiState,
  reducers: {
    toastShown: {
      reducer(state, { payload }: PayloadAction<Toast>) {
        state.toast = payload;
      },
      prepare(message: string, icon = "sparkles", ms = 2600) {
        return { payload: { id: nextToastId++, message, icon, ms } };
      },
    },
    toastDismissed(state, { payload: id }: PayloadAction<number>) {
      if (state.toast?.id === id) state.toast = null;
    },
    drawerSet(state, { payload }: PayloadAction<boolean | undefined>) {
      state.drawerOpen = payload ?? !state.drawerOpen;
    },
  },
});

export const { toastShown, toastDismissed, drawerSet } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
