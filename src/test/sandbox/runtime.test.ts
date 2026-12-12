// The module resolver of the sandbox runtime (public/sandbox/runtime.js), shared by the browser and tools/verify.mjs.
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const nodeRequire = createRequire(import.meta.url);
const RT = nodeRequire("../../../public/sandbox/runtime.js") as {
  createRequire: (
    files: Record<string, string>,
    libs: Record<string, unknown>,
    sucrase: unknown,
    options?: { onCss?: (name: string, source: string) => void },
  ) => (spec: string) => unknown;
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

  it("resolves ./ and ../ from the importing file, and @/ from the root", () => {
    const req = load({
      "App.jsx": `import { Button } from "./components/ui/button"; export const out = Button();`,
      "components/ui/button.jsx": `import { cn } from "@/lib/utils"; import { brand } from "../../lib/brand"; export const Button = () => cn("btn", brand);`,
      "lib/utils.js": `export const cn = (...c) => c.join(" ");`,
      "lib/brand.js": `export const brand = "shopverse";`,
    });
    expect(req("./App.jsx")).toMatchObject({ out: "btn shopverse" });
  });

  it("resolves folder imports to their index file, and dynamic-route folders by name", () => {
    const req = load({
      "App.jsx": `import ui from "./ui"; import page from "./app/products/[id]/page"; export const out = ui + page;`,
      "ui/index.js": `export default "ui";`,
      "app/products/[id]/page.jsx": `export default "+page";`,
    });
    expect(req("./App.jsx")).toMatchObject({ out: "ui+page" });
  });

  it("reports imported project .css files, and ignores missing ones", () => {
    const seen: string[] = [];
    const req = RT.createRequire(
      { "App.jsx": `import "./globals.css"; import "./missing.css"; export const ok = 1;`, "globals.css": ":root { --primary: red; }" },
      base,
      Sucrase,
      { onCss: (name: string) => seen.push(name) },
    );
    expect(req("./App.jsx")).toMatchObject({ ok: 1 });
    expect(seen).toEqual(["globals.css"]);
  });

  it("a picked library explains which exports exist", () => {
    const icons = (RT as unknown as { pickExports: (m: object, p: string[], n: string) => Record<string, unknown> }).pickExports(
      { Check: "check", Star: "star", Bell: "bell" },
      ["Check", "Star"],
      "lucide-react",
    );
    expect(icons.Check).toBe("check");
    expect(() => icons.Bell).toThrow('"Bell" is not available from lucide-react in the sandbox. Available: Check, Star.');
    expect(icons.__esModule).toBeUndefined();
  });

  it("resolves the learner's files with or without an extension, and shares one instance", () => {
    const req = load({
      "App.jsx": `import { n } from "./store"; import { n as again } from "./store.js"; export const same = n === again;`,
      "store.js": `export const n = {};`,
    });
    expect(req("./App.jsx")).toMatchObject({ same: true });
  });
});
