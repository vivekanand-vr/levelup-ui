import { afterEach, describe, expect, it, vi } from "vitest";
import { STORAGE_KEY } from "@/core/constants";
import { DAILY_BONUS } from "@/core/daily";
import { dayStr } from "@/core/progress";
import { addDays } from "@/core/review";
import { speedrunKey } from "@/core/speedrun";
import { WORLDS } from "@/worlds";
import { makeStore } from "@/store";
import { attachPersistence, loadPreloadedState, toPersisted } from "@/store/persistence";
import { hintShown, progressImported, solutionRevealed, testRan } from "@/store/progressSlice";
import { ensureDailyPick, checkAchievements, recordSolve, recordSpeedrun } from "@/store/thunks";

const storage = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data,
  } as unknown as Storage & { data: Map<string, string> };
};
const fresh = (initial?: Record<string, string>) => makeStore(loadPreloadedState(storage(initial)));
const [w0] = WORLDS;
const [c1, c2, c3] = w0.challenges;
const today = () => dayStr(new Date());
/** Every message the store shows as a toast (only one is held in state at a time, so watch for changes). */
function watchToasts(store: ReturnType<typeof fresh>): string[] {
  const seen: string[] = [];
  store.subscribe(() => {
    const t = store.getState().ui.toast;
    if (t && seen[seen.length - 1] !== t.message) seen.push(t.message);
  });
  return seen;
}

afterEach(() => vi.useRealTimers());

describe("reviews", () => {
  it("schedules a review when a challenge is first solved: a clean solve comes back after 3 days", () => {
    const store = fresh();
    store.dispatch(testRan(c1.id));
    store.dispatch(recordSolve(c1.id));
    const review = store.getState().progress.reviews[c1.id];
    expect(review.interval).toBe(3);
    expect(review.due).toBe(addDays(today(), 3));
    expect(review.runs).toBe(1);
    expect(store.getState().progress.runs[c1.id]).toBeUndefined();
  });

  it("brings a challenge solved with a hint back sooner than one solved cleanly", () => {
    const store = fresh();
    store.dispatch(hintShown({ id: c2.id, count: 1 }));
    store.dispatch(recordSolve(c1.id));
    store.dispatch(recordSolve(c2.id));
    const { reviews } = store.getState().progress;
    expect(reviews[c2.id].due < reviews[c1.id].due).toBe(true);
    expect(reviews[c2.id].hints).toBe(1);
  });

  it("rates by how many test runs it took, and a revealed solution comes back tomorrow", () => {
    const store = fresh();
    for (let i = 0; i < 4; i++) store.dispatch(testRan(c1.id));
    store.dispatch(recordSolve(c1.id));
    expect(store.getState().progress.reviews[c1.id].interval).toBe(1); // 4 runs: rated 3
    store.dispatch(solutionRevealed(c2.id));
    store.dispatch(recordSolve(c2.id));
    expect(store.getState().progress.reviews[c2.id]).toMatchObject({ interval: 1, revealed: true });
  });

  it("passing a solved challenge again reschedules it without awarding XP", () => {
    const store = fresh();
    store.dispatch(recordSolve(c1.id));
    const xp = store.getState().progress.solved[c1.id].xp;
    store.dispatch(testRan(c1.id));
    const again = store.dispatch(recordSolve(c1.id));
    expect(again).toMatchObject({ first: false, xp: 0 });
    expect(store.getState().progress.solved[c1.id].xp).toBe(xp);
    expect(store.getState().progress.reviews[c1.id].reps).toBe(2);
    expect(store.getState().progress.reviews[c1.id].interval).toBe(6);
  });
});

