import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/hooks/useToast";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import { toPersisted } from "@/store/persistence";
import { progressImported, type PersistedData } from "@/store/progressSlice";
import { selectUnlockAll } from "@/store/selectors";
import { tsSet, unlockAllSet } from "@/store/settingsSlice";

/** Footer of the map: unlock-all switch and progress export / import / reset. */
export function MapSettings() {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const toast = useToast();
  const unlockAll = useAppSelector(selectUnlockAll);
  const fileInput = useRef<HTMLInputElement>(null);

  function exportProgress() {
    const { progress, settings, game } = store.getState();
    const url = URL.createObjectURL(new Blob([JSON.stringify(toPersisted({ progress, settings, game }))], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "levelup-ui-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importProgress(file: File | undefined) {
    if (!file) return;
    try {
      const data: unknown = JSON.parse(await file.text());
      if (typeof data !== "object" || data === null || Array.isArray(data)) throw new Error("not an object");
      dispatch(progressImported(data as Partial<PersistedData>));
      toast("Progress imported", "check");
    } catch {
      toast("That file is not a progress export", "triangle-alert");
    }
  }

  function reset() {
    if (!window.confirm("Erase all progress, XP and saved code?")) return;
    dispatch(progressImported({}));
    dispatch(unlockAllSet(false));
    dispatch(tsSet(false));
    toast("Progress erased", "trash-2");
  }

  return (
    <div className="mt-14 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-line bg-surface px-5 py-3.5 text-[0.86rem] text-muted max-sm:mt-10 max-sm:px-4">
      <span className="inline-flex items-center gap-2 font-medium text-fg">
        <Icon name="gauge" className="text-accent-text" />
        Progress
      </span>
      <span className="h-5 w-px bg-line max-sm:hidden" />
      <Switch checked={unlockAll} onChange={(v) => dispatch(unlockAllSet(v))}>
        Unlock all worlds
      </Switch>
      <span className="flex-1" />
      <Button variant="ghost" onClick={exportProgress}>
        <Icon name="download" />
        Export progress
      </Button>
      <Button variant="ghost" onClick={() => fileInput.current?.click()}>
        <Icon name="upload" />
        Import
      </Button>
      <input
        ref={fileInput}
        type="file"
        accept=".json"
        hidden
        onChange={(e) => {
          void importProgress(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <Button variant="ghost" onClick={reset}>
        <Icon name="trash-2" />
        Reset
      </Button>
    </div>
  );
}
