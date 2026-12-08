// Bundles every third-party library into plain <script> files in app/vendor/,
// so play.html works offline from file:// with no server and no npm at runtime.
// Usage: npm install && npm run build:vendor
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "app", "vendor");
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

// 4. CodeMirror 6 editor
await build({
  ...common,
  entryPoints: [entry("codemirror", `
    import { basicSetup } from "codemirror";
    import { EditorView, keymap } from "@codemirror/view";
    import { EditorState, Compartment } from "@codemirror/state";
    import { indentWithTab } from "@codemirror/commands";
    import { javascript } from "@codemirror/lang-javascript";
    import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
    import { tags } from "@lezer/highlight";
    window.CM = { basicSetup, EditorView, keymap, EditorState, Compartment, indentWithTab, javascript, HighlightStyle, syntaxHighlighting, tags };`)],
  outfile: path.join(OUT, "codemirror.js"),
  banner: { js: `/* CodeMirror ${ver("codemirror")}, MIT license */` },
});

// 5. Tailwind CSS v4 browser build (used only inside the preview frame)
fs.copyFileSync(require.resolve("@tailwindcss/browser"), path.join(OUT, "tailwind.js"));

// 6. Lucide icons: only the ones the UI uses
const ICONS = ("map flask-conical shuffle book-marked sun moon flame x lock download upload trash-2 book-open circle-check eye circle " +
  "chevron-right chevron-left arrow-right play lightbulb flag check circle-x triangle-alert rotate-ccw crown sparkles keyboard " +
  "list-checks info trophy file-code plus terminal monitor code-xml atom component layers-2 palette list toggle-left " +
  "text-cursor-input refresh-cw crosshair share-2 anchor gauge puzzle zap swords hand loader circle-dashed file-type").split(" ");
const icons = {};
for (const n of ICONS) {
  const svg = fs.readFileSync(path.join(ROOT, "node_modules/lucide-static/icons", n + ".svg"), "utf8");
  icons[n] = svg.replace(/<!--[\s\S]*?-->/, "").match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1].replace(/\s*\n\s*/g, "").trim();
}
fs.writeFileSync(path.join(OUT, "icons.js"),
  `/* Lucide icons ${ver("lucide-static")}, ISC license: only the icons this app uses */\n` +
  `window.LUCIDE=${JSON.stringify(icons)};\n` +
  `window.icon=function(n,c){return '<svg class="i '+(c||'')+'" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(window.LUCIDE[n]||'')+'</svg>'};\n`);

for (const f of fs.readdirSync(OUT)) console.log(f.padEnd(16), (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0).padStart(6), "KB");