describe("loading an old save", () => {
  const at = new Date(2026, 0, 5, 10).getTime();
  const oldSave = JSON.stringify({ solved: { [c1.id]: { xp: 10, at }, [c2.id]: { xp: 5, at } }, hints: { [c2.id]: 1 }, revealed: {}, drafts: {}, days: ["2026-01-05"], playground: {}, unlockAll: false, ts: false });

  it("has no review, badge or speed run data, and still loads: reviews are scheduled from the day each was solved", () => {
    const state = loadPreloadedState(storage({ [STORAGE_KEY]: oldSave }));
    expect(state.progress.reviews[c1.id].due).toBe("2026-01-08");
    expect(state.progress.reviews[c2.id].due).toBe("2026-01-06");
    expect(state.progress.runs).toEqual({});
    expect(state.game).toEqual({ achievements: {}, speedruns: {}, dailyPick: {}, dailyDone: [] });
    expect(Object.keys(state.progress.solved)).toEqual([c1.id, c2.id]);
  });

  it("an empty or damaged save loads empty", () => {
    expect(loadPreloadedState(storage()).progress.reviews).toEqual({});
    expect(loadPreloadedState(storage({ [STORAGE_KEY]: "{not json" })).game.achievements).toEqual({});
  });

  it("an old save that earned badges gets them quietly when the app starts", () => {
    vi.useFakeTimers();
    const store = fresh({ [STORAGE_KEY]: oldSave });
    const toasts = watchToasts(store);
    expect(store.getState().game.achievements).toEqual({});
    store.dispatch(checkAchievements(true));
    vi.advanceTimersByTime(10_000);
    expect(store.getState().game.achievements["first-solve"]).toBeTypeOf("number");
    expect(toasts).toEqual([]);
  });
});

describe("export and import", () => {
  it("include the review data, badges, speed runs and daily challenges, and survive a reload", () => {
    const store = fresh();
    store.dispatch(recordSolve(c1.id));
    store.dispatch(recordSpeedrun(c1.id, "js", 42_000));
    const exported = JSON.parse(JSON.stringify(toPersisted(store.getState())));
    expect(Object.keys(exported)).toEqual(expect.arrayContaining(["reviews", "runs", "achievements", "speedruns", "dailyPick", "dailyDone"]));

    const other = fresh();
    other.dispatch(progressImported(exported));
    expect(other.getState().progress.reviews).toEqual(store.getState().progress.reviews);
    expect(other.getState().game).toEqual(store.getState().game);

    // a reload: save, then load again
    const saved = storage();
    const detach = attachPersistence(store, saved, 0);
    store.dispatch(recordSolve(c2.id));
    detach();
    const reloaded = makeStore(loadPreloadedState(saved));
    expect(reloaded.getState().game).toEqual(store.getState().game);
    expect(reloaded.getState().progress.reviews).toEqual(store.getState().progress.reviews);
  });

  it("importing a file from before these features schedules the reviews, and resetting clears badges too", () => {
    const store = fresh();
    store.dispatch(progressImported({ solved: { [c1.id]: { xp: 10, at: new Date(2026, 0, 5, 10).getTime() } } }));
    expect(store.getState().progress.reviews[c1.id].due).toBe("2026-01-08");
    store.dispatch(checkAchievements(true));
    expect(Object.keys(store.getState().game.achievements)).toContain("first-solve");
    store.dispatch(progressImported({}));
    expect(store.getState().game.achievements).toEqual({});
    expect(store.getState().progress.reviews).toEqual({});
  });
});

