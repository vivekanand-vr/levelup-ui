import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { solutionChanged, solutionFiles } from "@/core/files";
import { CodeFrame } from "@/editor/CodeBlock";
import type { Challenge, Files } from "@/worlds";

interface SolutionsPanelProps {
  challenge: Challenge;
  ts: boolean;
  /** Called with the complete project of the chosen solution. */
  onLoad: (files: Files) => void;
  ref?: React.Ref<HTMLDivElement>;
}

/** Every known solution for a challenge, showing only the files each one changes, plus the explanation. */
export function SolutionsPanel({ challenge, ts, onLoad, ref }: SolutionsPanelProps) {
  const count = challenge.solutions.length;
  return (
    <Card ref={ref} className="scroll-mt-20">
      <h3 className="mt-0 mb-3.5 flex items-center gap-2 text-base">
        <Icon name="book-open" />
        Solutions · {count} way{count > 1 ? "s" : ""}
      </h3>
      {challenge.solutions.map((solution, i) => (
        <div key={i} className="mb-5 last:mb-0">
          <div className="flex items-center gap-2">
            <b className="flex-1 text-[0.84rem] text-muted">
              Way {i + 1}
              {solution.label ? `: ${solution.label}` : ""}
            </b>
            <Button
              variant="ghost"
              size="sm"
              title="Replace the editor contents with this solution"
              onClick={() => window.confirm("Replace your code with this solution?") && onLoad(solutionFiles(challenge, solution, ts))}
            >
              <Icon name="upload" size="sm" />
              Load into editor
            </Button>
          </div>
          {Object.entries(solutionChanged(solution, ts)).map(([name, code]) => (
            <CodeFrame key={name} fileName={name} code={code} />
          ))}
          {solution.note && <div className="prose-rq text-[0.88rem] text-muted" dangerouslySetInnerHTML={{ __html: solution.note }} />}
        </div>
      ))}
      {challenge.explain && (
        <div className="prose-rq">
          <div className="info" dangerouslySetInnerHTML={{ __html: challenge.explain }} />
        </div>
      )}
    </Card>
  );
}
