import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { ALL_WORLDS } from "@/worlds/all";
import { solutionFiles, starterFiles } from "@/core/files";
import { LIBRARY_PACKAGES, NEXT_VERSION, pinned } from "@/export/dependencies";
import { exportNextZip } from "@/export/download";
import { buildNextProject, isNextProject } from "@/export/nextProject";
import { SHOPVERSE_EXPORTS, shopverseModuleSource } from "@/export/shopverseModule";
import { createZip, readStoredZip } from "@/export/zip";

const nodeRequire = createRequire(import.meta.url);
const RT = nodeRequire("../../../public/sandbox/runtime.js");
const Sucrase = nodeRequire("sucrase");

const find = (id: string) => {
  for (const w of ALL_WORLDS) for (const c of w.challenges) if (c.id === id) return { world: w, challenge: c };
  throw new Error(id);
};
const project = (id: string, ts = false) => {
  const { world, challenge } = find(id);
  return { world, files: solutionFiles(challenge, challenge.solutions[0], ts) };
};
const byPath = (entries: { path: string; content: string }[], name: string) =>
  Object.fromEntries(entries.map((e) => [e.path.replace(`${name}/`, ""), e.content]));

describe("detecting a Next.js project", () => {
  it("is true for App Router files, false for a plain React challenge", () => {
    expect(isNextProject(project("w17-01").files)).toBe(true);
    expect(isNextProject(project("w14-03").files)).toBe(false);
    expect(isNextProject({ "src/app/page.jsx": "" })).toBe(false);
  });
});

