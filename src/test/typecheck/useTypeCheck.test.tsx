import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Diagnostic } from "@/typecheck/checker";
import { useTypeCheck } from "@/typecheck/useTypeCheck";

const problem = (file: string, message = "Type 'string' is not assignable to type 'number'."): Diagnostic => ({
  file,
  from: 0,
  to: 1,
  message,
  severity: "error",
  code: 2322,
});

describe("useTypeCheck", () => {
  it("does nothing, and loads nothing, while it is off (JavaScript mode)", async () => {
    const check = vi.fn().mockResolvedValue([]);
    const { result } = renderHook(() => useTypeCheck({ "App.jsx": "x" }, false, check));
    await act(async () => {});
    expect(check).not.toHaveBeenCalled();
    expect(result.current.status).toBe("off");
    expect(result.current.problems).toEqual([]);
  });

  it("loads, then reports the problems by file", async () => {
    const check = vi.fn().mockResolvedValue([problem("App.tsx"), problem("App.tsx", "Another."), problem("Card.tsx")]);
    const { result } = renderHook(() => useTypeCheck({ "App.tsx": "x" }, true, check));
    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(Object.keys(result.current.byFile)).toEqual(["App.tsx", "Card.tsx"]);
    expect(result.current.byFile["App.tsx"]).toHaveLength(2);
    expect(result.current.errorCount).toBe(3);
  });

  it("re-checks after an edit, after a short pause, and ignores an answer that arrives late", async () => {
    let resolveSlow: (d: Diagnostic[]) => void = () => {};
    const check = vi
      .fn()
      .mockResolvedValueOnce([problem("A.tsx")])
      .mockImplementationOnce(() => new Promise<Diagnostic[]>((r) => (resolveSlow = r)))
      .mockResolvedValueOnce([]);
    const { result, rerender } = renderHook(({ files }) => useTypeCheck(files, true, check), { initialProps: { files: { "A.tsx": "1" } } });
    await waitFor(() => expect(result.current.status).toBe("ready"));
    rerender({ files: { "A.tsx": "2" } });
    expect(result.current.status).toBe("checking");
    await waitFor(() => expect(check).toHaveBeenCalledTimes(2));
    rerender({ files: { "A.tsx": "3" } }); // typed again before the slow check came back
    await waitFor(() => expect(check).toHaveBeenCalledTimes(3));
    await waitFor(() => expect(result.current.problems).toEqual([]));
    await act(async () => resolveSlow([problem("A.tsx", "stale")])); // the old answer must not win
    expect(result.current.problems).toEqual([]);
  });

  it("reports a checker that could not run, without throwing", async () => {
    const check = vi.fn().mockRejectedValue(new Error("worker failed"));
    const { result } = renderHook(() => useTypeCheck({ "App.tsx": "x" }, true, check));
    await waitFor(() => expect(result.current.status).toBe("error"));
  });

  it("clears the problems when it is switched off", async () => {
    const check = vi.fn().mockResolvedValue([problem("App.tsx")]);
    const { result, rerender } = renderHook(({ on }) => useTypeCheck({ "App.tsx": "x" }, on, check), { initialProps: { on: true } });
    await waitFor(() => expect(result.current.problems).toHaveLength(1));
    rerender({ on: false });
    await waitFor(() => expect(result.current.status).toBe("off"));
    expect(result.current.problems).toEqual([]);
  });
});
