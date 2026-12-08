import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { CodeFrame } from "@/editor/CodeBlock";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { drawerSet } from "@/store/uiSlice";
import { API_ROWS, API_USAGE } from "./apiDocs";

/** Slide-over panel documenting the fake store API. Opened from the top bar; closes with Escape or a click outside. */
export function ApiDrawer() {
  const open = useAppSelector((s) => s.ui.drawerOpen);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dispatch(drawerSet(false));
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dispatch]);

  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 z-19 bg-black/40" onClick={() => dispatch(drawerSet(false))} />
      <aside
        aria-label="Store API reference"
        className="fixed top-0 right-0 bottom-0 z-20 w-[460px] max-w-screen animate-[rq-slide_0.2s_ease-out] overflow-auto border-l border-line bg-surface shadow-pop max-sm:w-screen max-sm:border-l-0"
      >
        <div className="sticky top-0 z-1 flex items-center justify-between border-b border-line bg-surface px-[18px] py-4">
          <div>
            <Eyebrow>import from "shopverse"</Eyebrow>
            <b>Store API</b>
          </div>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={() => dispatch(drawerSet(false))}>
            <Icon name="x" />
          </Button>
        </div>
        <div className="px-[18px] pt-1 pb-6 text-[0.9rem]">
          <p className="text-muted">
            A pretend back-end for the data-fetching worlds. Every <code>fetch…</code> function waits about 0.6 s, like a real network
            request.
          </p>
          <CodeFrame fileName="usage" code={API_USAGE} />
          {API_ROWS.map(([signature, description]) => (
            <div key={signature}>
              <h4 className="mt-5 mb-1.5 text-[0.86rem]">
                <code>{signature}</code>
              </h4>
              <p className="my-1 text-muted">{description}</p>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
