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
const sharedReact = {
  name: "shared-react",
  setup(b) {
    const ids = ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime", "react-dom/test-utils"];
    b.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, (a) => (ids.includes(a.path) ? { path: a.path, namespace: "shared" } : undefined));
    b.onLoad({ filter: /.*/, namespace: "shared" }, (a) => ({
      contents: `module.exports = window.RQ_LIBS[${JSON.stringify(a.path)}] || window.RQ_LIBS["react-dom"];`,
      loader: "js",
    }));
  },
};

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

for (const f of fs.readdirSync(OUT)) console.log(f.padEnd(16), (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0).padStart(6), "KB");
