import { cn } from "@/lib/cn";
import { ICONS, type IconName } from "./icons";

interface IconProps {
  /** An icon name from `icons.ts`. Unknown names (for example from a world's meta) render a blank space of the same size. */
  name: IconName | (string & {});
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE = { sm: 14, md: 16, lg: 20 } as const;

export function Icon({ name, size = "md", className }: IconProps) {
  const Cmp = (ICONS as Record<string, (typeof ICONS)[IconName]>)[name];
  const px = SIZE[size];
  if (!Cmp) return <span aria-hidden="true" className={cn("inline-block shrink-0", className)} style={{ width: px, height: px }} />;
  return <Cmp aria-hidden="true" width={px} height={px} strokeWidth={1.9} className={cn("shrink-0", className)} />;
}
