import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { makeStore } from "@/store";
import { loadPreloadedState } from "@/store/persistence";
import { tsSet } from "@/store/settingsSlice";
import { Example, LessonProvider, Quiz, TsNote } from "@/features/world/lesson/lessonComponents";

function mount(ui: React.ReactNode, ts = false) {
  const store = makeStore(loadPreloadedState({ getItem: () => null } as unknown as Storage));
  store.dispatch(tsSet(ts));
  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>,
  );
}

describe("<Quiz>", () => {
  const quiz = (
    <Quiz question="Which tag makes a fragment?" options={["<div>", "<>", "<Fragment.Wrap>"]} answer={1} explanation="An empty tag groups siblings." />
  );

  it("says a right answer is right and explains it", async () => {
    mount(quiz);
    await userEvent.click(screen.getByRole("radio", { name: "<>" }));
    expect(screen.getByRole("status")).toHaveTextContent("Correct. An empty tag groups siblings.");
  });

  it("names the right answer after a wrong one, locks the options, and lets you try again", async () => {
    mount(quiz);
    await userEvent.click(screen.getByRole("radio", { name: "<div>" }));
    expect(screen.getByRole("status")).toHaveTextContent("Not quite: the answer is “<>”.");
    expect(screen.getByRole("radio", { name: "<>" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("radio", { name: "<>" })).toBeEnabled();
  });
});

describe("<TsNote>", () => {
  it("shows in TypeScript mode only", () => {
    const first = mount(<TsNote>Types are erased before the code runs.</TsNote>, false);
    expect(screen.queryByText(/types are erased/i)).toBeNull();
    first.unmount();
    mount(<TsNote>Types are erased before the code runs.</TsNote>, true);
    expect(screen.getByText(/types are erased/i)).toBeInTheDocument();
  });
});

describe("<Example>", () => {
  it("shows the world's example by name, and says so when the name is wrong", () => {
    mount(
      <LessonProvider value={{ examples: { hello: { code: "export default function App() { return <p>Hi</p>; }" } }, libs: [] }}>
        <Example name="hello" />
        <Example name="nope" />
      </LessonProvider>,
    );
    expect(screen.getByRole("button", { name: /run/i })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent('Missing example "nope"');
  });
});
