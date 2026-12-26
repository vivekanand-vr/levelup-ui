// Verifies every world in Node with jsdom:
//  - the starter code FAILS at least one test (so the challenge isn't free)
//  - every solution PASSES every test, in JavaScript and TypeScript mode (run twice to catch flakiness)
//  - every trap (known wrong answer) FAILS at least one test
//  - every runnable lesson example compiles and renders without errors
//  - code may import only the libraries its world declares (`libs`), like in the browser
// Usage: npm run verify            (all worlds)
//        npm run verify -- 3 4     (only worlds 3 and 4)
//        npm run verify -- 30 --shard=1/4   (the first quarter of World 30's challenges: run the four at the same time)
//        npm run verify -- w30-07  (only that challenge)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { JSDOM } from "jsdom";
import { loadAllWorlds } from "./load-worlds.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

// ---------------------------------------------------------------- browser globals
const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { url: "http://localhost/", pretendToBeVisual: true });
const w = dom.window;
for (const k of Object.getOwnPropertyNames(w)) {
  if (k in globalThis) continue;
  try { globalThis[k] = w[k]; } catch { /* read-only */ }
}
for (const k of ["window", "document", "navigator", "localStorage", "sessionStorage", "HTMLElement", "Node", "Element", "Event", "KeyboardEvent", "MouseEvent", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "IntersectionObserver", "ResizeObserver", "matchMedia", "FormData", "File", "Blob", "FileList", "CustomEvent", "DOMParser", "SubmitEvent", "FocusEvent", "InputEvent"]) {
  if (k === "window") { globalThis.window = globalThis; continue; }
  if (w[k] !== undefined) Object.defineProperty(globalThis, k, { value: w[k], configurable: true, writable: true });
}
globalThis.window = w;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Like a browser, an unhandled promise rejection is reported but does not stop the run.
process.on("unhandledRejection", () => {});
// jsdom lacks these; components may use them
w.IntersectionObserver ??= class { constructor(cb) { this.cb = cb; } observe() {} unobserve() {} disconnect() {} };
w.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
w.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
w.scrollTo ??= () => {};
// Radix (World 16) uses pointer capture and scrollIntoView, which jsdom lacks; browsers have them
w.Element.prototype.scrollIntoView ??= function () {};
w.Element.prototype.hasPointerCapture ??= function () { return false; };
w.Element.prototype.setPointerCapture ??= function () {};
w.Element.prototype.releasePointerCapture ??= function () {};
globalThis.IntersectionObserver = w.IntersectionObserver;
globalThis.ResizeObserver = w.ResizeObserver;
globalThis.matchMedia = w.matchMedia;

const React = require("react");
const libs = {
  react: React,
  "react-dom": require("react-dom"),
  "react-dom/client": require("react-dom/client"),
  "react/jsx-runtime": require("react/jsx-runtime"),
  "react/jsx-dev-runtime": require("react/jsx-dev-runtime"),
};
const RTL = require("@testing-library/react");
const userEvent = require("@testing-library/user-event").default;
const Sucrase = require("sucrase");
const RT = require(path.join(ROOT, "public/sandbox/runtime.js"));
const Next = require(path.join(ROOT, "public/sandbox/next-sim.js"));

// ---------------------------------------------------------------- optional libraries
// A world's `libs` name entries of src/sandbox/libraries.json. Each library's modules are required from
// node_modules and offered ONLY to that world, so an undeclared import fails with the browser's error.
const LIBRARIES = JSON.parse(fs.readFileSync(path.join(ROOT, "src/sandbox/libraries.json"), "utf8"));
const reactPath = require.resolve("react");
const libCache = new Map();
/** The import map for a world: React's modules plus its libraries'. Returns problems instead of throwing. */
function libsForWorld(wd) {
  const out = Object.assign({}, libs);
  const problems = [];
  for (const name of wd.libs || []) {
    const lib = LIBRARIES[name];
    if (!lib) { problems.push(`declares the library "${name}", which is not in src/sandbox/libraries.json`); continue; }
    for (const mod of lib.modules) {
      if (!libCache.has(mod)) {
        try {
          const file = require.resolve(mod);
          // react-redux & co. must use the verifier's React, or their hooks break ("Invalid hook call")
          const theirReact = require.resolve("react", { paths: [path.dirname(file)] });
          if (theirReact !== reactPath) throw new Error(`it resolves its own copy of React (${path.relative(ROOT, theirReact)}); run "npm dedupe"`);
          libCache.set(mod, require(mod));
        } catch (e) {
          libCache.set(mod, e instanceof Error ? e : new Error(String(e)));
        }
      }
      const m = libCache.get(mod);
      if (m instanceof Error) problems.push(`declares "${name}", but "${mod}" could not be loaded: ${m.code === "MODULE_NOT_FOUND" ? `it is not installed (npm install ${name})` : m.message.split("\n")[0]}`);
      else out[mod] = lib.pick ? RT.pickExports(m, lib.pick, mod) : m; // same subset as the browser bundle
    }
  }
  return { libs: out, problems };
}

