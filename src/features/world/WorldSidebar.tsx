import { useState, type ReactNode } from "react";
import { Link, useMatch } from "react-router-dom";
import { Eyebrow } from "@/components/ui/Card";
import { DifficultyBadge } from "@/components/ui/Difficulty";
import { Icon } from "@/components/ui/Icon";
import { Tile } from "@/components/ui/Tile";
import { nextWorldOf, worldLabel } from "@/core/catalog";
import { isWorldUnlocked, solvedIn } from "@/core/progress";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/lib/cn";
import { useAppSelector } from "@/store/hooks";
import { selectRevealed, selectSolved, selectUnlockAll } from "@/store/selectors";
import { WORLDS, type WorldSummary } from "@/worlds";

interface ItemProps {
  /** A route to link to. Without it the item is a button that runs `onClick`. */
  to?: string;
  onClick?: () => void;
  active?: boolean;
  status: ReactNode;
  trailing?: ReactNode;
  title?: string;
  children: ReactNode;
}

function Item({ to, onClick, active, status, trailing, title, children }: ItemProps) {
  const className = cn(
    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left text-[0.86rem] text-muted hover:bg-surface-2 hover:text-fg hover:no-underline max-[960px]:mx-1.5 max-[960px]:w-[calc(100%-12px)]",
    active && "bg-surface-2 text-fg shadow-[inset_2px_0_0_var(--accent)]",
  );
  const content = (
    <>
      <span className="grid place-items-center">{status}</span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing}
    </>
  );
  return to ? (
    <Link to={to} title={title} aria-current={active ? "page" : undefined} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" title={title} onClick={onClick} className={cn(className, "cursor-pointer")}>
      {content}
    </button>
  );
}

const Separator = () => <div className="mx-2.5 my-2 h-px bg-line" />;

/** Lesson + challenge list of a world, with solved / revealed marks. Collapsible on small screens. */
export function WorldSidebar({ world }: { world: WorldSummary }) {
  const solved = useAppSelector(selectSolved);
  const revealed = useAppSelector(selectRevealed);
  const unlockAll = useAppSelector(selectUnlockAll);
  const challengeMatch = useMatch("/w/:worldId/c/:challengeId");
  const lessonMatch = useMatch("/w/:worldId/lesson");
  const toast = useToast();
  const [open, setOpen] = useState(false);

  const nextWorld = nextWorldOf(world);
  const nextUnlocked = !!nextWorld && isWorldUnlocked(WORLDS, nextWorld, solved, unlockAll);
  const activeChallenge = challengeMatch?.params.challengeId;

  return (
    <aside
      className={cn(
        "sticky top-[78px] max-h-[calc(100vh-98px)] overflow-auto pt-1 pr-0.5 pb-3",
        "max-[960px]:static max-[960px]:max-h-none max-[960px]:rounded-xl max-[960px]:border max-[960px]:border-line max-[960px]:bg-surface max-[960px]:p-0",
        open && "max-[960px]:pb-2",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-default items-center gap-2.5 px-2 pt-1 pb-3 text-left max-[960px]:cursor-pointer max-[960px]:px-3 max-[960px]:py-2.5"
      >
        <Tile icon={world.icon} size="sm" />
        <span>
          <Eyebrow>
            {worldLabel(world)} · {solvedIn(world, solved)}/{world.challenges.length}
          </Eyebrow>
          <b className="text-[0.92rem] leading-snug">{world.title}</b>
        </span>
        <Icon
          name="chevron-right"
          className={cn("ml-auto hidden text-muted transition-transform max-[960px]:inline-block", open && "rotate-90")}
        />
      </button>

      <div className={cn("max-[960px]:hidden", open && "max-[960px]:block")}>
        {world.track && (
          <Item to="/interview" status={<Icon name="briefcase" />}>
            All interview questions
          </Item>
        )}
        <Item to={`/w/${world.id}/lesson`} active={!!lessonMatch} status={<Icon name="book-open" />}>
          {world.track ? "Briefing" : "Lesson"}
        </Item>
        <Separator />
        {world.challenges.map((c, i) => (
          <Item
            key={c.id}
            to={`/w/${world.id}/c/${c.id}`}
            active={activeChallenge === c.id}
            title={c.title}
            status={
              solved[c.id] ? (
                <Icon name="circle-check" className="text-success" />
              ) : revealed[c.id] ? (
                <Icon name="eye" className="text-warning" />
              ) : (
                <Icon name="circle" className="text-faint" />
              )
            }
            trailing={<DifficultyBadge level={c.difficulty} />}
          >
            {i + 1}. {c.title}
          </Item>
        ))}
        {nextWorld && (
          <>
            <Separator />
            {nextUnlocked ? (
              <Item to={`/w/${nextWorld.id}`} status={<Icon name="arrow-right" />}>
                {world.track ? nextWorld.title : "Next world"}
              </Item>
            ) : (
              <Item onClick={() => toast("Solve more challenges here first", "lock")} status={<Icon name="lock" />}>
                Next world (locked)
              </Item>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
