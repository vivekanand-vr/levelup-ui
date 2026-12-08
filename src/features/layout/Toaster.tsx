import { useEffect } from "react";
import { Icon } from "@/components/ui/Icon";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toastDismissed } from "@/store/uiSlice";

/** Shows the current toast (see `useToast`) for a few seconds. */
export function Toaster() {
  const toast = useAppSelector((s) => s.ui.toast);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dispatch(toastDismissed(toast.id)), toast.ms);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;
  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 z-30 flex max-w-[calc(100vw-32px)] animate-[rq-pop_0.25s_ease-out] items-center gap-2 rounded-[10px] border border-line-strong bg-surface px-4 py-2.5 text-[0.88rem] font-medium shadow-pop"
    >
      <Icon name={toast.icon} className="text-accent-text" />
      <span>{toast.message}</span>
    </div>
  );
}
