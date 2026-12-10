// Bundles the libraries used INSIDE the sandbox frame (React, Testing Library, Sucrase, Tailwind browser build)
// into plain <script> files in public/sandbox/vendor/. The sandbox runs learner code and the challenge tests, and
// is shared with tools/verify.mjs, so it stays a static, framework-free asset next to the React app.
// The app itself (CodeMirror, icons, ...) is bundled by Vite from npm and does not use this script.
// Usage: npm install && npm run build:sandbox
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "sandbox", "vendor");
const require = createRequire(import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const ver = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, "node_modules", p, "package.json"), "utf8")).version;

const common = {
  bundle: true,
  format: "iife",
  platform: "browser",
  target: "es2020",
  minify: true,
  legalComments: "none",
  define: { "process.env.NODE_ENV": '"development"' }, // dev build: React's helpful warnings stay on
  logLevel: "warning",
};

// Make 'react' & co. resolve to the single shared copy from react.js (window.RQ_LIBS),
// so the testing library and the user's code use the same React instance.
const REACT_IDS = ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime", "react-dom/test-utils"];
const sharedReact = {
  name: "shared-react",
  setup(b) {
    b.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, (a) => (REACT_IDS.includes(a.path) ? { path: a.path, namespace: "shared" } : undefined));
    b.onLoad({ filter: /.*/, namespace: "shared" }, (a) => ({
      contents: `module.exports = window.RQ_LIBS[${JSON.stringify(a.path)}] || window.RQ_LIBS["react-dom"];`,
      loader: "js",
    }));
  },
};

// The optional libraries (src/sandbox/libraries.json), declared per world with `libs`.
const LIBRARIES = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "sandbox", "libraries.json"), "utf8"));

// While bundling one optional library, imports of ANOTHER library's modules resolve to the copy that library's
// bundle registered (window.RQ_EXTRA_LIBS), so e.g. RTK Query's React hooks and the learner share one react-redux.
const sharedLibraries = (own) => ({
  name: "shared-libraries",
  setup(b) {
    const others = Object.entries(LIBRARIES).filter(([name]) => name !== own).flatMap(([, lib]) => lib.modules);
    b.onResolve({ filter: /.*/ }, (a) => (others.includes(a.path) ? { path: a.path, namespace: "shared-lib" } : undefined));
    b.onLoad({ filter: /.*/, namespace: "shared-lib" }, (a) => ({
      contents: `var m = window.RQ_EXTRA_LIBS && window.RQ_EXTRA_LIBS[${JSON.stringify(a.path)}];
        if (!m) throw new Error(${JSON.stringify(`${own} needs ${a.path}, which is not loaded`)});
        module.exports = m;`,
      loader: "js",
    }));
  },
});

const entry = (name, code) => {
  const f = path.join(ROOT, "node_modules", ".rq-" + name + ".js");
  fs.writeFileSync(f, code);
  return f;
};

// 1. React + ReactDOM (development build)
await build({
  ...common,
  entryPoints: [entry("react", `
    import * as React from "react";
    import * as ReactDOM from "react-dom";
    import * as ReactDOMClient from "react-dom/client";
    import * as JSX from "react/jsx-runtime";
    import * as JSXDev from "react/jsx-dev-runtime";
    window.RQ_LIBS = { "react": React, "react-dom": ReactDOM, "react-dom/client": ReactDOMClient,
                       "react/jsx-runtime": JSX, "react/jsx-dev-runtime": JSXDev };`)],
  outfile: path.join(OUT, "react.js"),
  banner: { js: `/* React ${ver("react")} + ReactDOM ${ver("react-dom")} (development build), MIT license */` },
});

// 2. Testing Library + user-event (uses the shared React)
await build({
  ...common,
  plugins: [sharedReact],
  entryPoints: [entry("testing", `
    import * as RTL from "@testing-library/react";
    import userEvent from "@testing-library/user-event";
    window.RQ_TESTING = { RTL, userEvent };`)],
  outfile: path.join(OUT, "testing.js"),
  banner: { js: `/* @testing-library/react ${ver("@testing-library/react")}, @testing-library/user-event ${ver("@testing-library/user-event")}, MIT license */` },
});

// 3. Sucrase: compiles JSX / TypeScript / imports in the browser
await build({
  ...common,
  entryPoints: [entry("sucrase", `import { transform } from "sucrase"; window.Sucrase = { transform };`)],
  outfile: path.join(OUT, "sucrase.js"),
  banner: { js: `/* Sucrase ${ver("sucrase")}, MIT license */` },
});

// 4. Tailwind CSS v4 browser build (used only inside the preview frame)
fs.copyFileSync(require.resolve("@tailwindcss/browser"), path.join(OUT, "tailwind.js"));

// 5. Optional libraries: one file each under vendor/libs/, loaded by the sandbox only when a world declares them.
//    The file name carries a content hash, so browsers may cache it for good; a test frame (new for every run)
//    then reuses the cached copy. manifest.js (tiny, always loaded) maps each library to its current file.
const LIBS_OUT = path.join(OUT, "libs");
fs.rmSync(LIBS_OUT, { recursive: true, force: true });
fs.mkdirSync(LIBS_OUT, { recursive: true });
const manifest = {};
for (const [name, lib] of Object.entries(LIBRARIES)) {
  const slug = name.replace(/^@/, "").replace(/[^a-z0-9]+/gi, "-");
  // "pick": bundle only these exports (a library too large to ship whole, such as lucide-react's icons)
  const imports = lib.pick
    ? `import { ${lib.pick.join(", ")} } from ${JSON.stringify(lib.modules[0])};\nconst M0 = { ${lib.pick.join(", ")} };`
    : lib.modules.map((m, i) => `import * as M${i} from ${JSON.stringify(m)};`).join("\n");
  const exports = lib.modules.map((m, i) => `g[${JSON.stringify(m)}] = M${i};`).join("\n");
  const result = await build({
    ...common,
    plugins: [sharedReact, sharedLibraries(name)],
    entryPoints: [entry("lib-" + slug, `${imports}\nvar g = window.RQ_EXTRA_LIBS || (window.RQ_EXTRA_LIBS = {});\n${exports}`)],
    banner: { js: `/* ${name} ${name.startsWith("@radix-ui") ? lib.modules.map((m) => m + " " + ver(m)).join(", ") : ver(name)}, MIT license */` },
    write: false,
    outfile: "out.js",
  });
  const code = result.outputFiles[0].contents;
  const file = `${slug}.${createHash("sha256").update(code).digest("hex").slice(0, 10)}.js`;
  fs.writeFileSync(path.join(LIBS_OUT, file), code);
  manifest[name] = { file, version: ver(name.startsWith("@radix-ui") ? "@radix-ui/react-dialog" : name), modules: lib.modules, needs: lib.needs, pick: lib.pick };
}
fs.writeFileSync(
  path.join(LIBS_OUT, "manifest.js"),
  `/* Generated by tools/build-sandbox-vendor.mjs from src/sandbox/libraries.json. Do not edit. */\nwindow.RQ_LIB_MANIFEST = ${JSON.stringify(manifest, null, 2)};\n`,
);

const report = (dir, prefix = "") => {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) report(p, prefix + f + "/");
    else console.log((prefix + f).padEnd(40), (fs.statSync(p).size / 1024).toFixed(0).padStart(6), "KB");
  }
};
report(OUT);
