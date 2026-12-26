import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@/components/ui/Icon";
import { CHALLENGES, TOTAL_XP } from "@/core/catalog";
import { rankFor, xpTotal } from "@/core/progress";
import { useToast } from "@/hooks/useToast";
import { useAppSelector } from "@/store/hooks";
import { selectDays, selectCourseSolved, selectUnlockAll } from "@/store/selectors";
import { WORLDS } from "@/worlds";
import { ActSection } from "./ActSection";
import { CourseComplete } from "./CourseComplete";
import { DailyChallenge } from "./DailyChallenge";
import { groupIntoActs, journey, worldHue } from "./journey";
import { MapSettings } from "./MapSettings";
import { PlayerCard } from "./PlayerCard";
import { WorldCard } from "./WorldCard";

const STEPS = [
  { icon: "book-open", title: "Read", text: "a short, runnable lesson" },
  { icon: "code-xml", title: "Build", text: "real ShopVerse UI tasks" },
  { icon: "list-checks", title: "Pass", text: "automated tests to earn XP" },
];

const ACTS = groupIntoActs(WORLDS);

/** The home screen: a hero with the player's stats and a "continue" button, then every world grouped into acts along a path. */
export function MapPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const solved = useAppSelector(selectCourseSolved);
  const unlockAll = useAppSelector(selectUnlockAll);
  const days = useAppSelector(selectDays);

  const path = useMemo(() => journey(WORLDS, solved, unlockAll), [solved, unlockAll]);
  const solvedIds = useMemo(() => new Set(Object.keys(solved)), [solved]);
  const { current, nextChallenge, fresh } = path;
  const rankName = rankFor(xpTotal(solved), TOTAL_XP).name;

  return (
    <>
      <section className="hero relative mb-16 overflow-hidden rounded-[28px] border border-line max-sm:mb-10 max-sm:rounded-[20px]">
        <div className="hero-aurora" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />

        <div className="relative grid items-center gap-10 p-10 lg:grid-cols-[1.25fr_1fr] max-md:p-6 max-sm:gap-8 max-sm:p-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 py-1 pr-3 pl-2 text-[0.76rem] text-muted backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              {fresh ? "Day one on the ShopVerse front-end team" : `Welcome back, ${rankName}`}
            </span>

            <h1 className="mt-5 mb-4 font-display text-[clamp(2.3rem,4.6vw,3.8rem)] leading-[1.02] font-bold tracking-[-0.045em]">
              Ship the storefront, <span className="hero-gradient block">one component at a time.</span>
            </h1>
            <p className="m-0 max-w-[540px] text-[1.02rem] text-muted">
              From your first JSX tag to a full-stack Next.js app: <b className="font-semibold text-fg">{CHALLENGES.length} hands-on tasks</b>{" "}
              across {WORLDS.length} worlds, each one verified by real tests right in your browser. No installs, no videos. Just you, an
              editor and a store that needs building.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button type="button" className="cta-primary group" onClick={() => navigate(`/w/${current.id}`)}>
                <span className="grid size-8 place-items-center rounded-full bg-white/15">
                  <Icon name="play" />
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-[0.95rem] font-semibold">
                    {fresh ? "Start your first world" : path.complete ? "Revisit a world" : "Continue the journey"}
                  </span>
                  <span className="block max-w-[260px] truncate text-[0.76rem] font-normal opacity-80">
                    World {current.id} · {fresh || !nextChallenge ? current.title : nextChallenge.title}
                  </span>
                </span>
                <Icon name="arrow-right" className="ml-1 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button type="button" className="cta-secondary" onClick={() => navigate("/playground")}>
                <Icon name="flask-conical" />
                Open playground
              </button>
            </div>

            <ol className="m-0 mt-8 flex list-none flex-wrap gap-x-6 gap-y-3 p-0">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex items-center gap-2.5 text-[0.82rem] text-muted">
                  <span className="grid size-8 place-items-center rounded-lg border border-line bg-surface/70 text-accent-text">
                    <Icon name={s.icon} />
                  </span>
                  <span>
                    <span className="mr-1 font-mono text-[0.7rem] text-faint">0{i + 1}</span>
                    <b className="font-semibold text-fg">{s.title}</b> {s.text}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <PlayerCard solved={solved} days={days} path={path} />
        </div>
      </section>

      {path.complete && <CourseComplete />}
      <DailyChallenge />

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[0.72rem] tracking-[0.16em] text-accent-text uppercase">The path</div>
          <h2 className="m-0 font-display text-[2rem] font-semibold tracking-[-0.035em] max-sm:text-[1.6rem]">
            {ACTS.length} acts, {WORLDS.length} worlds, one store
          </h2>
        </div>
        <p className="m-0 max-w-[380px] text-[0.86rem] text-muted">
          Each world is a lesson plus hands-on challenges. The ring and pips fill as you solve them.
        </p>
      </div>

      {ACTS.map((act, ai) => (
        <ActSection
          key={act.title}
          act={act}
          solved={solved}
          hue={worldHue(WORLDS.indexOf(act.worlds[0]), WORLDS.length)}
          last={ai === ACTS.length - 1}
        >
          {act.worlds.map((world) => {
            const i = WORLDS.indexOf(world);
            const status = path.status(world);
            return (
              <WorldCard
                key={world.id}
                world={world}
                solvedIds={solvedIds}
                status={status}
                hue={worldHue(i, WORLDS.length)}
                index={i}
                toUnlock={path.toUnlock(world)}
                prevId={path.gate(world)?.id}
                onOpen={() =>
                  status !== "locked" ? navigate(`/w/${world.id}`) : toast("Solve more of the previous world to unlock this one", "lock")
                }
              />
            );
          })}
        </ActSection>
      ))}

      <MapSettings />
    </>
  );
}
