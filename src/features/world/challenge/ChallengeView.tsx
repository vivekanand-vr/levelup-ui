import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card, Eyebrow } from "@/components/ui/Card";
import { DifficultyBadge } from "@/components/ui/Difficulty";
import { Feedback } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { worldLabel } from "@/core/catalog";
import { draftKey, entryOf, modeOf, solutionFiles, starterFiles, testNames, testsOf } from "@/core/files";
import { hintCount } from "@/core/progress";
import { formatTime, speedrunKey } from "@/core/speedrun";
import { downloadBytes, exportNextZip } from "@/export/download";
import { isNextProject } from "@/export/nextProject";
import { useToast } from "@/hooks/useToast";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import { recordSpeedrun } from "@/store/thunks";
import { draftCleared, draftSaved, hintShown, solutionRevealed } from "@/store/progressSlice";
import type { Challenge, Files, WorldSummary } from "@/worlds";
import { Workspace, type WorkspaceHandle } from "../../workspace/Workspace";
import { useProjectFiles } from "../../workspace/useProjectFiles";
import { CapstoneSummary } from "./CapstoneSummary";
import { FollowUps } from "./FollowUps";
import { HintList } from "./HintList";
import { SolutionsPanel } from "./SolutionsPanel";
import { SpeedRunBar } from "./SpeedRunBar";
import { TestsPanel } from "./TestsPanel";
import { useChallengeRun } from "./useChallengeRun";

interface ChallengeViewProps {
  world: WorldSummary;
  challenge: Challenge;
  ts: boolean;
}

