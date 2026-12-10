import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Examples, LibraryName } from "@/worlds";
import { ExampleBlock } from "./ExampleBlock";

interface LessonContentProps {
  /** Authored lesson HTML. `<div data-example="name"></div>` marks where an example from `examples` goes. */
  html: string;
  examples: Examples;
  /** The world's optional libraries, which the examples may import. */
  libs?: readonly LibraryName[];
}

const NO_LIBS: readonly LibraryName[] = [];

/**
 * Renders a world's lesson. The prose is trusted, authored HTML (src/worlds/*), set once;
 * each `data-example` placeholder in it then receives a real React <ExampleBlock> through a portal.
 */
export function LessonContent({ html, examples, libs = NO_LIBS }: LessonContentProps) {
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
        return spec ? createPortal(<ExampleBlock spec={spec} libs={libs} />, slot, name) : null;
      })}
    </>
  );
}
