import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

interface FileTabsProps {
  names: string[];
  active: string;
  entry: string;
  onSelect: (name: string) => void;
  /** Playground only: show the + button and a delete cross on every file except the entry. */
  editable?: boolean;
  onAdd?: () => void;
  onDelete?: (name: string) => void;
}

export function FileTabs({ names, active, entry, onSelect, editable, onAdd, onDelete }: FileTabsProps) {
  return (
    <div role="tablist" aria-label="Files" className="flex min-w-0 gap-0.5 overflow-x-auto">
      {names.map((name) => (
        <div
          key={name}
          role="tab"
          aria-selected={name === active}
          tabIndex={0}
          onClick={() => onSelect(name)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(name)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-[5px] font-mono text-[0.78rem] font-medium",
            name === active ? "border-line bg-surface-2 text-fg" : "border-transparent text-muted hover:text-fg",
          )}
        >
          <Icon name="file-code" />
          {name}
          {editable && name !== entry && (
            <button
              type="button"
              title="Delete file"
              aria-label={`Delete ${name}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(name);
              }}
              className="cursor-pointer px-0.5 opacity-50 hover:text-danger hover:opacity-100"
            >
              <Icon name="x" />
            </button>
          )}
        </div>
      ))}
      {editable && (
        <button
          type="button"
          title="New file"
          aria-label="New file"
          onClick={onAdd}
          className="inline-flex cursor-pointer items-center rounded-md border border-transparent px-2.5 py-[5px] text-muted hover:text-fg"
        >
          <Icon name="plus" />
        </button>
      )}
    </div>
  );
}
