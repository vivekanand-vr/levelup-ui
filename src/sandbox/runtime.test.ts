// The module resolver of the sandbox runtime (public/sandbox/runtime.js), shared by the browser and tools/verify.mjs.
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const nodeRequire = createRequire(import.meta.url);
const RT = nodeRequire("../../public/sandbox/runtime.js") as {
  createRequire: (files: Record<string, string>, libs: Record<string, unknown>, sucrase: unknown) => (spec: string) => unknown;
};
const Sucrase = nodeRequire("sucrase");

const react = { name: "react" };
const base = {
  react,
  "react-dom": {},
  "react-dom/client": {},
  "react/jsx-runtime": {},
  "react/jsx-dev-runtime": {},
  shopverse: {},
};
const toolkit = { createSlice: () => "slice" };

const load = (files: Record<string, string>, libs: Record<string, unknown> = base) =>
  RT.createRequire(files, libs, Sucrase);

describe("createRequire", () => {
  it("imports a declared library", () => {
    const req = load(
      { "App.jsx": `import { createSlice } from "@reduxjs/toolkit"; export const out = createSlice();` },
      { ...base, "@reduxjs/toolkit": toolkit },
    );
    expect(req("./App.jsx")).toMatchObject({ out: "slice" });
  });

  it("resolves sub-path entry points by their exact name", () => {
    const query = { createApi: () => "api" };
    const req = load(
      { "App.jsx": `import { createApi } from "@reduxjs/toolkit/query/react"; export const out = createApi();` },
      { ...base, "@reduxjs/toolkit/query/react": query },
    );
    expect(req("./App.jsx")).toMatchObject({ out: "api" });
  });

  it("an undeclared library fails with a clear message that lists what is available", () => {
    const req = load({ "App.jsx": `import { createSlice } from "@reduxjs/toolkit";`, "cart.js": "" });
    expect(() => req("./App.jsx")).toThrow(
      "Cannot find module '@reduxjs/toolkit'. Files you can import: ./App, ./cart; libraries: react, react-dom, react-dom/client, shopverse.",
    );
  });

  it("lists the world's libraries in the message, but not JSX's internal runtimes", () => {
    const req = load({ "App.jsx": `import "lodash";` }, { ...base, "react-redux": {} });
    expect(() => req("./App.jsx")).toThrow(/libraries: react, react-dom, react-dom\/client, shopverse, react-redux\.$/);
  });

  it("resolves the learner's files with or without an extension, and shares one instance", () => {
    const req = load({
      "App.jsx": `import { n } from "./store"; import { n as again } from "./store.js"; export const same = n === again;`,
      "store.js": `export const n = {};`,
    });
    expect(req("./App.jsx")).toMatchObject({ same: true });
  });
});
