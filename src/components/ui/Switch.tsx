import type { ReactNode } from "react";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}

/** A labelled on/off toggle built on a real checkbox, so it is keyboard and screen-reader friendly. */
export function Switch({ checked, onChange, children }: SwitchProps) {
  return (
    <label className="inline-flex cursor-pointer select-none items-center gap-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={
          "relative m-0 h-[18px] w-8 cursor-pointer appearance-none rounded-full border border-line-strong bg-surface-3 transition-colors " +
          "after:absolute after:left-0.5 after:top-0.5 after:h-3 after:w-3 after:rounded-full after:bg-muted after:transition-transform after:content-[''] " +
          "checked:border-accent checked:bg-accent checked:after:translate-x-3.5 checked:after:bg-on-accent"
        }
      />
      {children}
    </label>
  );
}
