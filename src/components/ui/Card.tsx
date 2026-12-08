import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** The standard bordered surface used for lesson, prompt and solution panels. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mb-3.5 rounded-xl border border-line bg-surface px-6 py-[22px] max-sm:rounded-[10px] max-sm:p-4", className)}
      {...props}
    />
  );
}

export function Eyebrow({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("text-[0.72rem] font-semibold tracking-[0.08em] text-faint uppercase", className)} {...props} />;
}
