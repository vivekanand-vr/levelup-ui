import type { ComponentProps } from "react";
import { Link, useMatch, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { CHALLENGES } from "@/core/catalog";
import { pickPractice } from "@/core/practice";
import { isWorldUnlocked } from "@/core/progress";
import { cn } from "@/lib/cn";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import { drawerSet } from "@/store/uiSlice";
import { WORLDS } from "@/worlds";
import { RankMeter } from "./RankMeter";
import { StreakBadge } from "./StreakBadge";
import { ThemeButton } from "./ThemeButton";
import { TsToggle } from "./TsToggle";

interface NavButtonProps extends ComponentProps<typeof Button> {
  icon: string;
  selected?: boolean;
}

/** A top-bar button: icon + label (label hidden on small screens). */
function NavButton({ icon, selected, children, className, ...props }: NavButtonProps) {
  return (
    <Button
      variant="ghost"
      className={cn("max-sm:p-2", selected && "bg-surface-2 text-fg", className)}
      aria-current={selected ? "page" : undefined}
      {...props}
    >
      <Icon name={icon} />
      <span className="max-sm:sr-only">{children}</span>
    </Button>
  );
}

export function TopBar() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const onPlayground = !!useMatch("/playground");
  const drawerOpen = useAppSelector((s) => s.ui.drawerOpen);

  function practice() {
    const { progress, settings } = store.getState();
    const pool = CHALLENGES.filter((e) => isWorldUnlocked(WORLDS, e.world, progress.solved, settings.unlockAll));
    const pick = pickPractice(pool, progress.solved);
    if (pick) navigate(`/w/${pick.world.id}/c/${pick.challenge.id}`);
  }

  return (
    <header className="sticky top-0 z-10 flex h-[58px] items-center gap-5 border-b border-line bg-bg/80 px-5 backdrop-blur-md backdrop-saturate-150 max-sm:h-[54px] max-sm:gap-2 max-sm:px-3">
      <Link
        to="/"
        aria-label="ReactQuest home"
        className="flex items-center gap-2.5 font-bold tracking-tight whitespace-nowrap text-fg hover:no-underline"
      >
        <span className="relative size-[22px] rounded-md bg-accent before:absolute before:inset-x-[3px] before:inset-y-[5px] before:rounded-full before:border-[1.6px] before:border-white before:content-[''] after:absolute after:inset-x-[3px] after:inset-y-[5px] after:rotate-60 after:rounded-full after:border-[1.6px] after:border-white after:content-['']" />
        <span className="max-sm:hidden">ReactQuest</span>
      </Link>

      <nav aria-label="Main" className="flex flex-1 gap-0.5 max-sm:justify-center">
        <NavButton icon="map" selected={!onPlayground} onClick={() => navigate("/")}>
          Map
        </NavButton>
        <NavButton icon="flask-conical" selected={onPlayground} onClick={() => navigate("/playground")}>
          Playground
        </NavButton>
        <NavButton icon="shuffle" onClick={practice} title="Random challenge from what you have unlocked">
          Practice
        </NavButton>
        <NavButton
          icon="book-marked"
          selected={drawerOpen}
          onClick={() => dispatch(drawerSet())}
          title="The fake ShopVerse store API you can import"
        >
          Store API
        </NavButton>
      </nav>

      <div className="flex items-center gap-3.5 max-sm:gap-1.5">
        <TsToggle />
        <StreakBadge />
        <RankMeter />
        <ThemeButton />
      </div>
    </header>
  );
}
