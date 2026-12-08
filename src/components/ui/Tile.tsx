import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

interface TileProps {
  icon: string;
  tone?: "accent" | "success" | "muted";
  size?: "md" | "sm";
  className?: string;
}

const TONE = {
  accent: "bg-accent-soft text-accent-text",
  success: "bg-success-soft text-success",
  muted: "bg-surface-2 text-faint",
};

/** A rounded square holding a world's icon. */
export function Tile({ icon, tone = "accent", size = "md", className }: TileProps) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center",
        size === "md" ? "size-[38px] rounded-[10px]" : "size-8 rounded-lg",
        TONE[tone],
        className,
      )}
    >
      <Icon name={icon} size="lg" />
    </span>
  );
}