describe("the exported project", () => {
  const name = "levelup-w17-10";
  const { world, files } = project("w17-10");
  const entries = buildNextProject(files, { ts: false, libs: world.libs, name });
  const out = byPath(entries, name);

  it("keeps the learner's files at the same paths, inside one folder", () => {
    expect(entries.every((e) => e.path.startsWith(`${name}/`))).toBe(true);
    for (const [path, code] of Object.entries(files)) {
      if (path === "app/layout.jsx") continue; // gets the CSS import (below)
      expect(out[path], path).toBe(code);
    }
  });

  it("adds the framework files", () => {
    for (const path of ["package.json", "next.config.mjs", "postcss.config.mjs", "jsconfig.json", ".gitignore", "README.md", "lib/shopverse.js", "app/globals.css"]) {
      expect(out, path).toHaveProperty(path);
    }
    expect(out).not.toHaveProperty("tsconfig.json");
  });

  it("pins every version in package.json (no ranges) and has the run scripts", () => {
    const pkg = JSON.parse(out["package.json"]);
    expect(pkg.name).toBe(name);
    expect(pkg.scripts).toEqual({ dev: "next dev", build: "next build", start: "next start" });
    expect(pkg.dependencies).toEqual({ next: NEXT_VERSION, react: pinned("react"), "react-dom": pinned("react-dom") });
    expect(pkg.devDependencies).toEqual({ "@tailwindcss/postcss": pinned("tailwindcss"), tailwindcss: pinned("tailwindcss") });
    for (const version of [...Object.values(pkg.dependencies), ...Object.values(pkg.devDependencies)]) expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("turns on Cache Components only for a project that uses \"use cache\"", () => {
    expect(out["next.config.mjs"]).not.toContain("cacheComponents");
    const cached = project("w28-05");
    const config = byPath(buildNextProject(cached.files, { ts: false, libs: cached.world.libs, name }), name)["next.config.mjs"];
    expect(config).toContain("cacheComponents: true");
    expect(config).toContain("partialPrefetching: true");
  });

  it("imports the stylesheet from the root layout, and the stylesheet imports Tailwind", () => {
    expect(out["app/layout.jsx"].startsWith('import "./globals.css";\n')).toBe(true);
    expect(out["app/globals.css"]).toBe('@import "tailwindcss";\n');
  });

  it("maps @/ and shopverse with path aliases", () => {
    expect(JSON.parse(out["jsconfig.json"]).compilerOptions.paths).toEqual({ "@/*": ["./*"], shopverse: ["./lib/shopverse"] });
  });

  it("explains how to run it", () => {
    expect(out["README.md"]).toContain("npm install");
    expect(out["README.md"]).toContain("npm run dev");
  });

  it("keeps a layout's own CSS import, and adds Tailwind to that file", () => {
    const own = buildNextProject(
      { "app/layout.jsx": 'import "./theme.css";\nexport default function L({ children }) { return children; }', "app/theme.css": ":root { --primary: red; }", "app/page.jsx": "" },
      { ts: false, name: "x" },
    );
    const files = byPath(own, "x");
    expect(files["app/layout.jsx"].startsWith('import "./theme.css";')).toBe(true);
    expect(files["app/theme.css"]).toBe('@import "tailwindcss";\n\n:root { --primary: red; }');
    expect(files).not.toHaveProperty("app/globals.css");
  });

  it("refuses a project without a root layout", () => {
    expect(() => buildNextProject({ "app/page.jsx": "" }, { ts: false, name: "x" })).toThrow("root layout");
  });
});

describe("TypeScript mode", () => {
  const name = "levelup-w18-08-ts";
  const { world, files } = project("w18-08", true);
  const out = byPath(buildNextProject(files, { ts: true, libs: world.libs, name }), name);

  it("exports .tsx files with a tsconfig and the type packages", () => {
    expect(Object.keys(files).some((f) => f.endsWith(".tsx"))).toBe(true);
    for (const f of Object.keys(files)) expect(out, f).toHaveProperty(f);
    expect(out).toHaveProperty("tsconfig.json");
    expect(out).not.toHaveProperty("jsconfig.json");
    expect(JSON.parse(out["tsconfig.json"]).compilerOptions.paths).toEqual({ "@/*": ["./*"], shopverse: ["./lib/shopverse"] });
    const pkg = JSON.parse(out["package.json"]);
    expect(Object.keys(pkg.devDependencies)).toEqual(["@tailwindcss/postcss", "@types/node", "@types/react", "@types/react-dom", "tailwindcss", "typescript"]);
  });
});

describe("a project with libraries (World 16's shadcn components in a Next.js app)", () => {
  it("adds the world's libraries as pinned dependencies", () => {
    const out = byPath(
      buildNextProject({ "app/layout.jsx": "", "app/page.jsx": "" }, { ts: false, libs: ["@reduxjs/toolkit", "react-redux", "@radix-ui"], name: "x" }),
      "x",
    );
    const deps = JSON.parse(out["package.json"]).dependencies;
    expect(Object.keys(deps)).toEqual([
      "@radix-ui/react-dialog",
      "@radix-ui/react-label",
      "@radix-ui/react-select",
      "@radix-ui/react-slot",
      "@reduxjs/toolkit",
      "next",
      "react",
      "react-dom",
      "react-redux",
    ]);
  });

  it("knows an npm package for every sandbox library, with a version this app uses", () => {
    for (const packages of Object.values(LIBRARY_PACKAGES)) for (const p of packages) expect(pinned(p)).toMatch(/^\d+\.\d+\.\d+$/);
  });
});

describe("lib/shopverse.js", () => {
  const source = shopverseModuleSource();
  const compiled = Sucrase.transform(source, { transforms: ["imports"] }).code as string;
  const module = { exports: {} as Record<string, unknown> };
  new Function("module", "exports", compiled)(module, module.exports);
  const live = RT.createShopverse().api as Record<string, unknown>;

  it("exports exactly what the sandbox's shopverse module offers", () => {
    const exported = Object.keys(module.exports).filter((k) => k !== "__esModule" && k !== "default").sort();
    expect(exported).toEqual([...SHOPVERSE_EXPORTS].sort());
    expect(exported).toEqual(Object.keys(live).sort());
  });

  it("has the same data and works", async () => {
    expect(module.exports.products).toEqual(live.products);
    const fetchProduct = module.exports.fetchProduct as (id: number) => Promise<{ name: string }>;
    expect((await fetchProduct(7)).name).toBe("BassPro Headphones");
    expect((module.exports.formatPrice as (n: number) => string)(1199)).toBe("$1,199.00");
  });

  it("does not ship the test runner", () => {
    expect(source).not.toContain("runTests");
    expect(source).not.toContain("makeExpect");
  });
});

describe("the zip", () => {
  it("holds every file, with names and contents intact (UTF-8 too)", () => {
    const entries = [
      { path: "a/b.txt", content: "hello" },
      { path: "ünï/cødé.js", content: "export const x = '✓';\n" },
      { path: "empty.txt", content: "" },
    ];
    expect(readStoredZip(createZip(entries))).toEqual(entries);
  });

  it("detects corruption", () => {
    const zip = createZip([{ path: "a.txt", content: "hello world" }]);
    zip[zip.indexOf(104) + 1] ^= 0xff; // flip a byte in the stored text
    expect(() => readStoredZip(zip)).toThrow(/Bad CRC/);
  });

  it("is produced offline from the project, with a file name", () => {
    const { world, files } = project("w19-08");
    const { fileName, bytes } = exportNextZip(files, { ts: false, libs: world.libs, name: "levelup-w19-08" });
    expect(fileName).toBe("levelup-w19-08.zip");
    const paths = readStoredZip(bytes).map((e) => e.path);
    expect(paths).toContain("levelup-w19-08/package.json");
    expect(paths).toContain("levelup-w19-08/app/cart/actions.js");
    expect(starterFiles(find("w19-08").challenge, false)["app/cart/actions.js"]).toBeDefined();
  });
});
