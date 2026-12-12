import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Diagnostic } from "@/typecheck/checker";
import type { TypeCheckResult } from "@/typecheck/useTypeCheck";
import { lineColumn, ProblemsPanel } from "@/features/workspace/ProblemsPanel";

const result = (over: Partial<TypeCheckResult>): TypeCheckResult => ({ status: "ready", byFile: {}, problems: [], errorCount: 0, ...over });

describe("lineColumn", () => {
  it("counts lines and columns from 1", () => {
    expect(lineColumn("abc\ndef", 0)).toEqual({ line: 1, column: 1 });
    expect(lineColumn("abc\ndef", 5)).toEqual({ line: 2, column: 2 });
  });
});

describe("<ProblemsPanel>", () => {
  const problem: Diagnostic = { file: "App.tsx", from: 4, to: 9, message: "Type 'string' is not assignable to type 'number'.", severity: "error", code: 2322 };

  it("lists each problem with its place, and opens it when clicked", async () => {
    const onOpen = vi.fn();
    render(<ProblemsPanel result={result({ problems: [problem], errorCount: 1 })} texts={{ "App.tsx": "ab\ncd\nef" }} onOpen={onOpen} />);
    expect(screen.getByText(/App\.tsx:2:2 · TS2322/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /not assignable/ }));
    expect(onOpen).toHaveBeenCalledWith(problem);
  });

  it("says so when there is nothing to report, while checking, and while loading", () => {
    const { rerender } = render(<ProblemsPanel result={result({})} texts={{}} onOpen={vi.fn()} />);
    expect(screen.getByText("No type problems.")).toBeInTheDocument();
    rerender(<ProblemsPanel result={result({ status: "checking" })} texts={{}} onOpen={vi.fn()} />);
    expect(screen.getByText("Checking types…")).toBeInTheDocument();
    rerender(<ProblemsPanel result={result({ status: "loading" })} texts={{}} onOpen={vi.fn()} />);
    expect(screen.getByText(/Loading the type checker/)).toBeInTheDocument();
  });

  it("explains a checker that could not start, and that the code still runs", () => {
    render(<ProblemsPanel result={result({ status: "error" })} texts={{}} onOpen={vi.fn()} />);
    expect(screen.getByText(/could not start/i)).toBeInTheDocument();
    expect(screen.getByText(/still runs/i)).toBeInTheDocument();
  });
});
