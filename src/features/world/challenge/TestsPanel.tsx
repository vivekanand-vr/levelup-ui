import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/cn";
import type { RunState } from "./useChallengeRun";

function Row({ tone, icon, children }: { tone: "pass" | "fail" | "idle"; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={cn("flex items-start gap-2.5 py-1.5 text-[0.88rem] not-first:border-t not-first:border-line")}>
      <span className={cn("mt-0.5", tone === "pass" && "text-success", tone === "fail" && "text-danger", tone === "idle" && "text-faint")}>
        {icon}
      </span>
      <div>{children}</div>
    </div>
  );
}

/** The checklist: test names before a run, a spinner while running, then pass / fail with the failure message. */
export function TestsPanel({ names, state }: { names: string[]; state: RunState }) {
  if (state.phase === "done") {
    return (
      <div>
        {state.results.map((r) => (
          <Row key={r.name} tone={r.pass ? "pass" : "fail"} icon={<Icon name={r.pass ? "circle-check" : "circle-x"} />}>
            {r.name}
            {!r.pass && <pre className="mt-1 mb-0 text-[0.76rem] break-words whitespace-pre-wrap text-muted">{r.error}</pre>}
          </Row>
        ))}
      </div>
    );
  }
  const loading = state.phase === "running" && state.loadingLibs && (
    <div className="flex items-center gap-2 pb-1.5 text-[0.84rem] text-faint">
      <Spinner size={13} />
      Loading libraries… (only the first run downloads them)
    </div>
  );
  if (!names.length) return loading ||  <div className="py-1.5 text-[0.84rem] text-faint">Run the tests to see the checklist.</div>;
  return (
    <div>
      {loading}
      {names.map((n) => (
        <Row key={n} tone="idle" icon={state.phase === "running" ? <Spinner size={13} /> : <Icon name="circle-dashed" />}>
          {n}
        </Row>
      ))}
    </div>
  );
}
