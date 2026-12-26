import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useToast } from "@/hooks/useToast";
import { celebrate } from "@/lib/celebrate";
import type { TestResult } from "@/sandbox/protocol";
import { runTestsInFrame } from "@/sandbox/runTests";
import { useAppDispatch } from "@/store/hooks";
import { stageReached, testRan } from "@/store/progressSlice";
import { recordSolve } from "@/store/thunks";
import type { Challenge, Files, LibraryName } from "@/worlds";

export type RunState =
  | { phase: "idle" }
  /** `loadingLibs`: the sandbox is still fetching the world's libraries (first run only). */
  | { phase: "running"; loadingLibs?: boolean }
  /** The tests could not run at all (compile error, timeout...). */
  | { phase: "error"; message: string }
  | {
      phase: "done";
      results: TestResult[];
      passed: boolean;
      /** First time this challenge was solved. */
      firstSolve: boolean;
      /** Everything so far passes, and a follow-up was added: the challenge is not solved yet. */
      nextStage?: string;
    };

interface Options {
  challenge: Challenge;
  /** The tests to run: the challenge's own plus those of the follow-ups reached so far. */
  tests: string;
  /** Follow-ups reached so far. */
  stage: number;
  /** Interview questions earn XP of their own, outside the course rank. */
  interview?: boolean;
  entry: string;
  /** The world's optional libraries, which the code and tests may import. */
  libs?: readonly LibraryName[];
  /** Returns the learner's current files at the moment of the run. */
  getFiles: () => Files;
  /** Where the confetti bursts from (the Run button). */
  anchorRef: RefObject<HTMLElement | null>;
  onStart?: () => void;
  onPassed?: () => void;
}

/** Runs a challenge's tests in the sandbox and, on a first full pass, awards XP and announces any world it unlocks. */
export function useChallengeRun({ challenge, tests, stage, interview, entry, libs, getFiles, anchorRef, onStart, onPassed }: Options) {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const [state, setState] = useState<RunState>({ phase: "idle" });
  const running = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    setState({ phase: "running" });
    onStart?.();

    const outcome = await runTestsInFrame(getFiles(), entry, tests, {
      libs,
      onLoadingLibs: () => mounted.current && setState({ phase: "running", loadingLibs: true }),
    });
    running.current = false;
    dispatch(testRan(challenge.id)); // tries are counted until the challenge is passed: they rate how well it went
    if (!mounted.current) return; // the learner navigated away while the tests ran

    if (outcome.error) return setState({ phase: "error", message: outcome.error });

    const { results } = outcome;
    const passed = results.length > 0 && results.every((r) => r.pass);
    if (!passed) return setState({ phase: "done", results, passed: false, firstSolve: false });

    const followUp = challenge.followUps?.[stage];
    if (followUp) {
      dispatch(stageReached({ id: challenge.id, stage: stage + 1 }));
      toast(`Follow-up: ${followUp.title}`, "briefcase", 3500);
      return setState({ phase: "done", results, passed: true, firstSolve: false, nextStage: followUp.title });
    }

    const solve = dispatch(recordSolve(challenge.id));
    if (solve.first) {
      celebrate(anchorRef.current);
      toast(
        solve.xp
          ? `+${solve.xp} ${interview ? "interview XP" : "XP"}${solve.daily ? " · daily challenge bonus" : ""}`
          : "Solved · 0 XP because the solution was revealed",
        solve.xp ? "sparkles" : "check",
      );
      if (solve.newlyUnlocked) {
        const w = solve.newlyUnlocked;
        setTimeout(() => toast(`World ${w.id} unlocked: ${w.title}`, "trophy", 3500), 1800);
      }
    }
    setState({ phase: "done", results, passed: true, firstSolve: solve.first });
    onPassed?.();
  }, [challenge, tests, stage, interview, entry, libs, getFiles, anchorRef, onStart, onPassed, dispatch, toast]);

  return { state, run };
}
