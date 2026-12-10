import { Button } from "@/components/ui/Button";
import { Card, Eyebrow } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { modeOf } from "@/core/files";
import { LIBRARY_NAMES } from "@/sandbox/libraries";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import { playgroundCleared, playgroundSaved } from "@/store/progressSlice";
import { selectTs } from "@/store/selectors";
import { useProjectFiles } from "../workspace/useProjectFiles";
import { Workspace } from "../workspace/Workspace";
import { playgroundDefaults } from "./defaultFiles";

/** Route element for /playground. Remounts when the JS / TS mode changes, because each mode keeps its own files. */
export function PlaygroundPage() {
  const ts = useAppSelector(selectTs);
  return <Playground key={modeOf(ts)} ts={ts} />;
}

function Playground({ ts }: { ts: boolean }) {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const mode = modeOf(ts);

  const project = useProjectFiles(
    () => {
      const saved = store.getState().progress.playground[mode]?.files;
      return saved && Object.keys(saved).length ? saved : playgroundDefaults(ts);
    },
    (files) => dispatch(playgroundSaved({ mode, files })),
  );

  const entry = Object.keys(project.files).find((n) => /^App\.[jt]sx?$/.test(n)) ?? Object.keys(project.files)[0];

  function reset() {
    if (!window.confirm("Reset the playground to the example code?")) return;
    dispatch(playgroundCleared(mode));
    project.replace(playgroundDefaults(ts));
  }

  return (
    <>
      <Card>
        <Eyebrow>Free play</Eyebrow>
        <h2 className="mt-1.5 mb-2.5 text-[1.3rem]">Playground</h2>
        <p className="m-0 text-muted">
          Write any React + Tailwind code. <code>{entry}</code> is the entry file and must <code>export default</code> a component. Add
          files with <b>+</b> and import them with <code>import X from "./X"</code>. You can also import <code>react</code> and the fake
          store API <code>shopverse</code>, plus every library the worlds use:{" "}
          {LIBRARY_NAMES.map((name, i) => (
            <span key={name}>
              {i > 0 && ", "}
              <code>{name}</code>
            </span>
          ))}
          .
        </p>
      </Card>
      <Workspace
        files={project.files}
        entry={entry}
        libs={LIBRARY_NAMES}
        resetKey={project.resetKey}
        onEdit={project.edit}
        canEditFiles
        onAddFile={project.add}
        onDeleteFile={project.remove}
        toolbar={
          <Button variant="ghost" size="sm" onClick={reset}>
            <Icon name="rotate-ccw" size="sm" />
            Reset
          </Button>
        }
      />
    </>
  );
}
