import { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { cn } from "@/lib/cn";
import { editorTheme, highlighting, languageFor } from "./theme";

interface CodeBlockProps {
  code: string;
  /** Used to pick the language: .tsx / .ts get TypeScript highlighting. */
  fileName: string;
  className?: string;
}

/** Read-only, syntax-highlighted code (no gutter, wraps long lines). */
export function CodeBlock({ code, fileName, className }: CodeBlockProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: code.replace(/\s+$/, ""),
        extensions: [
          languageFor(fileName),
          highlighting,
          editorTheme,
          EditorState.readOnly.of(true),
          EditorView.editable.of(false),
          EditorView.lineWrapping,
        ],
      }),
    });
    return () => view.destroy();
  }, [code, fileName]);

  return (
    <div
      ref={host}
      className={cn(
        "bg-code [&_.cm-content]:px-1 [&_.cm-content]:py-2.5 [&_.cm-editor]:text-[0.84rem] max-sm:[&_.cm-editor]:text-sm",
        className,
      )}
    />
  );
}

/** A code block with a file-name header: the common "example" frame. `actions` appear on the right of the header. */
export function CodeFrame({
  fileName,
  code,
  actions,
  children,
}: {
  fileName: string;
  code: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="my-3.5 overflow-hidden rounded-lg border border-line bg-code">
      <div className="flex items-center gap-1.5 border-b border-line bg-surface py-[5px] pr-1.5 pl-3">
        <span className="flex-1 font-mono text-[0.74rem] font-medium text-faint">{fileName}</span>
        {actions}
      </div>
      <CodeBlock code={code} fileName={fileName} />
      {children}
    </div>
  );
}
