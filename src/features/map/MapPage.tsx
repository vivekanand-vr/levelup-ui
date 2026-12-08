import { useNavigate } from "react-router-dom";
import { Eyebrow } from "@/components/ui/Card";
import { CHALLENGES } from "@/core/catalog";
import { UNLOCK_RATIO } from "@/core/constants";
import { isWorldUnlocked, solvedIn, streak, xpTotal } from "@/core/progress";
import { useToast } from "@/hooks/useToast";
import { useAppSelector } from "@/store/hooks";
import { selectDays, selectSolved, selectUnlockAll } from "@/store/selectors";
import { WORLDS } from "@/worlds";
import { MapSettings } from "./MapSettings";
import { WorldCard } from "./WorldCard";

function Stat({ value, total, label }: { value: number; total?: number; label: string }) {
  return (
    <div className="text-right max-sm:text-left">
      <b className="block text-[1.35rem] font-semibold tracking-tight">
        {value}
        {total !== undefined && <span className="text-[0.9rem] text-faint">/{total}</span>}
      </b>
      <span className="text-[0.75rem] text-faint">{label}</span>
    </div>
  );
}

/** The home screen: every world as a card, with overall progress. */
export function MapPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const solved = useAppSelector(selectSolved);
  const unlockAll = useAppSelector(selectUnlockAll);
  const days = useAppSelector(selectDays);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow>ShopVerse · Front-end team</Eyebrow>
          <h1 className="mt-1 mb-2 text-[1.9rem] max-sm:text-2xl">Learn React by playing</h1>
          <p className="m-0 max-w-[660px] text-muted">
            You're building the ShopVerse store's front-end. Each world teaches a group of React and Tailwind CSS concepts through a short
            lesson and real UI tasks, checked by automated tests. Turn on <b>TS</b> in the top bar to do everything in TypeScript. Solve{" "}
            {Math.round(UNLOCK_RATIO * 100)}% of a world to unlock the next.
          </p>
        </div>
        <div className="flex gap-6 max-sm:w-full">
          <Stat value={Object.keys(solved).length} total={CHALLENGES.length} label="challenges" />
          <Stat value={xpTotal(solved)} label="XP earned" />
          <Stat value={streak(days)} label="day streak" />
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3 max-sm:grid-cols-1">
        {WORLDS.map((world) => {
          const unlocked = isWorldUnlocked(WORLDS, world, solved, unlockAll);
          return (
            <WorldCard
              key={world.id}
              world={world}
              solved={solvedIn(world, solved)}
              unlocked={unlocked}
              onOpen={() => (unlocked ? navigate(`/w/${world.id}`) : toast("Solve more of the previous world to unlock this one", "lock"))}
            />
          );
        })}
      </div>

      <MapSettings />
    </>
  );
}
