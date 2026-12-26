import { Link, useMatch, useNavigate } from "react-router-dom";
import { Icon } from "@/components/ui/Icon";
import { CHALLENGES, courseSolved, getWorld, INTERVIEW_CHALLENGES, TOTAL_XP } from "@/core/catalog";
import { PRACTICE_LABEL, pickPractice } from "@/core/practice";
import { dayStr, isWorldUnlocked, xpTotal } from "@/core/progress";
import { dueIds } from "@/core/review";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/lib/cn";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import { selectReviews, selectSolved } from "@/store/selectors";
import { drawerSet } from "@/store/uiSlice";
import { WORLDS } from "@/worlds";
import { RankMeter } from "./RankMeter";
import { StreakBadge } from "./StreakBadge";
import { ThemeButton } from "./ThemeButton";
import { TsToggle } from "./TsToggle";

interface NavItemProps {
  icon: string;
  selected?: boolean;
  /** A small count next to the label (for example challenges due for review). */
  badge?: number;
  onClick: () => void;
  title?: string;
  children: string;
}

/** A pill in the main nav: icon + label (label hidden on small screens). */
function NavItem({ icon, selected, badge, onClick, title, children }: NavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-current={selected ? "page" : undefined}
      className={cn(
        "nav-item inline-flex cursor-pointer items-center gap-[7px] rounded-full border-0 px-3.5 py-[6px] text-[0.84rem] font-medium whitespace-nowrap transition-colors max-[820px]:px-2.5",
        selected ? "nav-item-on text-fg" : "bg-transparent text-muted hover:bg-surface-2 hover:text-fg",
      )}
    >
      {/* Seven items: from 1210 to 1370px only the labels fit, below that only the icons */}
      <Icon name={icon} className={cn("min-[1210px]:max-[1370px]:hidden", selected && "text-accent-text")} />
      <span className="max-[1210px]:sr-only">{children}</span>
      {!!badge && (
        <span className="grid min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[0.68rem] leading-[18px] font-semibold text-on-accent" aria-label={`${badge} due for review`}>
          {badge}
        </span>
      )}
    </button>
  );
}

/** The app's top bar: brand, main navigation, and a HUD with language mode, streak, rank and theme. Its bottom edge shows overall course progress. */
export function TopBar() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const onPlayground = !!useMatch("/playground");
  const onBadges = !!useMatch("/badges");
  const onHandbook = !!useMatch("/handbook/*");
  const inWorld = useMatch("/w/:worldId/*");
  const onInterview = !!useMatch("/interview") || !!getWorld(inWorld?.params.worldId ?? "")?.track;
  const drawerOpen = useAppSelector((s) => s.ui.drawerOpen);
  const toast = useToast();
  const solved = useAppSelector(selectSolved);
  const reviews = useAppSelector(selectReviews);
  const courseShare = TOTAL_XP ? xpTotal(courseSolved(solved)) / TOTAL_XP : 0;
  const due = dueIds(reviews, solved, dayStr(new Date())).length;

  function practice() {
    const { progress, settings } = store.getState();
    // interview questions come back for review once solved, but Practice never brings up a new one
    const pool = [
      ...CHALLENGES.filter((e) => isWorldUnlocked(WORLDS, e.world, progress.solved, settings.unlockAll)),
      ...INTERVIEW_CHALLENGES.filter((e) => progress.solved[e.challenge.id]),
    ];
    const pick = pickPractice(pool, progress.solved, progress.reviews, dayStr(new Date()));
    if (!pick) return;
    toast(`${PRACTICE_LABEL[pick.reason]}: ${pick.entry.challenge.title}`, pick.reason === "due" ? "refresh-cw" : "shuffle");
    navigate(`/w/${pick.entry.world.id}/c/${pick.entry.challenge.id}`);
  }

  return (
    <header className="topbar sticky top-0 z-10 flex h-[58px] items-center gap-5 bg-bg/75 px-5 backdrop-blur-xl backdrop-saturate-150 max-sm:h-auto max-sm:flex-wrap max-sm:gap-2 max-sm:px-3 max-sm:py-2">
      <Link to="/" aria-label="LevelUp UI home" className="group flex items-center gap-2.5 whitespace-nowrap text-fg hover:no-underline">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
            <ellipse cx="12" cy="12" rx="9" ry="4" />
            <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(120 12 12)" />
            <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <span className="flex items-baseline gap-1 font-display text-[1.08rem] font-bold tracking-[-0.03em] max-lg:hidden">
          LevelUp
          <span className="brand-tag">UI</span>
        </span>
      </Link>

      <nav
        aria-label="Main"
        className="flex gap-0.5 rounded-full border border-line bg-surface/60 p-[3px] max-sm:order-last max-sm:w-full max-sm:justify-between"
      >
        <NavItem icon="map" selected={!onPlayground && !onBadges && !onHandbook && !onInterview} onClick={() => navigate("/")}>
          Map
        </NavItem>
        <NavItem
          icon="briefcase"
          selected={onInterview}
          onClick={() => navigate("/interview")}
          title="Frontend interview questions, with a filter by company"
        >
          Interview
        </NavItem>
        <NavItem icon="flask-conical" selected={onPlayground} onClick={() => navigate("/playground")}>
          Playground
        </NavItem>
        <NavItem
          icon="shuffle"
          badge={due}
          onClick={practice}
          title={due ? `${due} challenge${due === 1 ? "" : "s"} due for review. Practice brings back the ones you found hard.` : "A challenge to practise: due ones first, then new ones"}
        >
          Practice
        </NavItem>
        <NavItem icon="book-open" selected={onHandbook} onClick={() => navigate("/handbook")} title="Theory and reference pages with code samples">
          Handbook
        </NavItem>
        <NavItem icon="trophy" selected={onBadges} onClick={() => navigate("/badges")} title="Badges, speed run times and daily challenges">
          Badges
        </NavItem>
        <NavItem
          icon="book-marked"
          selected={drawerOpen}
          onClick={() => dispatch(drawerSet())}
          title="The fake ShopVerse store API you can import"
        >
          Store API
        </NavItem>
      </nav>

      <span className="flex-1" />

      <div className="flex items-center gap-2.5 max-sm:gap-1.5">
        <TsToggle />
        <div className="hud flex h-[38px] items-center gap-3 rounded-full border border-line bg-surface/60 pr-3.5 pl-3 max-sm:gap-1.5 max-sm:pr-1.5 max-sm:pl-2">
          <StreakBadge />
          <span className="h-5 w-px bg-line max-sm:hidden" />
          <RankMeter />
        </div>
        <ThemeButton />
      </div>

      <span className="topbar-progress" aria-hidden="true" title="Course progress">
        <span style={{ width: `${courseShare * 100}%` }} />
      </span>
    </header>
  );
}
