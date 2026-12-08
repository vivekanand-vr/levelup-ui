import { cn } from "@/lib/cn";

/** A small rotating ring. `onAccent` recolours it for use inside a primary button. */
export function Spinner({ size = 16, onAccent, className }: { size?: number; onAccent?: boolean; className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        "inline-block animate-spin rounded-full border-2 border-line-strong",
        onAccent ? "border-t-on-accent" : "border-t-accent",
        className,
      )}
      style={{ width: size, height: size }}
    />
  );
}
