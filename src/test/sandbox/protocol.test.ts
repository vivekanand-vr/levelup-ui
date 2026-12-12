import { describe, expect, it } from "vitest";
import LIBRARIES from "@/sandbox/libraries.json";
import { LIBRARY_NAMES, modulesOf } from "@/sandbox/libraries";
import { isSandboxMessage, previewMessage, testMessage } from "@/sandbox/protocol";

describe("host messages", () => {
  it("a preview carries the libraries to load", () => {
    expect(previewMessage({ "App.jsx": "x" }, "App.jsx", true, ["@reduxjs/toolkit"])).toEqual({
      __rq: true,
      type: "preview",
      files: { "App.jsx": "x" },
      entry: "App.jsx",
      dark: true,
      libs: ["@reduxjs/toolkit"],
    });
  });

  it("a test run carries the libraries to load", () => {
    const msg = testMessage({ "App.jsx": "x" }, "App.jsx", "test()", "run1", ["react-redux"]);
    expect(msg).toMatchObject({ type: "test", tests: "test()", runId: "run1", libs: ["react-redux"] });
  });

  it("worlds without libraries send an empty list", () => {
    expect(previewMessage({}, "App.jsx", false)).toMatchObject({ libs: [] });
    expect(testMessage({}, "App.jsx", "", "r")).toMatchObject({ libs: [] });
  });

  it("copies the list, so a later change to the world's array cannot alter a sent message", () => {
    const libs = ["react-redux" as const];
    const msg = previewMessage({}, "App.jsx", false, libs);
    expect(msg.type === "preview" && msg.libs).not.toBe(libs);
  });

  it("recognises sandbox messages", () => {
    expect(isSandboxMessage({ __rq: true, type: "loading", libs: ["react-redux"] })).toBe(true);
    expect(isSandboxMessage({ type: "loading" })).toBe(false);
    expect(isSandboxMessage(null)).toBe(false);
  });
});

describe("library registry", () => {
  it("every library's dependencies are libraries too", () => {
    for (const lib of Object.values(LIBRARIES)) for (const n of lib.needs) expect(LIBRARY_NAMES).toContain(n);
  });

  it("RTK Query's React entry point comes with @reduxjs/toolkit", () => {
    expect(modulesOf(["@reduxjs/toolkit"])).toContain("@reduxjs/toolkit/query/react");
    expect(modulesOf(["@reduxjs/toolkit"])).not.toContain("react-redux");
  });
});
