import { Icon } from "@/components/ui/Icon";
import type { FollowUp } from "@/worlds";

/** The follow-ups the interviewer has added so far, and how many are still to come. */
export function FollowUps({ followUps, reached }: { followUps: readonly FollowUp[]; reached: number }) {
  if (!followUps.length) return null;
  const hidden = followUps.length - reached;
  return (
    <>
      {followUps.slice(0, reached).map((f) => (
        <section key={f.title} aria-label={`Follow-up: ${f.title}`} className="mt-4 border-l-2 border-accent pl-4">
          <h3 className="mt-0 mb-1 text-[1rem]">Follow-up: {f.title}</h3>
          <div className="prose-rq prose-prompt text-[0.95rem]" dangerouslySetInnerHTML={{ __html: f.prompt }} />
        </section>
      ))}
      {hidden > 0 && (
        <p className="mt-3 mb-0 flex items-center gap-1.5 text-[0.82rem] text-muted">
          <Icon name="briefcase" size="sm" />
          {hidden === 1 ? "A follow-up appears" : `${hidden} follow-ups appear, one at a time,`} when the tests pass. Target shows the
          finished version.
        </p>
      )}
    </>
  );
}