// ---------------------------------------------------------------- load worlds
// The worlds are TypeScript modules (src/worlds/**): bundle the full registry once with esbuild and evaluate it.
const registry = await loadAllWorlds(ROOT);

// ---------------------------------------------------------------- helpers
/** The example names a lesson refers to: from the HTML string, or from the world's lesson.mdx source. */
function lessonExampleNames(wd) {
  if (typeof wd.lesson === "string") return [...wd.lesson.matchAll(/data-example="([^"]+)"/g)].map((x) => x[1]);
  const dir = fs.readdirSync(path.join(ROOT, "src/worlds")).find((d) => new RegExp(`^w0*${wd.id}-`).test(d));
  const file = dir && path.join(ROOT, "src/worlds", dir, "lesson.mdx");
  if (!file || !fs.existsSync(file)) return [];
  return [...fs.readFileSync(file, "utf8").matchAll(/<Example\s+name=["']([^"']+)["']/g)].map((x) => x[1]);
}
const toTs = (name) => name.replace(/\.jsx$/, ".tsx").replace(/\.js$/, ".ts");
function filesFor(ch, overrides, ts) {
  const merged = Object.assign({}, ch.files, overrides || {});
  if (!ts) return merged;
  const out = {};
  for (const [k, v] of Object.entries(merged)) out[toTs(k)] = v;
  return out;
}
const entryOf = (ch, ts) => (ts ? toTs(ch.entry || Object.keys(ch.files)[0]) : ch.entry || Object.keys(ch.files)[0]);
const env = { libs, RTL, userEvent, Sucrase, doc: document, shop: RT.createShopverse(), Next };
/** The challenge's tests with its first `stages` follow-ups (like core/files.ts). */
const testsOf = (ch, stages = Infinity) => [ch.tests, ...(ch.followUps || []).slice(0, stages).map((f) => f.tests)].join("\n");
async function run(ch, files, ts, stages) {
  localStorage.clear(); // the browser gives every test run fresh storage too
  // a fresh fake store per run, like the browser (a new frame per test run), so one challenge cannot affect another
  return RT.runTests({ files, entry: entryOf(ch, ts), tests: testsOf(ch, stages), env: Object.assign({}, env, { shop: RT.createShopverse() }) });
}

// ---------------------------------------------------------------- checks
const args = process.argv.slice(2);
const [shard, shards] = (args.find((a) => a.startsWith("--shard=")) || "--shard=1/1").slice(8).split("/").map(Number);
if (!(shard >= 1 && shard <= shards)) { console.error("Use --shard=1/4 to --shard=4/4"); process.exit(1); }
const onlyChallenges = args.filter((a) => /^w\d+-/.test(a));
const only = args.filter((a) => /^\d+$/.test(a)).map(Number).concat(onlyChallenges.map((id) => Number(id.slice(1).split("-")[0])));
let position = 0;
let errors = 0, warnings = 0, total = 0;
const err = (where, msg) => { errors++; console.log(`  ✗ ${where}: ${msg}`); };
const warn = (where, msg) => { warnings++; console.log(`  ⚠ ${where}: ${msg}`); };
const ids = new Set();
const summary = (r) => r.error ? r.error.split("\n")[0] : r.results.filter((x) => !x.pass).map((x) => `"${x.name}": ${x.error.split("\n")[0]}`).join(" | ");

