import { useCallback } from "react";
import { useAppDispatch } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";

/** `toast("Saved", "check")` shows a short message at the bottom of the screen. */
export function useToast() {
  const dispatch = useAppDispatch();
  return useCallback((message: string, icon?: string, ms?: number) => dispatch(toastShown(message, icon, ms)), [dispatch]);
}
