import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { CodeBlock } from "@/editor/CodeBlock";

const LABEL: Record<string, string> = { bash: "Terminal", css: "CSS", html: "HTML", json: "JSON", http: "HTTP", yaml: "YAML", js: "JavaScript", jsx: "JSX", ts: "TypeScript", tsx: "TSX" };
const SCRIPT = /^(js|jsx|ts|tsx)$/;

/** The `<code>` element MDX puts inside a `<pre>`: its text, language and the title written after the language. */
function readCode(children: ReactNode): { code: string; lang: string; title?: string } {
  const element = Children.toArray(children)[0];
  if (!isValidElement<{ children?: ReactNode; className?: string; "data-title"?: string }>(element)) return { code: String(children ?? ""), lang: "text" };
  const { children: code, className = "", "data-title": title } = element.props;
  return { code: String(code ?? "").replace(/\n$/, ""), lang: /language-(\w+)/.exec(className)?.[1] ?? "text", title };
}

/** A fenced code block of a handbook page: a header with the file name, a Copy button, and highlighting for JS and TS. */
export function HandbookCode({ children }: { children?: ReactNode }) {
  const { code, lang, title } = readCode(children);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return; // no clipboard permission: the text can still be selected
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="not-prose my-3.5 overflow-hidden rounded-lg border border-line bg-code">
      <div className="flex items-center gap-1.5 border-b border-line bg-surface py-[3px] pr-1.5 pl-3">
        <span className="flex-1 font-mono text-[0.74rem] font-medium text-faint">{title ?? LABEL[lang] ?? "Text"}</span>
        <Button variant="ghost" size="sm" onClick={copy}>
          <Icon name={copied ? "check" : "file-code"} size="sm" />
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      {SCRIPT.test(lang) ? (
        <CodeBlock code={code} fileName={`sample.${lang}`} />
      ) : (
        <pre className="!my-0 overflow-x-auto px-3 py-2.5 font-mono text-[0.84rem] leading-relaxed text-fg">{code}</pre>
      )}
    </div>
  );
}
