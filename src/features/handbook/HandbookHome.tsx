import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@/components/ui/Icon";
import { Tile } from "@/components/ui/Tile";
import { HANDBOOK_PAGES, searchHandbook } from "@/handbook";

/** /handbook: every page by chapter, with a search box. */
export function HandbookHome() {
  const [query, setQuery] = useState("");
  const chapters = searchHandbook(query);

  return (
    <div className="mx-auto max-w-[1100px]">
      <h1 className="mt-0 mb-1.5 text-[1.9rem]">Handbook</h1>
      <p className="mt-0 mb-5 max-w-[640px] text-muted">
        The theory behind the worlds, and everything a frontend engineer needs that cannot run in a browser tab: servers, builds,
        teamwork and production. {HANDBOOK_PAGES.length} pages with code samples, open from the start.
      </p>
      <input
        type="search"
        aria-label="Search the handbook"
        placeholder="Search: hydration, CORS, token refresh…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-6 w-full max-w-[460px] rounded-lg border border-line bg-surface px-3 py-2 text-fg placeholder:text-faint"
      />
      {chapters.length === 0 && <p role="status">Nothing found for “{query}”. Try a single word.</p>}
      {chapters.map((chapter) => (
        <section key={chapter.title} aria-label={chapter.title} className="mb-8">
          <h2 className="mt-0 mb-3 flex items-center gap-2.5 text-[1.1rem]">
            <Tile icon={chapter.icon} size="sm" />
            {chapter.title}
          </h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-3 p-0">
            {chapter.pages.map((page) => (
              <li key={page.slug}>
                <Link
                  to={`/handbook/${page.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-line bg-surface p-4 text-fg hover:border-line-strong hover:bg-surface-2 hover:no-underline"
                >
                  <b className="flex items-center gap-1.5">
                    {page.title}
                    <Icon name="arrow-right" size="sm" className="text-faint opacity-0 transition-opacity group-hover:opacity-100" />
                  </b>
                  <span className="mt-1 text-[0.86rem] text-muted">{page.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
