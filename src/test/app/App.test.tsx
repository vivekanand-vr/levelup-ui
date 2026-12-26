import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { makeStore } from "@/store";
import { loadPreloadedState } from "@/store/persistence";
import { progressImported } from "@/store/progressSlice";
import { tsSet, unlockAllSet } from "@/store/settingsSlice";
import { loadWorld, WORLDS } from "@/worlds";
import { resetWorldCache } from "@/worlds/load";
import { routes } from "@/app/router";

function mount(path: string, setup?: (store: ReturnType<typeof makeStore>) => void) {
  const store = makeStore(loadPreloadedState({ getItem: () => null } as unknown as Storage));
  setup?.(store);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return { store, router };
}

describe("map", () => {
  it("shows every world and locks all but the first", () => {
    mount("/");
    expect(screen.getByRole("heading", { name: /ship the storefront/i })).toBeInTheDocument();
    const cards = screen.getAllByRole("button", { name: /^World \d+:/ });
    expect(cards).toHaveLength(WORLDS.length);
    expect(within(cards[0]).queryByText("Locked")).toBeNull();
    expect(within(cards[1]).getByText("Locked")).toBeInTheDocument();
  });

  it("explains why a locked world cannot be opened", async () => {
    mount("/");
    await userEvent.click(screen.getByRole("button", { name: /^World 1:/ }));
    expect(await screen.findByText(/solve more of the previous world/i)).toBeInTheDocument();
  });

  it("opens an unlocked world on its lesson", async () => {
    const { router } = mount("/");
    await userEvent.click(screen.getByRole("button", { name: /^World 0:/ }));
    expect(router.state.location.pathname).toBe("/w/0/lesson");
    expect(await screen.findByText(/World 0 · Lesson/)).toBeInTheDocument();
  });

  it("opens every world with the unlock-all switch", async () => {
    mount("/");
    await userEvent.click(screen.getByRole("checkbox", { name: /unlock all worlds/i }));
    expect(screen.queryAllByText("Locked")).toHaveLength(0);
  });
});

describe("course complete", () => {
  it("shows the banner once every required world is cleared, and not before", () => {
    mount("/");
    expect(screen.queryByRole("region", { name: "Course complete" })).toBeNull();
    document.body.innerHTML = "";
    const everything = Object.fromEntries(WORLDS.filter((w) => !w.optional).flatMap((w) => w.challenges.map((c) => [c.id, { xp: 10, at: 1 }])));
    mount("/", (store) => store.dispatch(progressImported({ solved: everything })));
    expect(screen.getByRole("region", { name: "Course complete" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /download your capstone/i })).toBeInTheDocument();
  });
});

describe("routing", () => {
  it("sends a locked world back to the map", () => {
    const { router } = mount("/w/5/lesson");
    expect(router.state.location.pathname).toBe("/");
  });

  it("goes to the next unsolved challenge once a world is started", () => {
    const first = WORLDS[0].challenges[0];
    const second = WORLDS[0].challenges[1];
    const { router } = mount("/w/0", (store) => store.dispatch(progressImported({ solved: { [first.id]: { xp: 10, at: 1 } } })));
    expect(router.state.location.pathname).toBe(`/w/0/c/${second.id}`);
  });

  it("lists the world's challenges in the sidebar", () => {
    mount("/w/0/lesson");
    const sidebar = screen.getByRole("complementary");
    expect(within(sidebar).getByRole("link", { name: /lesson/i })).toBeInTheDocument();
    for (const c of WORLDS[0].challenges) expect(within(sidebar).getByTitle(c.title)).toBeInTheDocument();
  });
});

