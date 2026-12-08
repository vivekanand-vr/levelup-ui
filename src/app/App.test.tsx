import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { makeStore } from "@/store";
import { loadPreloadedState } from "@/store/persistence";
import { progressImported } from "@/store/progressSlice";
import { WORLDS } from "@/worlds";
import { routes } from "./router";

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
    expect(screen.getByRole("heading", { name: /learn react by playing/i })).toBeInTheDocument();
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
  it("renders the authored HTML and puts a live example block in each slot", async () => {
    mount("/w/0/lesson");
    const world = WORLDS[0];
    const slots = (world.lesson.match(/data-example="/g) ?? []).length;
    expect(slots).toBeGreaterThan(0);
    expect(await screen.findAllByRole("button", { name: /playground/i })).not.toHaveLength(0);
    expect(screen.getAllByText(/^App\.jsx$/).length).toBeGreaterThan(0);
  });
});
