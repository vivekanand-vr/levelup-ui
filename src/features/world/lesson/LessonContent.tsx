import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Examples } from "@/worlds";
import { ExampleBlock } from "./ExampleBlock";

interface LessonContentProps {
  /** Authored lesson HTML. `<div data-example="name"></div>` marks where an example from `examples` goes. */
  html: string;
  examples: Examples;
}

/**
 * Renders a world's lesson. The prose is trusted, authored HTML (src/worlds/*), set once;
 * each `data-example` placeholder in it then receives a real React <ExampleBlock> through a portal.
 */
export function LessonContent({ html, examples }: LessonContentProps) {
  const root = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState<HTMLElement[]>([]);
  const markup = useMemo(() => ({ __html: html }), [html]);

  useLayoutEffect(() => {
    setSlots(Array.from(root.current?.querySelectorAll<HTMLElement>("[data-example]") ?? []));
  }, [html]);

  return (
    <>
      <div ref={root} dangerouslySetInnerHTML={markup} />
      {slots.map((slot) => {
        const name = slot.dataset.example ?? "";
        const spec = examples[name];
        return spec ? createPortal(<ExampleBlock spec={spec} />, slot, name) : null;
      })}
    </>
  );
}
