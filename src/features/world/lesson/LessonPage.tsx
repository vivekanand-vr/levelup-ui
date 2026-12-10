import { Link } from "react-router-dom";
import { Card, Eyebrow } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Tile } from "@/components/ui/Tile";
import { useAppSelector } from "@/store/hooks";
import { selectSolved } from "@/store/selectors";
import { useWorld } from "../useWorld";
import { LessonContent } from "./LessonContent";

export function LessonPage() {
  const world = useWorld();
  const solved = useAppSelector(selectSolved);
  const firstOpen = world.challenges.find((c) => !solved[c.id]) ?? world.challenges[0];

  return (
    <Card className="prose-rq max-w-[860px]">
      <Eyebrow>World {world.id} · Lesson</Eyebrow>
      <h1>
        <Tile icon={world.icon} />
        {world.title}
      </h1>
      <LessonContent html={world.lesson} examples={world.examples} libs={world.libs} />
      {firstOpen && (
        <div className="mt-7 flex flex-wrap items-center gap-1.5">
          <Link
            to={`/w/${world.id}/c/${firstOpen.id}`}
            className="inline-flex items-center gap-[7px] rounded-lg border border-accent bg-accent px-3 py-[7px] text-[0.86rem] font-semibold text-on-accent hover:border-accent-hover hover:bg-accent-hover hover:no-underline"
          >
            Start the challenges
            <Icon name="arrow-right" />
          </Link>
        </div>
      )}
    </Card>
  );
}
