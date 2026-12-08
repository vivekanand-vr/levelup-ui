import { STORAGE_KEY, THEME_KEY } from "@/core/constants";
import type { ProgressState, Theme } from "@/core/types";
import { initialProgress, type PersistedData } from "./progressSlice";
import { initialSettings, type Settings } from "./settingsSlice";

export interface Preloaded {
  progress: ProgressState;
  settings: Settings;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Read saved progress, tolerating missing / older / damaged data. */
export function loadPreloadedState(storage: Storage = localStorage): Preloaded {
  let raw: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) || "{}");
    if (isObject(parsed)) raw = parsed;
  } catch {
    /* damaged save: start fresh */
  }
  const obj = (k: string) => (isObject(raw[k]) ? (raw[k] as never) : ({} as never));
  const savedTheme = storage.getItem(THEME_KEY);
  const theme: Theme =
    savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
  return {
    progress: {
      ...initialProgress,
      solved: obj("solved"),
      revealed: obj("revealed"),
      hints: obj("hints"),
      drafts: obj("drafts"),
      playground: obj("playground"),
      days: Array.isArray(raw.days) ? (raw.days as string[]) : [],
    },
    settings: { ...initialSettings, unlockAll: raw.unlockAll === true, ts: raw.ts === true, theme },
  };
}

/** The saved / exported format: the same JSON the first version wrote. */
export const toPersisted = (state: Preloaded): PersistedData => ({
  ...state.progress,
  unlockAll: state.settings.unlockAll,
  ts: state.settings.ts,
});

interface Persistable {
  getState(): Preloaded;
  subscribe(listener: () => void): () => void;
}

/** Save to localStorage after changes (debounced, so typing in the editor does not write on every key). */
export function attachPersistence(store: Persistable, storage: Storage = localStorage, delayMs = 250): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let last: Preloaded = { progress: store.getState().progress, settings: store.getState().settings };
  const flush = () => {
    clearTimeout(timer);
    timer = undefined;
    const s = store.getState();
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(toPersisted(s)));
      storage.setItem(THEME_KEY, s.settings.theme);
    } catch {
      /* storage full or blocked: progress simply is not saved */
    }
  };
  const unsubscribe = store.subscribe(() => {
    const s = store.getState();
    if (s.progress === last.progress && s.settings === last.settings) return;
    last = { progress: s.progress, settings: s.settings };
    clearTimeout(timer);
    timer = setTimeout(flush, delayMs);
  });
  const onHide = () => timer !== undefined && flush();
  addEventListener("pagehide", onHide);
  return () => {
    unsubscribe();
    removeEventListener("pagehide", onHide);
    if (timer !== undefined) flush();
  };
}
