import { useToast } from "@/hooks/useToast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectTs } from "@/store/selectors";
import { tsSet } from "@/store/settingsSlice";

/** The JS / TS switch: files become .tsx and type annotations are allowed. A real checkbox, styled as a two-way slider. */
export function TsToggle() {
  const ts = useAppSelector(selectTs);
  const dispatch = useAppDispatch();
  const toast = useToast();
  return (
    <label
      className="inline-flex cursor-pointer items-center select-none"
      title="TypeScript mode: files become .tsx and type annotations are allowed"
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={ts}
        aria-label="TypeScript mode"
        onChange={(e) => {
          dispatch(tsSet(e.target.checked));
          toast(e.target.checked ? "TypeScript mode on: files are .tsx and type annotations are allowed" : "JavaScript mode", "file-type");
        }}
      />
      <span className="lang-switch" aria-hidden="true">
        <span className="lang-knob" />
        <span className="lang-opt lang-js">JS</span>
        <span className="lang-opt lang-ts">TS</span>
      </span>
    </label>
  );
}
