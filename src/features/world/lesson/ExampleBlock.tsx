import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { toTs, modeOf } from "@/core/files";
import { CodeFrame } from "@/editor/CodeBlock";
import { usePreview } from "@/sandbox/usePreview";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { playgroundSaved } from "@/store/progressSlice";
import { selectTs } from "@/store/selectors";
import type { ExampleSpec } from "@/worlds";

/** Inline preview of an example: a sandbox iframe that grows to fit its content (between 60 and 520 px). */
function ExamplePreview({ fileName, code }: { fileName: string; code: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(80);
  const preview = usePreview(iframeRef, { onHeight: (h) => setHeight(Math.min(Math.max(h, 60), 520)) });

  useEffect(() => {
    preview.run({ [fileName]: code }, fileName);
  }, [preview, fileName, code]);

  return (
    <div className="border-t border-line bg-white">
      <iframe ref={iframeRef} title="Example preview" className="block w-full border-0 bg-white" style={{ height }} />
    </div>
  );
}

/** A code sample from a lesson: highlighted code with Run (inline preview) and Playground (open in the editor) buttons. */
export function ExampleBlock({ spec }: { spec: ExampleSpec }) {
  const ts = useAppSelector(selectTs);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [running, setRunning] = useState(false);

  const example = typeof spec === "string" ? { code: spec } : spec;
  const fileName = example.file ?? (example.ts ? "App.tsx" : "App.jsx");
  const canRun = !("norun" in example && example.norun);

  // TypeScript-only samples are hidden in JavaScript mode
  if ("ts" in example && example.ts && !ts) return null;

  function openInPlayground() {
    dispatch(playgroundSaved({ mode: modeOf(ts), files: { [ts ? toTs(fileName) : fileName]: example.code } }));
    navigate("/playground");
  }

  return (
    <CodeFrame
      fileName={fileName}
      code={example.code}
      actions={
        <>
          {canRun && (
            <Button variant="ghost" size="sm" onClick={() => setRunning((r) => !r)}>
              <Icon name={running ? "x" : "play"} size="sm" />
              {running ? "Close" : "Run"}
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={openInPlayground} title="Open in the Playground">
            <Icon name="flask-conical" size="sm" />
            Playground
          </Button>
        </>
      }
    >
      {running && <ExamplePreview fileName={fileName} code={example.code} />}
    </CodeFrame>
  );
}
