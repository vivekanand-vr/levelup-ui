import type { ReactNode, RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { PreviewStatus } from "@/sandbox/usePreview";

interface PreviewPaneProps {
  iframeRef: RefObject<HTMLIFrameElement | null>;
  status: PreviewStatus;
  showingTarget: boolean;
  dark: boolean;
  onToggleDark: () => void;
  onReload: () => void;
  /** Challenges only: preview the official solution. */
  onToggleTarget?: () => void;
  children?: ReactNode;
}

/** The sandbox iframe with its small toolbar (status dot, Target, dark mode, reload). */
export function PreviewPane({ iframeRef, status, showingTarget, dark, onToggleDark, onReload, onToggleTarget }: PreviewPaneProps) {
  return (
    <div className="flex min-h-0 min-w-0 flex-col bg-surface-2 max-[960px]:h-[360px]">
      <div className="flex items-center gap-1 border-b border-line px-2 py-[5px] text-[0.76rem] text-faint">
        <span className="inline-flex flex-1 items-center gap-1.5">
          <span
            className={cn(
              "size-[7px] rounded-full",
              status === "error" ? "bg-danger" : status === "loading" ? "animate-pulse bg-faint" : showingTarget ? "bg-info" : "bg-success",
            )}
          />
          {status === "loading" ? "Loading libraries…" : showingTarget ? "Target (the official solution)" : "Your app"}
        </span>
        {onToggleTarget && (
          <Button
            variant="ghost"
            size="sm"
            active={showingTarget}
            onClick={onToggleTarget}
            title="Preview what the finished result looks like"
          >
            <Icon name="crosshair" size="sm" />
            Target
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          active={dark}
          onClick={onToggleDark}
          aria-pressed={dark}
          title='Preview in dark mode (adds class="dark")'
          aria-label="Preview in dark mode"
        >
          <Icon name="moon" size="sm" />
        </Button>
        <Button variant="ghost" size="sm" onClick={onReload} title="Reload preview" aria-label="Reload preview">
          <Icon name="refresh-cw" size="sm" />
        </Button>
      </div>
      <iframe ref={iframeRef} title="Preview" className="w-full flex-1 border-0 bg-white" />
    </div>
  );
}