for (const wd of registry) {
  if (only.length && !only.includes(wd.id)) continue;
  console.log(`World ${wd.id}: ${wd.title} (${wd.challenges.length} challenges)`);
  for (const k of ["id", "title", "icon", "tagline", "lesson", "challenges"]) if (wd[k] === undefined) err(`world ${wd.id}`, `missing ${k}`);
  const resolved = libsForWorld(wd);
  for (const p of resolved.problems) err(`world ${wd.id}`, p);
  env.libs = resolved.libs; // used by run() and the lesson examples below

  // lesson examples: world.examples = { name: "code" | { code, norun, ts, warns } }, placed with <div data-example="name"></div>
  // (HTML lessons) or <Example name="name" /> (lesson.mdx)
  const exs = wd.examples || {};
  const refs = lessonExampleNames(wd);
  for (const r of refs) if (!exs[r]) err(`world ${wd.id} lesson`, `data-example="${r}" has no entry in examples`);
  for (const k of Object.keys(exs)) if (!refs.includes(k)) warn(`world ${wd.id} lesson`, `example "${k}" is never shown in the lesson`);
  for (const [exName, ex0] of Object.entries(exs)) {
    const ex = typeof ex0 === "string" ? { code: ex0 } : ex0;
    if (ex.norun) continue;
    const name = ex.file || (ex.ts ? "App.tsx" : "App.jsx");
    const errs = [];
    const origErr = console.error, origLog = console.log, origInfo = console.info;
    console.error = (...a) => errs.push(a.map(String).join(" "));
    console.log = console.info = () => {}; // examples may log on purpose
    try {
      const exFiles = { [name]: ex.code };
      const exLibs = Object.assign({}, env.libs, { shopverse: env.shop.api });
      if (Next.isNextProject(exFiles)) {
        // a Next.js example (file: "app/page.jsx"): render it with the simulator, like the preview does
        const app = Next.project({ files: exFiles, libs: exLibs, Sucrase, runtime: RT, delay: () => 20 }).mount("/");
        await RTL.act(async () => { RTL.render(app.element); });
        await app.settle(RTL.act);
      } else {
        const req = RT.createRequire(exFiles, exLibs, Sucrase);
        const App = req("./" + name).default;
        if (typeof App !== "function") throw new Error("example has no `export default` component");
        RTL.render(React.createElement(App));
      }
      await new Promise((r) => setTimeout(r, 30));
    } catch (e) {
      err(`lesson example "${exName}"`, e.message.split("\n")[0]);
    } finally {
      RTL.cleanup();
      console.error = origErr;
      console.log = origLog;
      console.info = origInfo;
    }
    if (errs.length && !ex.warns) warn(`lesson example "${exName}"`, "React logged: " + errs[0].split("\n")[0].slice(0, 160));
  }

  for (const ch of wd.challenges) {
    const where = ch.id;
    if (ids.has(ch.id)) err(where, "duplicate id");
    ids.add(ch.id);
    if (onlyChallenges.length && !onlyChallenges.includes(ch.id)) continue;
    if (position++ % shards !== shard - 1) continue;
    total++;
    for (const k of ["id", "title", "difficulty", "prompt", "files", "tests", "solutions"]) if (ch[k] === undefined) err(where, `missing ${k}`);
    if (![1, 2, 3, 4].includes(ch.difficulty)) err(where, "difficulty must be 1-4");
    if (!ch.files || !ch.tests || !ch.solutions) continue;

    // with follow-ups, the starter must fail the base task itself
    const starter = await run(ch, filesFor(ch), false, 0);
    if (!starter.error && starter.results.length && starter.results.every((r) => r.pass)) err(where, "the starter code already passes every test");
    if (!starter.error && !starter.results.length) err(where, "no tests registered");

    for (const [i, s] of ch.solutions.entries()) {
      for (const ts of [false, true]) {
        const files = ts && s.ts ? filesFor(ch, Object.fromEntries(Object.entries(s.ts).map(([k, v]) => [k.replace(/\.tsx$/, ".jsx").replace(/\.ts$/, ".js"), v])), true) : filesFor(ch, s.files, ts);
        const rounds = i === 0 ? 2 : 1;
        for (let k = 0; k < rounds; k++) {
          const r = await run(ch, files, ts);
          if (r.error || r.results.some((x) => !x.pass)) {
            err(where, `solution ${i + 1}${ts ? " (TypeScript mode)" : ""}${k ? " (2nd run: flaky)" : ""} fails: ${summary(r)}`);
            break;
          }
        }
      }
    }
    for (const [i, t] of (ch.traps || []).entries()) {
      const r = await run(ch, filesFor(ch, t.files), false);
      if (!r.error && r.results.every((x) => x.pass)) err(where, `trap ${i + 1} passes every test`);
    }
  }
}
console.log(`\n${total} challenges checked · ${errors} errors · ${warnings} warnings`);
process.exit(errors ? 1 : 0);
