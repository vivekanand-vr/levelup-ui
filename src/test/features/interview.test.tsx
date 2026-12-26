import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { routes } from "@/app/router";
import { CHALLENGE_BY_ID, CHALLENGES, courseSolved, INTERVIEW_CHALLENGES, nextWorldOf, TOTAL_XP } from "@/core/catalog";
import { testNames, testsOf } from "@/core/files";
import { isWorldUnlocked } from "@/core/progress";
import { companyCounts, filterQuestions } from "@/features/interview/filter";
import { makeStore } from "@/store";
import { loadPreloadedState } from "@/store/persistence";
import { progressImported, stageReached } from "@/store/progressSlice";
import { selectCourseSolved, selectSolved } from "@/store/selectors";
import { recordSolve } from "@/store/thunks";
import { INTERVIEW_WORLDS, WORLDS } from "@/worlds";

const runTestsInFrame = vi.hoisted(() => vi.fn());
vi.mock("@/sandbox/runTests", () => ({ runTestsInFrame }));

const all = { company: "", level: "", query: "" };

function mount(path: string) {
  const store = makeStore(loadPreloadedState({ getItem: () => null } as unknown as Storage));
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return { store, router };
}

describe("the interview track in the catalog", () => {
  it("is kept out of the course", () => {
    expect(INTERVIEW_WORLDS.map((w) => w.track)).toEqual(INTERVIEW_WORLDS.map(() => "interview"));
    expect(WORLDS.some((w) => w.track)).toBe(false);
    const ids = new Set(CHALLENGES.map((e) => e.challenge.id));
    for (const { challenge } of INTERVIEW_CHALLENGES) {
      expect(ids.has(challenge.id)).toBe(false);
      expect(CHALLENGE_BY_ID.has(challenge.id)).toBe(true);
    }
    expect(TOTAL_XP).toBeGreaterThan(0);
  });

  it("is open from the start, level after level", () => {
    for (const w of INTERVIEW_WORLDS) expect(isWorldUnlocked(WORLDS, w, {}, false)).toBe(true);
    expect(nextWorldOf(INTERVIEW_WORLDS[0])).toBe(INTERVIEW_WORLDS[1]);
    expect(nextWorldOf(INTERVIEW_WORLDS.at(-1)!)).toBeUndefined();
    expect(nextWorldOf(WORLDS.at(-1)!)).toBeUndefined();
  });

  it("names companies in the reported rounds only, not in our Next.js versions", () => {
    const next = INTERVIEW_WORLDS.find((w) => w.title === "Next.js twists")!;
    expect(next.challenges.length).toBeGreaterThan(0);
    expect(next.challenges.some((c) => c.companies)).toBe(false);
    expect(INTERVIEW_CHALLENGES.filter((e) => e.challenge.companies).length).toBeGreaterThan(50);
  });
});

describe("filterQuestions", () => {
  it("combines company, level and text", () => {
    const uber = filterQuestions(INTERVIEW_CHALLENGES, { ...all, company: "Uber" });
    expect(uber.length).toBeGreaterThan(5);
    expect(uber.every((e) => e.challenge.companies!.includes("Uber"))).toBe(true);
    const senior = filterQuestions(INTERVIEW_CHALLENGES, { ...all, company: "Uber", level: "31" });
    expect(senior.length).toBeLessThan(uber.length);
    expect(senior.every((e) => e.world.id === 31)).toBe(true);
    expect(filterQuestions(INTERVIEW_CHALLENGES, { ...all, query: "UBER kanban" }).map((e) => e.challenge.id)).toEqual(["w31-01"]);
    expect(filterQuestions(INTERVIEW_CHALLENGES, { ...all, query: "nothing like this" })).toEqual([]);
  });

  it("counts the questions per company, the most asked first", () => {
    const counts = companyCounts(INTERVIEW_CHALLENGES);
    expect(counts.map((c) => c.count)).toEqual(counts.map((c) => c.count).sort((a, b) => b - a));
    for (const { name, count } of counts) expect(filterQuestions(INTERVIEW_CHALLENGES, { ...all, company: name })).toHaveLength(count);
  });
});