describe("lesson", () => {
  it("renders an HTML lesson and puts a live example block in each slot", async () => {
    mount("/w/1/lesson", (store) => store.dispatch(unlockAllSet(true)));
    const world = await loadWorld(1);
    expect(typeof world.lesson).toBe("string");
    const slots = ((world.lesson as string).match(/data-example="/g) ?? []).length;
    expect(slots).toBeGreaterThan(0);
    const lesson = await waitFor(() => {
      const el = document.querySelector<HTMLElement>(".prose-rq");
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    await waitFor(() => expect(within(lesson).getAllByRole("button", { name: /playground/i })).toHaveLength(slots));
  });
});

describe("an MDX lesson (World 0)", () => {
  it("renders Markdown, a table, callouts and a live example block per <Example>, without injected HTML", async () => {
    mount("/w/0/lesson");
    const world = await loadWorld(0);
    expect(typeof world.lesson).toBe("function");
    expect(await screen.findByRole("heading", { name: "1. What is React?" })).toBeInTheDocument();
    const lesson = document.querySelector<HTMLElement>(".prose-rq") as HTMLElement;
    expect(within(lesson).getByRole("table")).toBeInTheDocument();
    expect(within(lesson).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Rule", "HTML", "JSX"]);
    expect(within(lesson).getByText(/Double braces in/)).toBeInTheDocument();
    expect(within(lesson).getAllByRole("button", { name: /^playground$/i })).toHaveLength(Object.keys(world.examples).length);
  });

  it("shows the TypeScript note only in TypeScript mode", async () => {
    const { store } = mount("/w/0/lesson");
    await screen.findByRole("heading", { name: "1. What is React?" });
    expect(screen.queryByText(/In TypeScript mode the files are/)).toBeNull();
    act(() => void store.dispatch(tsSet(true)));
    expect(await screen.findByText(/In TypeScript mode the files are/)).toBeInTheDocument();
  });
});

describe("loading a world's content", () => {
  it("shows a loading state until the chunk arrives, then the lesson", async () => {
    resetWorldCache();
    mount("/w/0/lesson");
    // the sidebar comes from the manifest at once; the lesson is a separate download
    expect(screen.getByRole("complementary")).toBeInTheDocument();
    expect(screen.getByText("Loading the lesson…")).toBeInTheDocument();
    expect(await screen.findByText(/World 0 · Lesson/)).toBeInTheDocument();
    expect(screen.queryByText("Loading the lesson…")).toBeNull();
  });

  it("opens a deep link to a challenge on a cold load", async () => {
    resetWorldCache();
    const challenge = WORLDS[0].challenges[2];
    const { router } = mount(`/w/0/c/${challenge.id}`);
    expect(screen.getByText("Loading the challenge…")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: challenge.title })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(`/w/0/c/${challenge.id}`);
  });

  it("knows the challenge's place in its world, and goes to the previous and next one", async () => {
    const { challenges } = WORLDS[0];
    const { router } = mount(`/w/0/c/${challenges[1].id}`);
    expect(await screen.findByText(`World 0 · Challenge 2 of ${challenges.length}`)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(router.state.location.pathname).toBe(`/w/0/c/${challenges[0].id}`);
    expect(await screen.findByText(`World 0 · Challenge 1 of ${challenges.length}`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    await act(() => router.navigate(`/w/0/c/${challenges[1].id}`));
    await userEvent.click(await screen.findByRole("button", { name: "Next" }));
    expect(router.state.location.pathname).toBe(`/w/0/c/${challenges[2].id}`);
  });

  it("opens the test file first when the learner has to write the tests", async () => {
    mount("/w/25/c/w25-02", (store) => store.dispatch(unlockAllSet(true)));
    expect(await screen.findByRole("tab", { name: "ProductCard.test.jsx" })).toHaveAttribute("aria-selected", "true");
  });

  it("shows the summary after the last challenge of the capstone", async () => {
    const world = WORLDS.find((w) => w.finale)!;
    const last = world.challenges.at(-1)!;
    mount(`/w/${world.id}/c/${last.id}`, (store) => {
      store.dispatch(unlockAllSet(true));
      store.dispatch(progressImported({ ...store.getState().progress, solved: { [last.id]: { at: 1, xp: 1 } } } as never));
    });
    expect(await screen.findByRole("heading", { name: "You shipped the ShopVerse storefront" })).toBeInTheDocument();
  });

  it("goes to the lesson for a challenge id that does not exist, without loading anything", () => {
    resetWorldCache();
    const { router } = mount("/w/0/c/w0-nope");
    expect(router.state.location.pathname).toBe("/w/0/lesson");
  });

  it("offers to try again when the chunk cannot be fetched", async () => {
    resetWorldCache();
    const load = await import("@/worlds/load");
    const spy = vi.spyOn(load, "loadWorld").mockRejectedValueOnce(new Error("Failed to fetch dynamically imported module"));
    mount("/w/0/lesson");
    expect(await screen.findByText(/could not load the lesson/i)).toBeInTheDocument();
    spy.mockRestore();
    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByText(/World 0 · Lesson/)).toBeInTheDocument();
  });
});
