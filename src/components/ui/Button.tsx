import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "default" | "primary" | "ghost";
type Size = "md" | "sm" | "icon";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
  /** Highlighted "on" state for toggle buttons. */
  active?: boolean;
}

const BASE =
  "inline-flex cursor-pointer items-center whitespace-nowrap rounded-lg border font-medium transition-colors " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-40";

const VARIANT: Record<Variant, string> = {
  default: "border-line bg-surface text-fg enabled:hover:border-line-strong enabled:hover:bg-surface-2",
  primary: "border-accent bg-accent font-semibold text-on-accent enabled:hover:border-accent-hover enabled:hover:bg-accent-hover",
  ghost: "border-transparent bg-transparent text-muted enabled:hover:bg-surface-2 enabled:hover:text-fg",
};

const SIZE: Record<Size, string> = {
  md: "gap-[7px] px-3 py-[7px] text-[0.86rem]",
  sm: "gap-[5px] px-[9px] py-1 text-[0.78rem]",
  icon: "p-[7px] text-[0.86rem]",
};

export function Button({ variant = "default", size = "md", active, className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        BASE,
        VARIANT[variant],
        SIZE[size],
        active && "bg-accent-soft text-accent-text enabled:hover:bg-accent-soft",
        className,
      )}
      {...props}
    />
  );
}
