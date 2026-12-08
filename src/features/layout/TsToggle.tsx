import { useToast } from "@/hooks/useToast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectTs } from "@/store/selectors";
import { tsSet } from "@/store/settingsSlice";

/** The JS / TS switch: files become .tsx and type annotations are allowed. */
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
      <span className="rounded-md border border-line-strong px-[7px] py-[5px] font-mono text-[0.72rem] leading-none font-bold text-faint transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
        TS
      </span>
    </label>
  );
}
