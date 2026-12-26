import type * as TS from "typescript5";
import type { LibraryName } from "@/sandbox/libraries";
import LIBRARIES from "@/sandbox/libraries.json";
import { SHOPVERSE_DTS } from "./shopverseTypes";

type Files = Record<string, string>;

/** A type problem in one file, with offsets into that file's text. */
export interface Diagnostic {
  file: string;
  from: number;
  to: number;
  message: string;
  severity: "error" | "warning";
  /** TypeScript's error number, for example 2322. */
  code: number;
}

/** The files TypeScript needs besides the learner's: its own lib.*.d.ts and the declarations of react and react-dom. */
export interface TypeAssets {
  /** Keyed by file name, for example "lib.es5.d.ts". */
  libs: Files;
  /** Keyed by path inside node_modules, for example "@types/react/index.d.ts" (package.json files included). */
  typings: Files;
}

export interface Checker {
  /** Type-check the project's .ts / .tsx files. The service keeps its state, so checking again after a small edit is fast. */
  check(files: Files): Diagnostic[];
}

/**
 * Modules the sandbox provides without type declarations: the optional libraries and the Next.js shims.
 * Importing them is fine, and what they export has the type `any` (loading each library's declarations would be tens of megabytes).
 */
const UNTYPED_MODULES: string[] = [
  ...Object.values(LIBRARIES as Record<LibraryName, { modules: string[] }>).flatMap((l) => l.modules),
  "next/link",
  "next/navigation",
  "next/image",
  "next/font/google",
  "next/font/local",
  "next/cache",
  "next/headers",
  "next/server",
  "server-only",
  // what a learner's own test file imports (World 25)
  "vitest",
  "@testing-library/react",
  "@testing-library/user-event",
  "@testing-library/jest-dom/vitest",
];

const AMBIENT = `${UNTYPED_MODULES.map((m) => `declare module "${m}";`).join("\n")}
declare module "*.css";
`;

const ROOT_FILES = { "/ambient.d.ts": AMBIENT, "/shopverse.d.ts": SHOPVERSE_DTS };

/** Problems that say nothing useful in a lesson sandbox. */
const IGNORED_CODES = new Set([
  6133, // 'x' is declared but its value is never read
  6192, // all imports are unused
  7016, // could not find a declaration file for a module
]);

const isSource = (name: string) => /\.(?:tsx?|mts|cts)$/.test(name) && !/\.d\.ts$/.test(name);

/**
 * A TypeScript language service over an in-memory file system. The project lives at "/", TypeScript's own lib files at
 * "/lib", and the declarations of react, react-dom and csstype in "/node_modules" where module resolution expects them.
 */
export function createChecker(ts: typeof TS, assets: TypeAssets): Checker {
  const files = new Map<string, string>();
  const versions = new Map<string, number>();

  const set = (path: string, text: string) => {
    if (files.get(path) !== text) {
      files.set(path, text);
      versions.set(path, (versions.get(path) ?? 0) + 1);
    }
  };
  for (const [name, text] of Object.entries(assets.libs)) set(`/lib/${name}`, text);
  for (const [name, text] of Object.entries(assets.typings)) set(`/node_modules/${name}`, text);
  for (const [name, text] of Object.entries(ROOT_FILES)) set(name, text);

  let projectFiles: string[] = [];

  const options: TS.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    // Relaxed on purpose: the lesson files are lightly typed, and many starters are plain JavaScript that was renamed.
    // Real mistakes (wrong types, wrong props, missing names) are still reported.
    strict: false,
    noImplicitAny: false,
    skipLibCheck: true,
    esModuleInterop: true,
    allowSyntheticDefaultImports: true,
    resolveJsonModule: true,
    isolatedModules: true,
    noEmit: true,
    types: [],
    baseUrl: "/",
    paths: { "@/*": ["./*"] },
  };

  const host: TS.LanguageServiceHost = {
    getCompilationSettings: () => options,
    getScriptFileNames: () => [...projectFiles, ...Object.keys(ROOT_FILES)],
    getScriptVersion: (name) => String(versions.get(name) ?? 0),
    getScriptSnapshot: (name) => {
      const text = files.get(name);
      return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
    },
    getCurrentDirectory: () => "/",
    getDefaultLibFileName: () => "/lib/lib.es2022.full.d.ts",
    fileExists: (name) => files.has(name),
    readFile: (name) => files.get(name),
    directoryExists: (dir) => {
      const prefix = dir.endsWith("/") ? dir : dir + "/";
      for (const name of files.keys()) if (name.startsWith(prefix)) return true;
      return dir === "/";
    },
    realpath: (name) => name,
    useCaseSensitiveFileNames: () => true,
  };
  const service = ts.createLanguageService(host, ts.createDocumentRegistry());

  return {
    check(project) {
      // replace the learner's files with the current ones
      const next = Object.keys(project).map((n) => "/" + n.replace(/^\//, ""));
      for (const old of projectFiles) if (!next.includes(old)) files.delete(old);
      projectFiles = next.filter(isSource);
      for (const [name, text] of Object.entries(project)) set("/" + name.replace(/^\//, ""), text);

      const out: Diagnostic[] = [];
      for (const path of projectFiles) {
        const found = [...service.getSyntacticDiagnostics(path), ...service.getSemanticDiagnostics(path)];
        for (const d of found) {
          if (IGNORED_CODES.has(d.code) || d.start === undefined) continue;
          if (d.category !== ts.DiagnosticCategory.Error && d.category !== ts.DiagnosticCategory.Warning) continue;
          out.push({
            file: path.slice(1),
            from: d.start,
            to: d.start + (d.length ?? 1),
            message: ts.flattenDiagnosticMessageText(d.messageText, "\n"),
            severity: d.category === ts.DiagnosticCategory.Warning ? "warning" : "error",
            code: d.code,
          });
        }
      }
      return out;
    },
  };
}
