import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { formatTime } from "@/core/speedrun";

interface SpeedRunBarProps {
  startedAt: number;
  best?: number;
  onCancel: () => void;
}

/** Shown during a speed run: the running clock, the time to beat, and a way out. */
export function SpeedRunBar({ startedAt, best, onCancel }: SpeedRunBarProps) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);
  return (
    <div role="timer" aria-label="Speed run" className="mb-3.5 flex flex-wrap items-center gap-3 rounded-lg border border-accent/40 bg-accent-soft px-3.5 py-2 text-[0.9rem]">
      <Icon name="gauge" className="text-accent-text" />
      <b className="font-mono text-[1.05rem] tabular-nums">{formatTime(now - startedAt)}</b>
      <span className="flex-1 text-muted">
        Speed run: the editor is back at the starter code. Pass every test to set your time{best !== undefined ? ` (best: ${formatTime(best)})` : ""}.
      </span>
      <Button size="sm" variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}
