import type { CatalogEntry } from "@/core/catalog";

export interface InterviewFilter {
  /** A company name, or "" for all. */
  company: string;
  /** A level (world id), or "" for all. */
  level: string;
  query: string;
}

/** The questions that match every part of the filter. The search looks at titles and companies. */
export function filterQuestions(entries: readonly CatalogEntry[], { company, level, query }: InterviewFilter): CatalogEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter(({ challenge, world }) => {
    if (company && !challenge.companies?.includes(company)) return false;
    if (level && String(world.id) !== level) return false;
    const text = [challenge.title, ...(challenge.companies ?? [])].join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

/** Companies with their number of questions, the most asked first. */
export function companyCounts(entries: readonly CatalogEntry[]): Array<{ name: string; count: number }> {
  const counts = new Map<string, number>();
  for (const { challenge } of entries) for (const c of challenge.companies ?? []) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
