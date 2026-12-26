import type { Files, LibraryName } from "@/worlds";
import { LIBRARY_PACKAGES, NEXT_VERSION, TYPESCRIPT_VERSION, pinned } from "./dependencies";
import { shopverseModuleSource } from "./shopverseModule";
import type { ZipEntry } from "./zip";

/** The App Router files that make a project a Next.js project (the same rule the simulator uses). */
const PAGE = /^app\/(?:.*\/)?page\.(?:jsx|tsx|js|ts)$/;
const ROOT_LAYOUT = /^app\/layout\.(?:jsx|tsx|js|ts)$/;
const CSS_IMPORT = /^\s*import\s+["']([^"']+\.css)["'];?\s*$/m;
const TAILWIND_IMPORT = /@import\s+["']tailwindcss["']/;

/** Whether these files are a Next.js (App Router) project, so it can be exported. */
export const isNextProject = (files: Files): boolean => Object.keys(files).some((f) => PAGE.test(f));

export interface ExportOptions {
  /** TypeScript mode: adds tsconfig and the type packages. */
  ts: boolean;
  /** The sandbox libraries the project may import (its world's `libs`): they become dependencies. */
  libs?: readonly LibraryName[];
  /** The project name, for package.json and the README, for example "levelup-w17-10". */
  name: string;
  /** Shown in the README: what the project is. */
  title?: string;
}

/** The directory of a path: "app/products/[id]/page.jsx" -> "app/products/[id]". */
const dirOf = (file: string) => file.split("/").slice(0, -1).join("/");
const resolveRelative = (from: string, spec: string) => {
  const parts = (spec.startsWith("@/") ? spec.slice(2) : `${dirOf(from)}/${spec}`).split("/");
  const out: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return out.join("/");
};

/**
 * The files of a real Next.js project for the learner's current files: their files at the same paths, plus what the
 * simulator provides implicitly (the Tailwind setup, the `shopverse` module, path aliases).
 */
export function buildNextProject(files: Files, { ts, libs = [], name, title }: ExportOptions): ZipEntry[] {
  const layoutFile = Object.keys(files).find((f) => ROOT_LAYOUT.test(f));
  if (!layoutFile) throw new Error("A Next.js project needs a root layout: app/layout.jsx");

  const out = new Map<string, string>(Object.entries(files));

  // 1. Styles. The sandbox applies Tailwind to the preview by itself; a real project imports it from a CSS file that
  //    the root layout imports.
  const layout = files[layoutFile];
  const cssImport = CSS_IMPORT.exec(layout);
  if (cssImport) {
    const cssFile = resolveRelative(layoutFile, cssImport[1]);
    const css = out.get(cssFile);
    if (css !== undefined && !TAILWIND_IMPORT.test(css)) out.set(cssFile, `@import "tailwindcss";\n\n${css}`);
    if (css === undefined) out.set(cssFile, `@import "tailwindcss";\n`);
  } else {
    out.set(layoutFile, `import "./globals.css";\n${layout}`);
    if (!out.has("app/globals.css")) out.set("app/globals.css", `@import "tailwindcss";\n`);
    else if (!TAILWIND_IMPORT.test(out.get("app/globals.css") ?? "")) out.set("app/globals.css", `@import "tailwindcss";\n\n${out.get("app/globals.css")}`);
  }

  // 2. The `shopverse` module the exercises import, unless the project brings its own
  if (![...out.keys()].some((f) => /^lib\/shopverse\.[jt]sx?$/.test(f))) out.set("lib/shopverse.js", shopverseModuleSource());

  // 3. Configuration
  const dependencies: Record<string, string> = {
    next: NEXT_VERSION,
    react: pinned("react"),
    "react-dom": pinned("react-dom"),
  };
  for (const lib of libs) for (const pkgName of LIBRARY_PACKAGES[lib]) dependencies[pkgName] = pinned(pkgName);

  const devDependencies: Record<string, string> = {
    tailwindcss: pinned("tailwindcss"),
    "@tailwindcss/postcss": pinned("tailwindcss"),
  };
  if (ts) {
    devDependencies.typescript = TYPESCRIPT_VERSION;
    devDependencies["@types/node"] = pinned("@types/node");
    devDependencies["@types/react"] = pinned("@types/react");
    devDependencies["@types/react-dom"] = pinned("@types/react-dom");
  }

  const sorted = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  out.set(
    "package.json",
    JSON.stringify(
      {
        name,
        version: "0.1.0",
        private: true,
        scripts: { dev: "next dev", build: "next build", start: "next start" },
        dependencies: sorted(dependencies),
        devDependencies: sorted(devDependencies),
      },
      null,
      2,
    ) + "\n",
  );
  // "use cache" needs Cache Components. Without the directive the project keeps the simpler default the lessons describe.
  const cached = [...out.values()].some((content) => /^\s*["']use cache(: (private|remote))?["']/m.test(content));
  out.set(
    "next.config.mjs",
    `/** @type {import("next").NextConfig} */\nconst nextConfig = {${cached ? "\n  cacheComponents: true,\n  partialPrefetching: true,\n" : ""}};\n\nexport default nextConfig;\n`,
  );
  out.set("postcss.config.mjs", `const config = {\n  plugins: { "@tailwindcss/postcss": {} },\n};\n\nexport default config;\n`);

  // Path aliases: "@/x" is the project root (as in the sandbox), "shopverse" is lib/shopverse
  const paths = { "@/*": ["./*"], shopverse: ["./lib/shopverse"] };
  if (ts) {
    out.set(
      "tsconfig.json",
      JSON.stringify(
        {
          compilerOptions: {
            target: "ES2022",
            lib: ["dom", "dom.iterable", "esnext"],
            allowJs: true, // lib/shopverse.js
            skipLibCheck: true,
            strict: false, // the lesson files are lightly typed: type errors should not stop the build
            noEmit: true,
            esModuleInterop: true,
            module: "esnext",
            moduleResolution: "bundler",
            resolveJsonModule: true,
            isolatedModules: true,
            jsx: "preserve",
            incremental: true,
            plugins: [{ name: "next" }],
            paths,
          },
          include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
          exclude: ["node_modules"],
        },
        null,
        2,
      ) + "\n",
    );
  } else {
    out.set("jsconfig.json", JSON.stringify({ compilerOptions: { paths } }, null, 2) + "\n");
  }
  out.set(".gitignore", "node_modules\n.next\nnext-env.d.ts\n*.tsbuildinfo\n");
  out.set("README.md", readme({ name, title, ts }));

  return [...out.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([path, content]) => ({ path: `${name}/${path}`, content }));
}

function readme({ name, title, ts }: { name: string; title?: string; ts: boolean }): string {
  return `# ${title ?? name}

A real Next.js (App Router) project exported from LevelUp UI. The pages are the files you wrote in the browser, in the same places.

## Run it

\`\`\`bash
npm install
npm run dev
\`\`\`

Then open <http://localhost:3000>. In LevelUp UI, the address bar above the preview showed the same routes.

## What is different from the preview

- **A real server.** Server Components and Server Actions now run in Node.js, not in the browser page. The fake store (\`lib/shopverse.js\`, imported as \`"shopverse"\`) lives in that process: orders and reviews you add last until you stop \`npm run dev\`. Because it is server state, client components should not import its data functions.
- **Added for you:** \`package.json\` with pinned versions, \`next.config.mjs\`, the Tailwind CSS setup (\`postcss.config.mjs\` and a CSS file imported by \`app/layout\`), and ${ts ? "`tsconfig.json`" : "`jsconfig.json`"} with two path aliases: \`@/\` is this folder, and \`shopverse\` is \`lib/shopverse\`.
- **Caching.** The preview renders every page on each visit. A production build (\`npm run build && npm start\`) may render pages without dynamic data once, at build time. Pages that read \`params\`, \`searchParams\` or cookies are always dynamic; for others, call \`revalidatePath\` after a change (as the Server Actions already do) or add \`export const dynamic = "force-dynamic"\` to the page.
${ts ? "- **TypeScript** is not strict here (`strict: false`), because the exercises are lightly typed. Turn it on in `tsconfig.json` when you want the compiler to be stricter.\n" : ""}
## Learn more

- [Next.js docs: App Router](https://nextjs.org/docs/app)
- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Updating data with Server Actions](https://nextjs.org/docs/app/getting-started/updating-data)
`;
}
