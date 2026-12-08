import { Icon } from "@/components/ui/Icon";
import { streak } from "@/core/progress";
import { cn } from "@/lib/cn";
import { useAppSelector } from "@/store/hooks";
import { selectDays } from "@/store/selectors";

export function StreakBadge() {
  const days = useAppSelector(selectDays);
  const n = streak(days);
  return (
    <span
      title="Days in a row with at least one solve"
      className={cn("inline-flex items-center gap-[5px] text-[0.88rem] font-semibold", n > 0 ? "text-warning" : "text-muted")}
    >
      <Icon name="flame" />
      {n}
    </span>
  );
}
