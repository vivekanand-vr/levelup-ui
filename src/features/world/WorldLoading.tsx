import { Card } from "@/components/ui/Card";
import { Feedback } from "@/components/ui/Feedback";
import { Spinner } from "@/components/ui/Spinner";
import type { WorldContent } from "./useLoadWorld";

/** Shown in place of a lesson or challenge while the world's chunk downloads, or when it could not be fetched. */
export function WorldLoading({ content, what }: { content: Exclude<WorldContent, { status: "ready" }>; what: string }) {
  if (content.status === "error") {
    return (
      <Feedback kind="err">
        <b>Could not load {what}.</b> Check your connection and try again.
        {"\n"}
        {content.message}
        <div className="mt-2">
          <button type="button" onClick={content.retry} className="cursor-pointer font-medium underline">
            Try again
          </button>
        </div>
      </Feedback>
    );
  }
  return (
    <Card>
      <div className="flex items-center gap-3 py-6 text-muted" aria-live="polite">
        <Spinner />
        Loading {what}…
      </div>
    </Card>
  );
}
