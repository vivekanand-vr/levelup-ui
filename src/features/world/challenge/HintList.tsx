import { Icon } from "@/components/ui/Icon";

/** The hints the learner has asked for so far (HTML from the challenge definition). */
export function HintList({ hints, shown }: { hints: string[]; shown: number }) {
  return (
    <>
      {hints.slice(0, shown).map((hint, i) => (
        <div
          key={i}
          className="mb-2.5 flex gap-2.5 rounded-lg border border-dashed border-accent-line bg-accent-soft px-3.5 py-2.5 text-[0.9rem]"
        >
          <Icon name="lightbulb" className="mt-[3px] text-accent-text" />
          <div>
            <b>Hint {i + 1}.</b> <span dangerouslySetInnerHTML={{ __html: hint }} />
          </div>
        </div>
      ))}
    </>
  );
}
