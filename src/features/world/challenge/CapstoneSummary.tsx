import { Button } from "@/components/ui/Button";
import { Card, Eyebrow } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { CHALLENGES, TOTAL_XP } from "@/core/catalog";
import { rankFor, xpTotal } from "@/core/progress";
import { useAppSelector } from "@/store/hooks";
import { selectCourseSolved } from "@/store/selectors";
import { WORLDS, type WorldSummary } from "@/worlds";

interface CapstoneSummaryProps {
  world: WorldSummary;
  /** Download the finished project as a Next.js app (only for projects that can be exported). */
  onExport?: () => void;
}

/** Shown when the last challenge of the final world is solved: what was built, and the project to take away. */
export function CapstoneSummary({ world, onExport }: CapstoneSummaryProps) {
  const solved = useAppSelector(selectCourseSolved);
  const xp = xpTotal(solved);
  const rank = rankFor(xp, TOTAL_XP).name;
  const solvedCount = Object.keys(solved).length;

  return (
    <Card className="border-success/40 bg-success-soft">
      <Eyebrow className="flex items-center gap-1.5 text-success">
        <Icon name="trophy" /> World {world.id} complete
      </Eyebrow>
      <h3 className="mt-1 mb-2 font-display text-[1.25rem] font-semibold">You shipped the ShopVerse storefront</h3>
      <p className="mt-0 mb-3 text-[0.92rem]">
        Seven tickets, one project: you built catalogue and product pages with <b>Next.js</b> Server Components, a design system with{" "}
        <b>shadcn/ui</b>, a <b>Redux Toolkit</b> cart in the browser and a checkout with a <b>Server Action</b>.
      </p>
      <ol className="mt-0 mb-3 grid gap-0.5 pl-5 text-[0.88rem]">
        {world.challenges.map((c) => (
          <li key={c.id}>{c.title}</li>
        ))}
      </ol>
      <p className="mt-0 mb-3 text-[0.88rem] text-muted">
        Your course so far: <b className="text-fg">{solvedCount}</b> of {CHALLENGES.length} challenges across {WORLDS.length} worlds,{" "}
        <b className="text-fg">{xp} XP</b>, rank <b className="text-fg">{rank}</b>.
      </p>
      {onExport && (
        <Button variant="primary" onClick={onExport}>
          <Icon name="download" />
          Download the project
        </Button>
      )}
      <p className="mt-2 mb-0 text-[0.8rem] text-faint">
        A real Next.js app: unzip it, run <code>npm install</code> and <code>npm run dev</code>.
      </p>
    </Card>
  );
}
