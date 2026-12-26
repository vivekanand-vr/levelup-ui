import { useEffect, useState, type ComponentProps } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card, Eyebrow } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { getWorld } from "@/core/catalog";
import { isWorldUnlocked } from "@/core/progress";
import { Info, Quiz, Tip, Warn } from "@/features/world/lesson/lessonComponents";
import { getHandbookPage, HANDBOOK, HANDBOOK_PAGES, loadHandbookPage, type HandbookContent, type HandbookPage } from "@/handbook";
import { cn } from "@/lib/cn";
import { useAppSelector } from "@/store/hooks";
import { selectSolved, selectUnlockAll } from "@/store/selectors";
import { WORLDS } from "@/worlds";
import { HandbookCode } from "./HandbookCode";

/** Links to other sites open in a new tab, so the reader keeps their place. */
function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  return /^https?:/.test(href) ? <a href={href} target="_blank" rel="noreferrer" {...props} /> : <a href={href} {...props} />;
}
const components = { pre: HandbookCode, a: Anchor, Tip, Warn, Info, Quiz };

type Loaded = { slug: string; Content: HandbookContent } | { slug: string; failed: true };

/** /handbook/:slug: one page, with all pages in a sidebar and the previous and next page below it. */
export function HandbookArticle() {
  const { slug = "" } = useParams();
  const page = getHandbookPage(slug);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    if (!getHandbookPage(slug)) return;
    loadHandbookPage(slug).then(
      (Content) => !ignore && setLoaded({ slug, Content }),
      () => !ignore && setLoaded({ slug, failed: true }),
    );
    return () => {
      ignore = true;
    };
  }, [slug, attempt]);

  if (!page) return <Navigate to="/handbook" replace />;
  const chapter = HANDBOOK.find((c) => c.pages.includes(page))!;
  const index = HANDBOOK_PAGES.indexOf(page);
  const current = loaded?.slug === slug ? loaded : null;

  return (
    <div className="grid grid-cols-[256px_minmax(0,1fr)] items-start gap-5 max-[960px]:grid-cols-1 max-[960px]:gap-3">
      <Contents active={slug} />
      <article className="min-w-0">
        <Card className="prose-rq max-w-[860px]">
          <Eyebrow>Handbook · {chapter.title}</Eyebrow>
          <h1>{page.title}</h1>
          {!current && <p role="status">Loading the page…</p>}
          {current && "failed" in current && (
            <div role="alert">
              <p>This page could not be loaded. Check your connection.</p>
              <Button onClick={() => { setLoaded(null); setAttempt((n) => n + 1); }}>Try again</Button>
            </div>
          )}
          {current && "Content" in current && <current.Content components={components} />}
          <Practice page={page} />
        </Card>
        <nav aria-label="Previous and next page" className="flex max-w-[860px] justify-between gap-3 text-[0.9rem]">
          <Neighbour page={HANDBOOK_PAGES[index - 1]} direction="previous" />
          <Neighbour page={HANDBOOK_PAGES[index + 1]} direction="next" />
        </nav>
      </article>
    </div>
  );
}

function Contents({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="sticky top-[78px] max-h-[calc(100vh-98px)] overflow-auto pb-3 max-[960px]:static max-[960px]:max-h-none max-[960px]:rounded-xl max-[960px]:border max-[960px]:border-line max-[960px]:bg-surface max-[960px]:p-2">
      <Link to="/handbook" className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 text-[0.86rem] text-muted hover:text-fg">
        <Icon name="chevron-left" size="sm" /> All pages
      </Link>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="float-right hidden cursor-pointer px-2.5 py-1 text-[0.86rem] text-accent-text max-[960px]:block"
      >
        Contents
      </button>
      <nav aria-label="Handbook" className={cn("max-[960px]:hidden", open && "max-[960px]:block")}>
        {HANDBOOK.map((chapter) => (
          <div key={chapter.title} className="mb-3">
            <Eyebrow className="px-2.5 py-1">{chapter.title}</Eyebrow>
            {chapter.pages.map((p) => (
              <Link
                key={p.slug}
                to={`/handbook/${p.slug}`}
                onClick={() => setOpen(false)}
                aria-current={p.slug === active ? "page" : undefined}
                className={cn(
                  "block rounded-lg px-2.5 py-[5px] text-[0.86rem] text-muted hover:bg-surface-2 hover:text-fg hover:no-underline",
                  p.slug === active && "bg-surface-2 text-fg shadow-[inset_2px_0_0_var(--accent)]",
                )}
              >
                {p.title}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}

/** Links to the worlds where the topic is practised. A locked world is named, but not linked. */
function Practice({ page }: { page: HandbookPage }) {
  const solved = useAppSelector(selectSolved);
  const unlockAll = useAppSelector(selectUnlockAll);
  const worlds = (page.practice ?? []).flatMap((id) => getWorld(id) ?? []);
  if (!worlds.length) return null;
  const chip = "inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-[0.84rem]";
  return (
    <section aria-label="Practise" className="mt-8 border-t border-line pt-4">
      <Eyebrow>Practise it</Eyebrow>
      <div className="mt-2 flex flex-wrap gap-2">
        {worlds.map((w) =>
          isWorldUnlocked(WORLDS, w, solved, unlockAll) ? (
            <Link key={w.id} to={`/w/${w.id}`} className={cn(chip, "text-fg hover:bg-surface-2 hover:no-underline")}>
              <Icon name={w.icon} size="sm" className="text-accent-text" /> World {w.id}: {w.title}
            </Link>
          ) : (
            <span key={w.id} className={cn(chip, "text-muted")} title="This world is still locked">
              <Icon name="lock" size="sm" /> World {w.id}: {w.title}
            </span>
          ),
        )}
      </div>
    </section>
  );
}

function Neighbour({ page, direction }: { page?: HandbookPage; direction: "previous" | "next" }) {
  if (!page) return <span />;
  return (
    <Link to={`/handbook/${page.slug}`} rel={direction === "next" ? "next" : "prev"} className="inline-flex items-center gap-1.5 text-muted hover:text-fg">
      {direction === "previous" && <Icon name="chevron-left" size="sm" />}
      {page.title}
      {direction === "next" && <Icon name="chevron-right" size="sm" />}
    </Link>
  );
}
