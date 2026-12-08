import type { CSSProperties, ReactNode } from "react";
import { solvedIn } from "@/core/progress";
import type { ProgressState } from "@/core/types";
import type { Act } from "./journey";

interface ActSectionProps {
  act: Act;
  solved: ProgressState["solved"];
  /** Hue of the act's first world, used for the rail. */
  hue: number;
  last: boolean;
  children: ReactNode;
}

/** One chapter of the journey: a numbered rail on the left, the act's title and progress, and its world cards. */
export function ActSection({ act, solved, hue, last, children }: ActSectionProps) {
  const total = act.worlds.reduce((n, w) => n + w.challenges.length, 0);
  const done = act.worlds.reduce((n, w) => n + solvedIn(w, solved), 0);
  const share = total ? done / total : 0;

  return (
    <section
      aria-labelledby={`act-${act.numeral}`}
      className="act grid grid-cols-[56px_1fr] gap-x-6 max-md:grid-cols-[36px_1fr] max-md:gap-x-3.5"
      style={{ "--h": hue, "--fill": `${share * 100}%` } as CSSProperties}
    >
      <div className="relative flex flex-col items-center">
        <span className="act-node" data-done={share === 1 || undefined}>
          {act.numeral}
        </span>
        {!last && <span className="act-rail" aria-hidden="true" />}
      </div>

      <div className={last ? "pb-2" : "pb-14 max-md:pb-10"}>
        <header className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pt-1.5">
          <div>
            <div className="font-mono text-[0.7rem] tracking-[0.16em] text-faint uppercase">Act {act.numeral}</div>
            <h2 id={`act-${act.numeral}`} className="m-0 font-display text-[1.7rem] font-semibold tracking-[-0.03em] max-sm:text-[1.4rem]">
              {act.title}
            </h2>
            <p className="m-0 mt-1 max-w-[560px] text-[0.9rem] text-muted">{act.blurb}</p>
          </div>
          <div className="w-[200px] max-sm:w-full">
            <div className="mb-1.5 flex justify-between text-[0.74rem] text-faint">
              <span>
                <b className="font-semibold text-fg tabular-nums">{done}</b> / {total} challenges
              </span>
              <span className="tabular-nums">{Math.round(share * 100)}%</span>
            </div>
            <div className="act-bar">
              <span />
            </div>
          </div>
        </header>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(272px,1fr))] gap-4 max-sm:grid-cols-1">{children}</div>
      </div>
    </section>
  );
}
