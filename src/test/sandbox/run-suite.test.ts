// runSuite: running a test file the learner wrote (World 25), with the imports of a real project.
import { createRequire } from "node:module";
import * as RTL from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import * as ReactDOM from "react-dom";
import * as ReactDOMClient from "react-dom/client";
import * as JSXRuntime from "react/jsx-runtime";
import * as JSXDevRuntime from "react/jsx-dev-runtime";
import { afterEach, describe, expect, it } from "vitest";

const nodeRequire = createRequire(import.meta.url);
const RT = nodeRequire("../../../public/sandbox/runtime.js");
const Sucrase = nodeRequire("sucrase");

const LIBS = {
  react: React,
  "react-dom": ReactDOM,
  "react-dom/client": ReactDOMClient,
  "react/jsx-runtime": JSXRuntime,
  "react/jsx-dev-runtime": JSXDevRuntime,
};
interface Outcome {
  error: string | null;
  results: { name: string; pass: boolean; error: string | null }[];
  failed: string[];
}

/** Runs `suite` as Sum.test.jsx through a challenge's tests, and returns what runSuite reported. */
async function run(suite: string, overrides = "undefined", extra: Record<string, string> = {}): Promise<Outcome> {
  const seen: Outcome[] = [];
  (globalThis as Record<string, unknown>).__suite = (o: Outcome) => void seen.push(o);
  const shop = RT.createShopverse();
  const { error, results } = await RT.runTests({
    files: { "App.jsx": "export default () => null;", "sum.js": "export const sum = (a, b) => a + b;", "Sum.test.jsx": suite, ...extra },
    entry: "App.jsx",
    tests: `test("run", async () => { globalThis.__suite(await runSuite("Sum.test.jsx", ${overrides})); });`,
    env: { libs: LIBS, RTL, userEvent, Sucrase, doc: document, shop },
  });
  expect(error ?? results[0].error).toBeNull();
  return seen[0];
}
afterEach(() => {
  delete (globalThis as Record<string, unknown>).__suite;
  RTL.configure({ asyncUtilTimeout: 1000 });
});

const names = (o: Outcome) => o.results.map((r) => `${r.pass ? "✓" : "✗"} ${r.name}`);

describe("runSuite", () => {
  const basic = `import { describe, expect, test } from "vitest"; import { sum } from "./sum";
    describe("sum", () => { test("adds", () => { expect(sum(1, 2)).toBe(3); }); test("zero", () => { expect(sum(0, 0)).toBe(0); }); });`;

  it("reports each test by its full name, and notices a broken file", async () => {
    expect(names(await run(basic))).toEqual(["✓ sum > adds", "✓ sum > zero"]);
    const broken = await run(basic, `{ "sum.js": "export const sum = (a, b) => a * b;" }`);
    expect(broken.failed).toEqual(["sum > adds"]);
  });

  it("runs hooks in order, and expands test.each", async () => {
    const o = await run(`import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from "vitest";
      const log = []; beforeAll(() => { log.push("all"); }); beforeEach(() => { log.push("each"); }); afterEach(() => { log.push("done"); }); afterAll(() => {});
      test.each([[1, "one"], [2, "two"]])("%s is %s", (n, word) => { expect(word.length).toBe(3); });
      test.each([{ qty: 4 }])("qty $qty", ({ qty }) => { expect(qty).toBe(4); });
      test("order", () => { expect(log.slice(0, 4)).toEqual(["all", "each", "done", "each"]); });`);
    expect(names(o)).toEqual(["✓ 1 is one", "✓ 2 is two", "✓ qty 4", "✓ order"]);
  });

  it("has mock functions that can be cleared, and spies that are restored", async () => {
    const o = await run(`import { expect, test, vi } from "vitest";
      const save = vi.fn().mockReturnValue(7); const shop = { price: () => 5 };
      test("mock", () => { expect(save(1)).toBe(7); expect(save).toHaveBeenCalledWith(1); vi.clearAllMocks(); expect(save).not.toHaveBeenCalled(); expect(save()).toBe(7); });
      test("spy", () => { const s = vi.spyOn(shop, "price").mockReturnValue(1); expect(shop.price()).toBe(1); s.mockRestore(); expect(shop.price()).toBe(5); });`);
    expect(names(o)).toEqual(["✓ mock", "✓ spy"]);
  });

  it("renders with Testing Library, and cleans up between tests", async () => {
    const o = await run(`import { render, screen } from "@testing-library/react"; import userEvent from "@testing-library/user-event";
      import { useState } from "react"; import { expect, test } from "vitest";
      function Counter() { const [n, set] = useState(0); return <button onClick={() => set(n + 1)}>{n}</button>; }
      test("clicks", async () => { render(<Counter />); await userEvent.click(screen.getByRole("button")); expect(screen.getByRole("button")).toHaveTextContent("1"); });
      test("starts empty", () => { expect(screen.queryByRole("button")).toBeNull(); });`);
    expect(names(o)).toEqual(["✓ clicks", "✓ starts empty"]);
  });

  it("explains a file that cannot be loaded", async () => {
    expect((await run(`import { nothing } from "./missing";`)).error).toContain("./missing");
  });
});

describe("DOM assertions on a missing element", () => {
  it("fail for null, and pass with .not", async () => {
    const { error, results } = await RT.runTests({
      files: { "App.jsx": "export default () => null;" },
      entry: "App.jsx",
      tests: `
        test("null", () => { expect(null).toBeInTheDocument(); });
        test("undefined", () => { expect(undefined).toBeInTheDocument(); });
        test("not", () => { expect(null).not.toBeInTheDocument(); });`,
      env: { libs: LIBS, RTL, userEvent, Sucrase, doc: document, shop: RT.createShopverse() },
    });
    expect(error ?? null).toBeNull();
    expect(results.map((r: { pass: boolean }) => r.pass)).toEqual([false, false, true]);
  });
});
