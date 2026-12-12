import { describe, expect, it, vi } from "vitest";
import { STORAGE_KEY, THEME_KEY } from "@/core/constants";
import { WORLDS } from "@/worlds";
import { makeStore } from "@/store";
import { attachPersistence, loadPreloadedState, toPersisted } from "@/store/persistence";
import { draftSaved, hintShown, progressImported, solutionRevealed } from "@/store/progressSlice";
import { themeToggled, tsSet } from "@/store/settingsSlice";
import { recordSolve } from "@/store/thunks";
import { toastDismissed, toastShown } from "@/store/uiSlice";

const fakeStorage = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data,
  } as unknown as Storage & { data: Map<string, string> };
};

const newStore = () => makeStore(loadPreloadedState(fakeStorage()));
const first = WORLDS[0].challenges[0];

describe("recordSolve", () => {
  it("awards the challenge's XP once and starts a streak", () => {
    const store = newStore();
    const result = store.dispatch(recordSolve(first.id));
    expect(result.first).toBe(true);
    expect(result.xp).toBe(10);
    expect(store.getState().progress.solved[first.id].xp).toBe(10);
    expect(store.getState().progress.days).toHaveLength(1);

    const again = store.dispatch(recordSolve(first.id));
    expect(again.first).toBe(false);
    expect(store.getState().progress.solved[first.id].xp).toBe(10);
  });

  it("halves XP after a hint and gives none after revealing the solution", () => {
    const store = newStore();
    store.dispatch(hintShown({ id: first.id, count: 1 }));
    expect(store.dispatch(recordSolve(first.id)).xp).toBe(5);

    const second = WORLDS[0].challenges[1];
    store.dispatch(solutionRevealed(second.id));
    expect(store.dispatch(recordSolve(second.id)).xp).toBe(0);
  });

  it("reports the world it unlocks", () => {
    const store = newStore();
    const [w0, w1] = WORLDS;
    const need = Math.ceil(w0.challenges.length * 0.6);
    const results = w0.challenges.slice(0, need).map((c) => store.dispatch(recordSolve(c.id)));
    expect(results.slice(0, -1).every((r) => !r.newlyUnlocked)).toBe(true);
    expect(results[results.length - 1].newlyUnlocked).toBe(w1);
  });
});

describe("settings and ui", () => {
  it("toggles theme and TypeScript mode", () => {
    const store = newStore();
    const theme = store.getState().settings.theme;
    store.dispatch(themeToggled());
    expect(store.getState().settings.theme).not.toBe(theme);
    store.dispatch(tsSet(true));
    expect(store.getState().settings.ts).toBe(true);
  });

  it("shows and dismisses toasts by id", () => {
    const store = newStore();
    store.dispatch(toastShown("Hello", "check"));
    const toast = store.getState().ui.toast!;
    expect(toast.message).toBe("Hello");
    store.dispatch(toastDismissed(toast.id + 99)); // a stale id does nothing
    expect(store.getState().ui.toast).not.toBeNull();
    store.dispatch(toastDismissed(toast.id));
    expect(store.getState().ui.toast).toBeNull();
  });

  it("importing progress replaces it, including the saved settings", () => {
    const store = newStore();
    store.dispatch(recordSolve(first.id));
    store.dispatch(progressImported({ solved: { x: { xp: 7, at: 1 } }, ts: true }));
    expect(Object.keys(store.getState().progress.solved)).toEqual(["x"]);
    expect(store.getState().settings.ts).toBe(true);
  });
});

describe("persistence", () => {
  it("loads what the first version saved, ignoring junk", () => {
    const storage = fakeStorage({
      [STORAGE_KEY]: JSON.stringify({ solved: { a: { xp: 10, at: 1 } }, ts: true, unlockAll: true, days: ["2026-01-01"], drafts: 5 }),
      [THEME_KEY]: "light",
    });
    const s = loadPreloadedState(storage);
    expect(s.progress.solved.a.xp).toBe(10);
    expect(s.progress.drafts).toEqual({});
    expect(s.settings).toMatchObject({ ts: true, unlockAll: true, theme: "light" });
  });

  it("survives a damaged save", () => {
    const s = loadPreloadedState(fakeStorage({ [STORAGE_KEY]: "{not json" }));
    expect(s.progress.solved).toEqual({});
  });

  it("saves after changes (debounced) in the same format it loads", () => {
    vi.useFakeTimers();
    const storage = fakeStorage();
    const store = newStore();
    const detach = attachPersistence(store, storage, 100);
    store.dispatch(draftSaved({ key: "k:js", files: { "App.jsx": "x" } }));
    store.dispatch(draftSaved({ key: "k:js", files: { "App.jsx": "xy" } }));
    expect(storage.data.has(STORAGE_KEY)).toBe(false);
    vi.advanceTimersByTime(100);
    expect(JSON.parse(storage.data.get(STORAGE_KEY)!)).toEqual(toPersisted(store.getState()));
    expect(JSON.parse(storage.data.get(STORAGE_KEY)!).drafts["k:js"]).toEqual({ "App.jsx": "xy" });
    detach();
    vi.useRealTimers();
  });
});
