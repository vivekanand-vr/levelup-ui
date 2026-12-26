import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { DifficultyBadge } from "@/components/ui/Difficulty";
import { Icon } from "@/components/ui/Icon";
import { Tile } from "@/components/ui/Tile";
import { INTERVIEW_CHALLENGES } from "@/core/catalog";
import { cn } from "@/lib/cn";
import { useAppSelector } from "@/store/hooks";
import { selectSolved } from "@/store/selectors";
import { INTERVIEW_WORLDS } from "@/worlds";
import { companyCounts, filterQuestions } from "./filter";

const COMPANIES = companyCounts(INTERVIEW_CHALLENGES);
/** Companies shown before "Show all". */
const TOP = 12;

function Chip({ selected, onClick, count, children }: { selected: boolean; onClick: () => void; count?: number; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full border px-3 py-1 text-[0.82rem] font-medium",
        selected ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-muted hover:border-line-strong hover:text-fg",
      )}
    >
      {children}
      {count !== undefined && <span className="ml-1.5 tabular-nums opacity-70">{count}</span>}
    </button>
  );
}

/** /interview: every interview question by level, filtered by company, level and text. The company and level live in the URL. */
export function InterviewPage() {
  const solved = useAppSelector(selectSolved);
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const company = params.get("company") ?? "";
  const level = params.get("level") ?? "";
  const topHasCompany = !company || COMPANIES.slice(0, TOP).some((c) => c.name === company);
  const [showAll, setShowAll] = useState(!topHasCompany);

  const found = filterQuestions(INTERVIEW_CHALLENGES, { company, level, query });
  const solvedFound = found.filter((e) => solved[e.challenge.id]).length;
  const setFilter = (key: "company" | "level", value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  return (
    <div className="mx-auto max-w-[1100px]">
      <h1 className="mt-0 mb-1.5 text-[1.9rem]">Interview track</h1>
      <p className="mt-0 mb-5 max-w-[680px] text-muted">
        {INTERVIEW_CHALLENGES.length} questions: most follow what candidates reported from frontend interviews, and the Next.js versions are
        our own. Everything is open from the start. Many have a follow-up that appears once your first version works, as in a real round.
      </p>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input
          type="search"
          aria-label="Search the questions"
          placeholder="Search: carousel, form, Uber…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full max-w-[320px] rounded-lg border border-line bg-surface px-3 py-2 text-fg placeholder:text-faint"
        />
        <div role="group" aria-label="Level" className="flex flex-wrap gap-1.5">
          <Chip selected={!level} onClick={() => setFilter("level", "")}>
            All levels
          </Chip>
          {INTERVIEW_WORLDS.map((w) => (
            <Chip key={w.id} selected={level === String(w.id)} onClick={() => setFilter("level", String(w.id))}>
              {w.title}
            </Chip>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Company" className="mb-5 flex flex-wrap gap-1.5">
        <Chip selected={!company} onClick={() => setFilter("company", "")}>
          All companies
        </Chip>
        {(showAll ? COMPANIES : COMPANIES.slice(0, TOP)).map((c) => (
          <Chip key={c.name} selected={company === c.name} count={c.count} onClick={() => setFilter("company", c.name)}>
            {c.name}
          </Chip>
        ))}
        {COMPANIES.length > TOP && (
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            className="cursor-pointer px-2 text-[0.82rem] text-accent-text hover:underline"
          >
            {showAll ? "Show fewer" : `Show all ${COMPANIES.length}`}
          </button>
        )}
      </div>

      <p role="status" className="mt-0 mb-5 text-[0.86rem] text-muted">
        {found.length === 0 ? (
          "No question matches. Try another company or a single word."
        ) : (
          <>
            <b className="text-fg">{found.length}</b> question{found.length === 1 ? "" : "s"}, {solvedFound} solved
          </>
        )}
      </p>

      {INTERVIEW_WORLDS.map((world) => {
        const list = found.filter((e) => e.world.id === world.id);
        if (!list.length) return null;
        return (
          <section key={world.id} aria-label={world.title} className="mb-9">
            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Tile icon={world.icon} size="sm" />
              <h2 className="m-0 text-[1.15rem]">{world.title}</h2>
              <Link to={`/w/${world.id}/lesson`} className="text-[0.84rem]">
                Read the briefing
              </Link>
              <p className="m-0 w-full text-[0.86rem] text-muted">{world.tagline}</p>
            </div>
            <ul className="m-0 list-none divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface p-0">
              {list.map(({ challenge }) => (
                <li key={challenge.id}>
                  <Link
                    to={`/w/${world.id}/c/${challenge.id}`}
                    className="flex items-center gap-3 px-4 py-3 text-fg hover:bg-surface-2 hover:no-underline"
                  >
                    <Icon
                      name={solved[challenge.id] ? "circle-check" : "circle"}
                      className={solved[challenge.id] ? "text-success" : "text-faint"}
                    />
                    <span className="min-w-0 flex-1">
                      <b className="font-semibold">{challenge.title}</b>
                      {solved[challenge.id] && <span className="sr-only"> (solved)</span>}
                      <span className="block truncate text-[0.8rem] text-muted">
                        {challenge.companies?.join(", ") ?? "Practice question, no company named"}
                      </span>
                    </span>
                    {!!challenge.followUps && (
                      <span className="text-[0.76rem] whitespace-nowrap text-faint max-sm:hidden">
                        {challenge.followUps} follow-up{challenge.followUps === 1 ? "" : "s"}
                      </span>
                    )}
                    <DifficultyBadge level={challenge.difficulty} pill />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
