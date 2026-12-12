import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { STORAGE_KEY } from "@/core/constants";
import { dayStr } from "@/core/progress";
import { addDays, schedule } from "@/core/review";
import { makeStore } from "@/store";
import { loadPreloadedState } from "@/store/persistence";
import { draftSaved, progressImported } from "@/store/progressSlice";
import { WORLDS } from "@/worlds";
import { routes } from "@/app/router";

const [w0] = WORLDS;
const [c1, c2] = w0.challenges;

function mount(path: string, setup?: (store: ReturnType<typeof makeStore>) => void, saved?: Record<string, unknown>) {
  const storage = { getItem: (k: string) => (k === STORAGE_KEY && saved ? JSON.stringify(saved) : null) } as unknown as Storage;
  const store = makeStore(loadPreloadedState(storage));
  setup?.(store);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return { store, router };
}

describe("daily challenge on the map", () => {
  it("shows one challenge from what is open, with the bonus, and plays it", async () => {
    const { store, router } = mount("/");
    const region = await screen.findByRole("region", { name: "Daily challenge" });
    const id = store.getState().game.dailyPick[dayStr(new Date())];
    expect(w0.challenges.map((c) => c.id)).toContain(id);
    expect(within(region).getByText(/×2 bonus/)).toBeInTheDocument();
    await userEvent.click(within(region).getByRole("button", { name: /play today's challenge/i }));
    expect(router.state.location.pathname).toBe(`/w/0/c/${id}`);
  });

  it("says when it is done", async () => {
    const day = dayStr(new Date());
    mount("/", undefined, { dailyPick: { [day]: c1.id }, dailyDone: [day] });
    const region = await screen.findByRole("region", { name: "Daily challenge" });
    expect(within(region).getByText(/done for today/)).toBeInTheDocument();
    expect(within(region).getByRole("button", { name: /play again/i })).toBeInTheDocument();
  });
});

describe("badges page", () => {
  it("lists every badge, and which are unlocked", async () => {
    mount("/badges", undefined, { achievements: { "first-solve": Date.now() } });
    const list = await screen.findByRole("list", { name: "Badges" });
    const items = within(list).getAllByRole("listitem");
    expect(items.length).toBeGreaterThan(20);
    expect(items.filter((li) => li.dataset.unlocked === "true")).toHaveLength(1);
    expect(within(items.find((li) => li.dataset.unlocked === "true")!).getByText("First solve")).toBeInTheDocument();
    expect(screen.getByText((_, el) => el?.tagName === "P" && /^1 of \d+ unlocked/.test(el.textContent ?? ""))).toBeInTheDocument();
  });

  it("shows the best speed run times, and a hint when there are none", async () => {
    const first = mount("/badges");
    expect(await screen.findByText((_, el) => el?.tagName === "P" && /press Speed run to replay it/i.test(el.textContent ?? ""))).toBeInTheDocument();
    first.router.dispose();
    document.body.innerHTML = "";
    mount("/badges", undefined, { speedruns: { [`${c1.id}:js`]: { best: 83_000, at: 1 }, [`${c2.id}:ts`]: { best: 61_000, at: 2 } } });
    const list = await screen.findByRole("list", { name: "Best speed run times" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent(c2.title);
    expect(rows[0]).toHaveTextContent("1:01");
    expect(rows[1]).toHaveTextContent("1:23");
    expect(rows[1]).toHaveTextContent("JS");
  });
});

describe("Practice", () => {
  const at = new Date(2026, 0, 5, 10).getTime();

  it("shows how many challenges are due, and brings the due one back with the reason", async () => {
    const day = dayStr(new Date());
    const due = { ...schedule(undefined, 5, addDays(day, -5), { runs: 1, hints: 0, revealed: false }) };
    expect(due.due < day).toBe(true);
    const { router } = mount("/", undefined, { solved: { [c2.id]: { xp: 10, at } }, reviews: { [c2.id]: due } });
    const practice = await screen.findByRole("button", { name: /practice/i });
    expect(within(practice).getByLabelText("1 due for review")).toBeInTheDocument();
    await userEvent.click(practice);
    expect(router.state.location.pathname).toBe(`/w/0/c/${c2.id}`);
    expect(await screen.findByText(`Due for review: ${c2.title}`)).toBeInTheDocument();
  });

  it("an old save with solved challenges but no reviews still gets them scheduled when loaded", async () => {
    mount("/", undefined, { solved: { [c1.id]: { xp: 10, at } } }); // solved in January: long overdue
    const practice = await screen.findByRole("button", { name: /practice/i });
    expect(within(practice).getByLabelText("1 due for review")).toBeInTheDocument();
  });

  it("offers a new challenge when nothing is due", async () => {
    const { router } = mount("/");
    await userEvent.click(await screen.findByRole("button", { name: /practice/i }));
    expect(router.state.location.pathname).toMatch(/^\/w\/0\/c\//);
    expect(await screen.findByText(/^New: /)).toBeInTheDocument();
  });
});

describe("speed run", () => {
  const solvedSetup = (store: ReturnType<typeof makeStore>) => {
    store.dispatch(progressImported({ solved: { [c1.id]: { xp: 10, at: 1 } } }));
  };

  it("is offered only for a solved challenge", async () => {
    mount(`/w/0/c/${c2.id}`);
    await screen.findByRole("heading", { name: c2.title });
    expect(screen.queryByRole("button", { name: /speed run/i })).toBeNull();
  });

  it("starts at the starter code with a clock, locks hints and solutions, and cancelling brings the learner's code back", async () => {
    const { store } = mount(`/w/0/c/${c1.id}`, (s) => {
      solvedSetup(s);
      s.dispatch(draftSaved({ key: `${c1.id}:js`, files: { "App.jsx": "export default function App() { return <h1>MY SOLUTION</h1>; }" } }));
    });
    await screen.findByRole("heading", { name: c1.title });
    await userEvent.click(screen.getByRole("button", { name: /^speed run/i }));
    const timer = screen.getByRole("timer", { name: "Speed run" });
    expect(within(timer).getByText(/^\d+:\d\d$/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^solution$/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /^hint$/i })).toBeDisabled();
    expect(screen.queryByRole("button", { name: /^speed run/i })).toBeNull();
    expect(store.getState().progress.drafts[`${c1.id}:js`]).toBeUndefined(); // the editor is at the starter

    await userEvent.click(within(timer).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("timer")).toBeNull();
    await waitFor(() => expect(store.getState().progress.drafts[`${c1.id}:js`]["App.jsx"]).toContain("MY SOLUTION"));
    expect(screen.getByRole("button", { name: /^speed run/i })).toBeInTheDocument();
  });

  it("leaving in the middle of a run keeps the learner's solution", async () => {
    const { store, router } = mount(`/w/0/c/${c1.id}`, (s) => {
      solvedSetup(s);
      s.dispatch(draftSaved({ key: `${c1.id}:js`, files: { "App.jsx": "export default function App() { return <h1>MINE</h1>; }" } }));
    });
    await screen.findByRole("heading", { name: c1.title });
    await userEvent.click(screen.getByRole("button", { name: /^speed run/i }));
    await router.navigate("/");
    await waitFor(() => expect(store.getState().progress.drafts[`${c1.id}:js`]?.["App.jsx"]).toContain("MINE"));
  });
});