describe("daily challenge", () => {
  it("is the same all day, even after more of the course is solved, and changes the next day", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 10, 9));
    const store = fresh();
    const first = store.dispatch(ensureDailyPick());
    expect(first).toBeDefined();
    store.dispatch(recordSolve(c1.id)); // changes what is unsolved
    expect(store.dispatch(ensureDailyPick())).toBe(first);
    vi.setSystemTime(new Date(2026, 2, 10, 23, 59));
    expect(store.dispatch(ensureDailyPick())).toBe(first);
    vi.setSystemTime(new Date(2026, 2, 11, 0, 1));
    const next = store.dispatch(ensureDailyPick());
    expect(store.getState().game.dailyPick["2026-03-10"]).toBe(first);
    expect(store.getState().game.dailyPick["2026-03-11"]).toBe(next);
  });

  it("picks from what is open and unsolved", () => {
    const store = fresh();
    const id = store.dispatch(ensureDailyPick());
    expect(w0.challenges.map((c) => c.id)).toContain(id); // only World 0 is open in a new save
  });

  it("doubles the XP of the first solve of the day's challenge, and only that one", () => {
    const store = fresh();
    const daily = store.dispatch(ensureDailyPick()) as string;
    const other = w0.challenges.find((c) => c.id !== daily)!;
    const plain = store.dispatch(recordSolve(other.id));
    const bonus = store.dispatch(recordSolve(daily));
    const base = Math.round(bonus.xp / DAILY_BONUS);
    expect(bonus.daily).toBe(true);
    expect(bonus.xp).toBe(base * DAILY_BONUS);
    expect(plain.daily).toBe(false);
    expect(store.getState().game.dailyDone).toEqual([today()]);
  });

  it("grants the Daily challenger badge", () => {
    const store = fresh();
    store.dispatch(recordSolve(store.dispatch(ensureDailyPick()) as string));
    expect(Object.keys(store.getState().game.achievements)).toContain("daily-first");
  });
});

describe("badges", () => {
  it("are granted once, with one toast that comes after the XP toast", () => {
    vi.useFakeTimers();
    const store = fresh();
    const toasts = watchToasts(store);
    store.dispatch(recordSolve(c1.id));
    expect(store.getState().game.achievements["first-solve"]).toBeTypeOf("number");
    expect(toasts).toEqual([]); // held back: the XP toast is showing
    vi.advanceTimersByTime(3000);
    expect(toasts).toEqual(["Badge unlocked: First solve"]);
    const at = store.getState().game.achievements["first-solve"];
    store.dispatch(recordSolve(c2.id));
    vi.advanceTimersByTime(3000);
    expect(store.getState().game.achievements["first-solve"]).toBe(at);
    expect(toasts.filter((m) => m.includes("First solve"))).toHaveLength(1);
  });

  it("several at once are named in one toast", () => {
    vi.useFakeTimers();
    const store = fresh();
    const toasts = watchToasts(store);
    store.dispatch(progressImported({ solved: Object.fromEntries(w0.challenges.map((c) => [c.id, { xp: 10, at: 1 }])) }));
    store.dispatch(checkAchievements());
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatch(/^\d+ badges unlocked: .*First solve.*Finished World 0/);
  });

  it("include a boss solved without help", () => {
    const boss = WORLDS.flatMap((w) => w.challenges).find((c) => c.difficulty === 4)!;
    const store = fresh();
    store.dispatch(progressImported({}));
    store.dispatch(recordSolve(boss.id));
    expect(Object.keys(store.getState().game.achievements)).toContain("boss-no-hints");
  });
});

describe("speed runs", () => {
  it("keep the best time per challenge, separately for JS and TS", () => {
    const store = fresh();
    expect(store.dispatch(recordSpeedrun(c3.id, "js", 90_000))).toEqual({ best: 90_000, improved: true });
    expect(store.dispatch(recordSpeedrun(c3.id, "js", 120_000))).toEqual({ best: 90_000, improved: false });
    expect(store.dispatch(recordSpeedrun(c3.id, "js", 60_000))).toEqual({ best: 60_000, improved: true });
    expect(store.dispatch(recordSpeedrun(c3.id, "ts", 200_000))).toEqual({ best: 200_000, improved: true });
    const { speedruns } = store.getState().game;
    expect(speedruns[speedrunKey(c3.id, "js")].best).toBe(60_000);
    expect(speedruns[speedrunKey(c3.id, "ts")].best).toBe(200_000);
  });

  it("grant the first speed run badge", () => {
    const store = fresh();
    store.dispatch(recordSpeedrun(c3.id, "js", 1000));
    expect(Object.keys(store.getState().game.achievements)).toContain("speedrun-first");
  });
});
