import { Link } from "react-router-dom";
import { Card, Eyebrow } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Tile } from "@/components/ui/Tile";
import { worldLabel } from "@/core/catalog";
import { useAppSelector } from "@/store/hooks";
import { selectSolved } from "@/store/selectors";
import { useWorld, useWorldContent } from "../useWorld";
import { WorldLoading } from "../WorldLoading";
import { LessonContent } from "./LessonContent";
import { LessonProvider, lessonComponents } from "./lessonComponents";

export function LessonPage() {
  const world = useWorld();
  const content = useWorldContent();
  const solved = useAppSelector(selectSolved);
  const firstOpen = world.challenges.find((c) => !solved[c.id]) ?? world.challenges[0];

  if (content.status !== "ready") return <WorldLoading content={content} what="the lesson" />;
  const { lesson: Lesson, examples } = content.world;
  const libs = world.libs ?? [];

  return (
    <Card className="prose-rq max-w-[860px]">
      <Eyebrow>
        {worldLabel(world)} · {world.track ? "Briefing" : "Lesson"}
      </Eyebrow>
      <h1>
        <Tile icon={world.icon} />
        {world.title}
      </h1>
      {typeof Lesson === "string" ? (
        <LessonContent html={Lesson} examples={examples} libs={libs} />
      ) : (
        <LessonProvider value={{ examples, libs }}>
          <Lesson components={lessonComponents} />
        </LessonProvider>
      )}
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
