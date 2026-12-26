import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { CHALLENGES, TOTAL_XP } from "@/core/catalog";
import { modeOf, solutionFiles } from "@/core/files";
import { rankFor, xpTotal } from "@/core/progress";
import { downloadBytes, exportNextZip } from "@/export/download";
import { useToast } from "@/hooks/useToast";
import { useAppSelector, useAppStore } from "@/store/hooks";
import { selectCourseSolved } from "@/store/selectors";
import { loadWorld, WORLDS } from "@/worlds";

/** The map's "course complete" state: every required world is cleared. Offers the capstone project as a download. */
export function CourseComplete() {
  const store = useAppStore();
  const toast = useToast();
  const solved = useAppSelector(selectCourseSolved);
  const xp = xpTotal(solved);
  const finale = WORLDS.find((w) => w.finale);

  async function exportCapstone() {
    if (!finale) return;
    try {
      const world = await loadWorld(finale.id);
      const last = world.challenges[world.challenges.length - 1];
      const ts = store.getState().settings.ts;
      // the learner's own project if they have one saved, otherwise the reference solution
      const draft = store.getState().progress.drafts[`${last.id}:${modeOf(ts)}`];
      const files = draft ?? solutionFiles(last, last.solutions[0], ts);
      const name = `levelup-${last.id}${ts ? "-ts" : ""}`;
      const { fileName, bytes } = exportNextZip(files, { ts, libs: world.libs, name, title: world.title });
      downloadBytes(fileName, bytes);
      toast(`Downloaded ${fileName}. Unzip it, then npm install && npm run dev`, "download", 5000);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not export the project", "triangle-alert");
    }
  }

  return (
    <section className="mb-10 flex flex-wrap items-center gap-5 rounded-2xl border border-success/40 bg-success-soft p-5" aria-label="Course complete">
      <span className="grid size-12 place-items-center rounded-full bg-success text-on-accent">
        <Icon name="trophy" size="lg" />
      </span>
      <div className="min-w-[240px] flex-1">
        <h2 className="m-0 font-display text-[1.3rem] font-semibold">Course complete</h2>
        <p className="m-0 text-[0.9rem] text-muted">
          Every required world is cleared: {Object.keys(solved).length} of {CHALLENGES.length} challenges, {xp} XP, rank{" "}
          <b className="text-fg">{rankFor(xp, TOTAL_XP).name}</b>. Optional worlds and any challenge you used a hint on are still open for practice.
        </p>
      </div>
      {finale && (
        <Button variant="primary" onClick={exportCapstone}>
          <Icon name="download" />
          Download your capstone
        </Button>
      )}
    </section>
  );
}