/** One challenge: prompt, hints, the editor workspace with tests, solutions after solving, and previous / next. */
export function ChallengeView({ world, challenge, ts }: ChallengeViewProps) {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const solved = useAppSelector((s) => !!s.progress.solved[challenge.id]);
  const index = world.challenges.findIndex((c) => c.id === challenge.id);
  const entry = entryOf(challenge, ts);
  const key = draftKey(challenge, ts);
  // Interview questions grow: each follow-up joins the task (and its tests) once everything before it passes
  const followUps = challenge.followUps ?? [];
  const reached = useAppSelector((s) => s.progress.stages[challenge.id] ?? 0);
  const stage = solved ? followUps.length : Math.min(reached, followUps.length);
  const tests = useMemo(() => testsOf(challenge, stage), [challenge, stage]);
  const names = useMemo(() => testNames(tests), [tests]);
  const hints = useMemo(() => ([] as string[]).concat(challenge.hint ?? []), [challenge]);

  // Start from the saved draft, if any. Every edit is saved as the new draft.
  const project = useProjectFiles(
    () => store.getState().progress.drafts[key] ?? starterFiles(challenge, ts),
    (files) => dispatch(draftSaved({ key, files })),
  );

  const [hintsShown, setHintsShown] = useState(() => hintCount(store.getState().progress.hints[challenge.id]));
  const [showSolutions, setShowSolutions] = useState(solved);
  const workspace = useRef<WorkspaceHandle>(null);
  const workspaceBox = useRef<HTMLDivElement>(null);
  const solutionsBox = useRef<HTMLDivElement>(null);
  const runButton = useRef<HTMLButtonElement>(null);

  const { state, run } = useChallengeRun({
    challenge,
    tests,
    stage,
    interview: !!world.track,
    entry,
    libs: world.libs,
    getFiles: project.getFiles,
    anchorRef: runButton,
    onStart: () => workspace.current?.showTests(),
    onPassed: () => {
      setShowSolutions(true);
      finishSpeedRun();
    },
  });

  const running = state.phase === "running";
  const count =
    state.phase === "done"
      ? `${state.results.filter((r) => r.pass).length}/${state.results.length}`
      : names.length
        ? `0/${names.length}`
        : "";

  // ------------------------------------------------------------ speed run
  // A replay of a solved challenge against the clock. The learner's own code is put aside and comes back afterwards.
  const best = useAppSelector((s) => s.game.speedruns[speedrunKey(challenge.id, modeOf(ts))]?.best);
  const [speedRun, setSpeedRun] = useState<{ startedAt: number; backup: Files } | null>(null);
  const speedRunRef = useRef(speedRun);
  speedRunRef.current = speedRun;

  function restoreCode(backup: Files) {
    project.replace(backup);
    dispatch(draftSaved({ key, files: backup }));
  }
  function startSpeedRun() {
    setSpeedRun({ startedAt: Date.now(), backup: project.getFiles() });
    project.replace(starterFiles(challenge, ts));
    dispatch(draftCleared(key));
    workspace.current?.showTests();
  }
  function cancelSpeedRun() {
    if (speedRun) restoreCode(speedRun.backup);
    setSpeedRun(null);
  }
  function finishSpeedRun() {
    const current = speedRunRef.current;
    if (!current) return;
    const ms = Date.now() - current.startedAt;
    const result = dispatch(recordSpeedrun(challenge.id, modeOf(ts), ms));
    toast(result.improved ? `New best time: ${formatTime(ms)}` : `${formatTime(ms)} (best: ${formatTime(result.best)})`, "gauge");
    restoreCode(current.backup);
    setSpeedRun(null);
  }
  // leaving in the middle of a run must not lose the learner's solution
  useEffect(
    () => () => {
      const current = speedRunRef.current;
      if (current) dispatch(draftSaved({ key, files: current.backup }));
    },
    [dispatch, key],
  );

  function resetCode() {
    if (!window.confirm("Replace your code with the starter code?")) return;
    dispatch(draftCleared(key));
    project.replace(starterFiles(challenge, ts));
  }

  function askHint() {
    if (!hints.length) return toast("No hint for this one. You've got this.", "lightbulb");
    const next = Math.min(hints.length, hintsShown + 1);
    if (!store.getState().progress.solved[challenge.id]) dispatch(hintShown({ id: challenge.id, count: next }));
    setHintsShown(next);
  }

  const nextProject = isNextProject(project.files);

  /** Download the learner's current files as a real Next.js project (built in the browser, nothing is uploaded). */
  function exportProject() {
    try {
      const name = `levelup-${challenge.id}${ts ? "-ts" : ""}`;
      const { fileName, bytes } = exportNextZip(project.getFiles(), { ts, libs: world.libs, name, title: `${challenge.title} (${world.title})` });
      downloadBytes(fileName, bytes);
      toast(`Downloaded ${fileName}. Unzip it, then npm install && npm run dev`, "download", 5000);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not export the project", "triangle-alert");
    }
  }

  function revealSolution() {
    const { progress } = store.getState();
    if (!progress.solved[challenge.id] && !progress.revealed[challenge.id]) {
      if (!window.confirm("Show the solution? You'll get 0 XP for this challenge (you can still solve it to mark it done).")) return;
      dispatch(solutionRevealed(challenge.id));
    }
    setShowSolutions(true);
    requestAnimationFrame(() => solutionsBox.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function loadSolution(files: Files) {
    project.replace(files);
    dispatch(draftSaved({ key, files }));
    workspaceBox.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const prev = world.challenges[index - 1];
  const next = world.challenges[index + 1];

  return (
    <>
      <Card>
        <div className="flex items-center justify-between gap-3">
          <Eyebrow>
            {worldLabel(world)} · {world.track ? "Question" : "Challenge"} {index + 1} of {world.challenges.length}
          </Eyebrow>
          <DifficultyBadge level={challenge.difficulty} pill />
        </div>
        <h2 className="mt-1.5 mb-2.5 flex items-center gap-2.5 text-[1.3rem] max-sm:text-[1.12rem]">
          {challenge.title}
          {solved && <Icon name="circle-check" size="lg" className="text-success" />}
        </h2>
        <div className="prose-rq prose-prompt text-[0.97rem]" dangerouslySetInnerHTML={{ __html: challenge.prompt }} />
        <FollowUps followUps={followUps} reached={stage} />
        {challenge.companies && (
          <p className="mt-3 mb-0 text-[0.82rem] text-muted">
            <b className="text-fg">Reported at:</b> {challenge.companies.join(", ")}. By candidates, not confirmed by the companies.
          </p>
        )}
        <div className="mt-3 flex items-center gap-1.5 text-[0.78rem] text-faint">
          <Icon name="info" />
          The tests below check what your app does, not how the code looks. Any approach that passes is correct.
        </div>
      </Card>

      {speedRun && <SpeedRunBar startedAt={speedRun.startedAt} best={best} onCancel={cancelSpeedRun} />}

      <HintList hints={hints} shown={hintsShown} />

      {state.phase === "error" && <Feedback kind="err">{state.message}</Feedback>}
      {state.phase === "done" && !state.passed && (
        <Feedback kind="bad">
          <b>
            {state.results.filter((r) => r.pass).length} of {state.results.length} tests pass.
          </b>{" "}
          Open the failing ones below to see what was expected.
        </Feedback>
      )}
      {state.phase === "done" && state.passed && state.nextStage && (
        <Feedback kind="ok">
          <b>That works. The interviewer has a follow-up: {state.nextStage}.</b> It is in the task above, and its tests run from now on.
        </Feedback>
      )}
      {state.phase === "done" && state.passed && !state.nextStage && (
        <Feedback kind="ok">
          <b>
            All {state.results.length} tests pass{state.firstSolve ? "" : " (already solved)"}.
          </b>{" "}
          Compare your code with the other solutions below.
        </Feedback>
      )}

      {world.finale && index === world.challenges.length - 1 && solved && (
        <CapstoneSummary world={world} onExport={nextProject ? exportProject : undefined} />
      )}

      <div ref={workspaceBox} className="scroll-mt-20">
        <Workspace
          ref={workspace}
          files={project.files}
          entry={entry}
          openFile={Object.keys(project.files).find((name) => /\.test\.[jt]sx?$/.test(name))}
          libs={world.libs}
          resetKey={project.resetKey}
          onEdit={project.edit}
          onRun={run}
          targetFiles={solutionFiles(challenge, challenge.solutions[0], ts)}
          tests={{ count, content: <TestsPanel names={names} state={state} /> }}
          toolbar={
            <>
              {solved && !speedRun && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={startSpeedRun}
                  title={best !== undefined ? `Replay it against the clock. Best: ${formatTime(best)}` : "Replay it against the clock"}
                >
                  <Icon name="gauge" size="sm" />
                  Speed run{best !== undefined ? ` · ${formatTime(best)}` : ""}
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={resetCode} disabled={!!speedRun} title="Go back to the starter code">
                <Icon name="rotate-ccw" size="sm" />
                Reset
              </Button>
              <Button variant="ghost" size="sm" onClick={askHint} disabled={!!speedRun} title="Halves the XP for this challenge">
                <Icon name="lightbulb" size="sm" />
                Hint
              </Button>
              <Button variant="ghost" size="sm" onClick={revealSolution} disabled={!!speedRun} title="0 XP for this challenge">
                <Icon name="flag" size="sm" />
                Solution
              </Button>
              {nextProject && (
                <Button variant="ghost" size="sm" onClick={exportProject} title="Download this project as a real Next.js app you can run with npm">
                  <Icon name="download" size="sm" />
                  Export
                </Button>
              )}
              <span className="text-[0.74rem] text-faint max-sm:hidden">
                <kbd>Ctrl</kbd> <kbd>Enter</kbd>
              </span>
              <Button ref={runButton} variant="primary" onClick={run} disabled={running} className="max-sm:flex-1 max-sm:justify-center">
                {running ? <Spinner size={14} onAccent /> : <Icon name="list-checks" />}
                {running ? "Running" : "Run tests"}
              </Button>
            </>
          }
        />
      </div>

      {showSolutions && !speedRun && <SolutionsPanel ref={solutionsBox} challenge={challenge} ts={ts} onLoad={loadSolution} />}

      <div className="flex justify-between gap-2">
        <Button disabled={!prev} onClick={() => prev && navigate(`/w/${world.id}/c/${prev.id}`)}>
          <Icon name="chevron-left" />
          Previous
        </Button>
        <Button onClick={() => navigate(next ? `/w/${world.id}/c/${next.id}` : world.track ? "/interview" : "/")}>
          {next ? (
            <>
              Next
              <Icon name="chevron-right" />
            </>
          ) : (
            <>
              <Icon name={world.track ? "briefcase" : "map"} />
              {world.track ? "All questions" : "Back to map"}
            </>
          )}
        </Button>
      </div>
    </>
  );
}