describe("progress", () => {
  it("interview solves do not count for the course", () => {
    const store = makeStore();
    store.dispatch(recordSolve("w29-01"));
    store.dispatch(recordSolve(CHALLENGES[0].challenge.id));
    expect(Object.keys(selectSolved(store.getState()))).toHaveLength(2);
    expect(Object.keys(selectCourseSolved(store.getState()))).toEqual([CHALLENGES[0].challenge.id]);
    expect(courseSolved({ "w31-01": { xp: 1, at: 1 } })).toEqual({});
  });

  it("follow-up stages only go up, and are saved and imported", () => {
    const store = makeStore();
    store.dispatch(stageReached({ id: "w31-01", stage: 2 }));
    store.dispatch(stageReached({ id: "w31-01", stage: 1 }));
    expect(store.getState().progress.stages).toEqual({ "w31-01": 2 });
    store.dispatch(progressImported({ stages: { "w29-01": 1 } }));
    expect(store.getState().progress.stages).toEqual({ "w29-01": 1 });
    store.dispatch(progressImported({}));
    expect(store.getState().progress.stages).toEqual({});
  });

  it("testsOf adds the follow-ups reached so far", () => {
    const f = (n: string) => ({ title: n, prompt: "", tests: `test("${n}", () => {});` });
    const ch = { tests: `test("base", () => {});`, followUps: [f("one"), f("two")] };
    expect(testNames(testsOf(ch, 0))).toEqual(["base"]);
    expect(testNames(testsOf(ch, 1))).toEqual(["base", "one"]);
    expect(testNames(testsOf(ch))).toEqual(["base", "one", "two"]);
  });
});

describe("the interview page", () => {
  it("filters by company and keeps it in the URL", async () => {
    const { router } = mount("/interview");
    expect(screen.getByRole("heading", { name: "Interview track" })).toBeInTheDocument();
    const total = screen.getAllByRole("listitem").length;
    expect(total).toBe(INTERVIEW_CHALLENGES.length);
    await userEvent.click(within(screen.getByRole("group", { name: "Company" })).getByRole("button", { name: /^Uber/ }));
    expect(router.state.location.search).toBe("?company=Uber");
    expect(screen.getAllByRole("listitem")).toHaveLength(filterQuestions(INTERVIEW_CHALLENGES, { ...all, company: "Uber" }).length);
  });

  it("opens with the filter of the URL", () => {
    mount("/interview?company=Atlassian&level=31");
    expect(screen.queryAllByRole("listitem")).toHaveLength(
      filterQuestions(INTERVIEW_CHALLENGES, { ...all, company: "Atlassian", level: "31" }).length,
    );
    expect(screen.getByRole("button", { name: "Senior rounds" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("a question with follow-ups", () => {
  it("adds the next stage when the tests pass, and is solved after the last one", async () => {
    runTestsInFrame.mockResolvedValue({ results: [{ name: "all", pass: true }] });
    const { store } = mount("/w/31/c/w31-01");
    expect(await screen.findByText(/Reported at:/)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /^Follow-up/ })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: /run tests/i }));
    expect(await screen.findByRole("region", { name: "Follow-up: Order within a column" })).toBeInTheDocument();
    expect(runTestsInFrame.mock.calls[0][2]).not.toContain("inserts before it");
    expect(selectSolved(store.getState())).toEqual({});

    await userEvent.click(screen.getByRole("button", { name: /run tests/i }));
    expect(await screen.findByRole("region", { name: /Without a mouse/ })).toBeInTheDocument();
    expect(runTestsInFrame.mock.calls[1][2]).toContain("inserts before it");

    await userEvent.click(screen.getByRole("button", { name: /run tests/i }));
    await vi.waitFor(() => expect(selectSolved(store.getState())["w31-01"]).toBeDefined());
  });
});
