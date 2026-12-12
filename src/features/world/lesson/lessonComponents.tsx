import { createContext, useContext, useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useAppSelector } from "@/store/hooks";
import { selectTs } from "@/store/selectors";
import type { Examples, LibraryName } from "@/worlds";
import { ExampleBlock } from "./ExampleBlock";

/** What the lesson's components need from the world: its runnable examples, and the libraries they may import. */
interface LessonContextValue {
  examples: Examples;
  libs: readonly LibraryName[];
}

const LessonContext = createContext<LessonContextValue | null>(null);
export const LessonProvider = LessonContext.Provider;

/** `<Example name="counter" />`: the code sample `examples.counter`, with Run and Playground buttons. */
export function Example({ name }: { name: string }) {
  const ctx = useContext(LessonContext);
  const spec = ctx?.examples[name];
  if (!ctx || !spec) {
    return (
      <p role="alert" className="text-danger">
        Missing example "{name}"
      </p>
    );
  }
  return <ExampleBlock spec={spec} libs={ctx.libs} />;
}

const callout = (kind: "tip" | "warn" | "info") =>
  function Callout({ children }: { children?: ReactNode }) {
    return <div className={kind}>{children}</div>;
  };
export const Tip = callout("tip");
export const Warn = callout("warn");
export const Info = callout("info");

/** A TypeScript callout: rendered in TypeScript mode only. */
export function TsNote({ children }: { children?: ReactNode }) {
  const ts = useAppSelector(selectTs);
  return ts ? <div className="ts-note">{children}</div> : null;
}

interface QuizProps {
  question: string;
  /** The answers to choose from. */
  options: string[];
  /** The index (from 0) of the correct answer. */
  answer: number;
  /** Shown after answering, right or wrong. */
  explanation?: ReactNode;
}

/** A one-question quiz: choose an answer, see at once whether it is right, and why. */
export function Quiz({ question, options, answer, explanation }: QuizProps) {
  const id = useId();
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  return (
    <fieldset className="not-prose my-4 rounded-xl border border-line bg-surface-2 p-4">
      <legend className="px-1 text-[0.72rem] font-semibold tracking-wide text-accent-text uppercase">Check yourself</legend>
      <p className="mt-0 mb-2.5 font-medium">{question}</p>
      <div className="grid gap-1.5">
        {options.map((option, i) => {
          const right = done && i === answer;
          const wrong = done && picked === i && i !== answer;
          return (
            <label
              key={option}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-[0.9rem]",
                right ? "border-success bg-success-soft" : wrong ? "border-danger bg-danger-soft" : "border-line bg-surface hover:bg-surface-3",
              )}
            >
              <input type="radio" name={id} checked={picked === i} disabled={done} onChange={() => setPicked(i)} />
              {option}
            </label>
          );
        })}
      </div>
      {done && (
        <p role="status" className="mt-3 mb-0 text-[0.9rem]">
          <b>{picked === answer ? "Correct." : `Not quite: the answer is “${options[answer]}”.`}</b> {explanation}
        </p>
      )}
      {done && picked !== answer && (
        <button type="button" onClick={() => setPicked(null)} className="mt-2 cursor-pointer text-[0.82rem] text-accent-text underline">
          Try again
        </button>
      )}
    </fieldset>
  );
}

/** Components every lesson.mdx can use without importing them. Plain Markdown and HTML elements work as usual. */
export const lessonComponents = {
  Example,
  Tip,
  Warn,
  Info,
  TsNote,
  Quiz,
  // Markdown's <kbd>-style tags and inline code need no mapping; tables from Markdown get the lesson table style by CSS
} satisfies Record<string, (props: never) => ReactNode>;

export type LessonComponentProps = ComponentProps<typeof Quiz>;
