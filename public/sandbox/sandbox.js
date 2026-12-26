/* Runs inside the sandbox frame. Talks to the main page with postMessage. */
(function () {
  const MODE = window.RQ_MODE;
  const libs = window.RQ_LIBS;
  const React = libs.react;
  let shop = RQRuntime.createShopverse();
  const send = (msg) => parent.postMessage(Object.assign({ __rq: true }, msg), "*");
  const fmt = (v) => {
    if (typeof v === "string") return v;
    if (v instanceof Error) return v.message;
    if (v && v.nodeType === 1) return "<" + v.tagName.toLowerCase() + ">";
    if (typeof v === "function") return "ƒ " + (v.name || "anonymous") + "()";
    try { return JSON.stringify(v, null, 1); } catch { return String(v); }
  };

  // ------------------------------------------------------- optional libraries
  // A world may declare extra libraries (src/sandbox/libraries.json). Each is a separate script in vendor/libs/,
  // injected the first time a message asks for it and reused by later runs in this frame. Learner code can import
  // only the modules of the libraries the message lists, even if this frame loaded others earlier.
  const LIB_TIMEOUT_MS = 20000;
  const manifest = window.RQ_LIB_MANIFEST || {};
  const extra = (window.RQ_EXTRA_LIBS = window.RQ_EXTRA_LIBS || {});
  const libState = {}; // name -> "loaded" | Promise
  function loadScript(name) {
    const lib = manifest[name];
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      const fail = (why) => {
        clearTimeout(timer);
        s.remove();
        reject(new Error(`Could not load the library "${name}" (${why}). Check your connection and reload the page. ` +
          `If you are running LevelUp UI from source, run "npm run build:sandbox".`));
      };
      const timer = setTimeout(() => fail(`no answer after ${LIB_TIMEOUT_MS / 1000}s`), LIB_TIMEOUT_MS);
      s.onload = () => {
        clearTimeout(timer);
        if (lib.modules.every((m) => m in extra)) resolve();
        else fail("the file did not register its modules");
      };
      s.onerror = () => fail(`vendor/libs/${lib.file} is missing or unreachable`);
      s.src = "vendor/libs/" + lib.file;
      document.head.appendChild(s);
    });
  }
  function loadLib(name, chain) {
    if (libState[name] === "loaded") return null;
    if (libState[name]) return libState[name];
    const lib = manifest[name];
    if (!lib) {
      return Promise.reject(new Error(`The library "${name}" is not bundled in the sandbox. ` +
        `Add it to src/sandbox/libraries.json and run "npm run build:sandbox".`));
    }
    if (chain.includes(name)) return Promise.reject(new Error(`Libraries need each other in a loop: ${chain.concat(name).join(" → ")}`));
    const p = Promise.all(lib.needs.map((n) => loadLib(n, chain.concat(name))))
      .then(() => loadScript(name))
      .then(() => { libState[name] = "loaded"; }, (e) => { delete libState[name]; throw e; }); // a failed load may be retried
    libState[name] = p;
    return p;
  }
  /** The import map for a run: React, plus the modules of the listed libraries. */
  function libsFor(names) {
    const out = Object.assign({}, libs);
    for (const n of names) {
      const lib = manifest[n];
      for (const m of lib.modules) out[m] = lib.pick ? RQRuntime.pickExports(extra[m], lib.pick, m) : extra[m];
    }
    return out;
  }
  /**
   * Calls `ready(importMap)` once the libraries are loaded: at once (synchronously) when they already are, so a
   * world without libraries runs exactly as before. Otherwise tells the page it is loading, waits, and returns true.
   */
  function withLibs(names, ready, failed) {
    names = names || [];
    const waits = names.map((n) => loadLib(n, [])).filter(Boolean);
    if (!waits.length) {
      ready(libsFor(names));
      return false;
    }
    send({ type: "loading", libs: names.filter((n) => libState[n] !== "loaded") });
    Promise.all(waits).then(() => ready(libsFor(names)), failed);
    return true;
  }

  // ------------------------------------------------------------ isolated storage
  // Learner code and tests must never touch the game's own saved progress (from file:// the frames
  // can share storage with the page). Tests get fresh in-memory storage on every run; the preview
  // gets persistent storage under its own prefix, so clear() only removes the sandbox's keys.
  // Methods live on the prototype, like the real Storage, so tests can spy on them
  // (Object.getPrototypeOf(localStorage).getItem = …).
  const DATA = Symbol("storage");
  class SandboxStorage {
    getItem(k) { const d = this[DATA]; return d.backing ? d.backing.getItem(d.prefix + k) : d.mem.has(String(k)) ? d.mem.get(String(k)) : null; }
    setItem(k, v) { const d = this[DATA]; if (d.backing) d.backing.setItem(d.prefix + k, String(v)); else d.mem.set(String(k), String(v)); }
    removeItem(k) { const d = this[DATA]; if (d.backing) d.backing.removeItem(d.prefix + k); else d.mem.delete(String(k)); }
    clear() { for (const k of this[DATA].keys()) this.removeItem(k); }
    key(i) { return this[DATA].keys()[i] ?? null; }
    get length() { return this[DATA].keys().length; }
  }
  function makeStorage(backing, prefix) {
    const target = new SandboxStorage();
    const mem = new Map();
    const keys = () => {
      if (!backing) return [...mem.keys()];
      const out = [];
      for (let i = 0; i < backing.length; i++) { const k = backing.key(i); if (k && k.startsWith(prefix)) out.push(k.slice(prefix.length)); }
      return out;
    };
    target[DATA] = { backing, prefix, mem, keys };
    // also support localStorage.someKey style access, like the real thing
    return new Proxy(target, {
      get: (t, p, recv) => (p in t ? Reflect.get(t, p, recv) : typeof p === "string" ? t.getItem(p) ?? undefined : undefined),
      set: (t, p, v) => { if (typeof p === "symbol") t[p] = v; else t.setItem(p, v); return true; },
      deleteProperty: (t, p) => { t.removeItem(p); return true; },
      has: (t, p) => p in t || (typeof p === "string" && keys().includes(p)),
      ownKeys: () => keys(),
      getOwnPropertyDescriptor: (t, p) => (typeof p === "string" && keys().includes(p) ? { value: t.getItem(p), enumerable: true, configurable: true } : undefined),
    });
  }
  let realStorage = null;
  try { realStorage = window.localStorage; realStorage.getItem("x"); } catch { realStorage = null; }
  const sandboxStorage = MODE === "test" || !realStorage ? makeStorage(null, "") : makeStorage(realStorage, "rq-sandbox:");
  const sessionShim = makeStorage(null, "");
  try {
    Object.defineProperty(window, "localStorage", { configurable: true, get: () => sandboxStorage });
    Object.defineProperty(window, "sessionStorage", { configurable: true, get: () => sessionShim });
  } catch { /* very old browsers: fall back to the real storage */ }

  // ------------------------------------------------------------ console + errors
  if (MODE === "preview") {
    for (const level of ["log", "info", "warn", "error"]) {
      const orig = console[level].bind(console);
      console[level] = (...args) => {
        orig(...args);
        let text = args.map(fmt).join(" ");
        // React's "%s" style warnings: substitute arguments for readability
        if (typeof args[0] === "string" && args[0].includes("%s")) { let i = 1; text = args[0].replace(/%s/g, () => fmt(args[i++])); }
        send({ type: "console", level, text });
      };
    }
  }
  const errBox = document.getElementById("rq-error");
  function showError(e, title) {
    const msg = (e && e.message) || String(e);
    errBox.innerHTML = "";
    const b = document.createElement("b");
    b.textContent = title || (e && e.kind === "compile" ? "Syntax error" : "Error");
    errBox.append(b, document.createTextNode(msg));
    errBox.style.display = "block";
    send({ type: "error", message: msg });
  }
  const hideError = () => { errBox.style.display = "none"; };
  window.addEventListener("error", (e) => showError(e.error || e.message, "Uncaught error"));
  window.addEventListener("unhandledrejection", (e) => showError(e.reason, "Unhandled promise rejection"));

  // ---------------------------------------------------------------- preview
  let root = null;
  let previewRun = 0;
  function preview({ files, entry, strict, dark, libs: names }) {
    hideError();
    document.documentElement.classList.toggle("dark", !!dark);
    try { if (root) root.unmount(); } catch { /* ignore */ }
    root = null;
    const old = document.getElementById("root");
    const el = document.createElement("div");
    el.id = "root";
    old.replaceWith(el);
    const run = ++previewRun;
    const waiting = withLibs(
      names,
      (importMap) => {
        if (run !== previewRun) return; // a newer preview arrived while the libraries loaded
        el.textContent = "";
        render(el, importMap, files, entry, strict);
      },
      (e) => run === previewRun && showError(e, "Could not load libraries"),
    );
    if (waiting) el.innerHTML = '<p class="rq-loading">Loading libraries…</p>';
  }
  // The project's imported .css files (for example a shadcn theme: CSS variables, @theme, @layer base),
  // compiled by the Tailwind browser build. One style element, whose text changes trigger a rebuild.
  let userCss = null;
  function setUserCss(text) {
    if (!userCss) {
      if (!text) return;
      userCss = document.createElement("style");
      userCss.type = "text/tailwindcss";
      userCss.id = "rq-user-css";
      userCss.textContent = text;
      document.head.appendChild(userCss);
    } else if (userCss.textContent !== text) userCss.textContent = text;
  }
  // Next.js projects: the path shown in the URL bar, kept while the learner edits (each edit re-renders)
  let nextPath = "/";
  let nextProject = "";
  let nextCookies = new Map(); // so do the simulated cookies
  function renderNext(el, importMap, files, strict, css) {
    // a different project (another challenge) starts at "/"
    const id = Object.keys(files).sort().join("|");
    if (id !== nextProject) { nextProject = id; nextPath = "/"; nextCookies = new Map(); }
    const project = window.RQNext.project({
      files,
      libs: Object.assign({}, importMap, { shopverse: shop.api }),
      Sucrase: window.Sucrase,
      runtime: RQRuntime,
      delay: () => shop.control.delay(),
      cookies: nextCookies,
      onCss: (name, source) => { if (!css.some((c) => c.name === name)) css.push({ name, source }); },
    });
    const app = project.mount(nextPath, {
      urlBar: true,
      onNavigate: (loc) => { nextPath = loc.pathname + loc.search; },
      onFatal: (e) => showError(e, e.kind === "server-hook" || e.kind === "boundary" ? "Server Component error" : "Error"),
    });
    // Load the routes' files now, so their CSS imports apply and syntax errors show at once
    for (const f of Object.keys(files)) if (/^app\/(.*\/)?(page|layout)\.[jt]sx?$/.test(f)) project.require("./" + f);
    setUserCss(css.map((c) => c.source).join("\n\n"));
    root = libs["react-dom/client"].createRoot(el, {
      // redirect() and notFound() work by throwing: that is not an error to show in the console
      onCaughtError: (error) => { if (!window.RQNext.isControl(error)) console.error(error); },
    });
    root.render(strict === false ? app.element : React.createElement(React.StrictMode, null, app.element));
    send({ type: "rendered" });
  }
  function render(el, importMap, files, entry, strict) {
    shop = RQRuntime.createShopverse(); // fresh data for every preview, so earlier runs cannot leave changes behind
    const css = [];
    if (window.RQNext && window.RQNext.isNextProject(files)) {
      try { renderNext(el, importMap, files, strict, css); } catch (e) { showError(e); }
      return;
    }
    try {
      const req = RQRuntime.createRequire(files, Object.assign({}, importMap, { shopverse: shop.api }), window.Sucrase, {
        onCss: (name, source) => { if (!css.some((c) => c.name === name)) css.push({ name, source }); },
      });
      const mod = req("./" + entry);
      setUserCss(css.map((c) => c.source).join("\n\n"));
      const App = mod.default;
      if (typeof App !== "function")
        throw new Error(`${entry} must export a component as default, for example:\n\nexport default function App() {\n  return <h1>Hello</h1>;\n}`);
      root = libs["react-dom/client"].createRoot(el, {
        onUncaughtError: (error, info) => showError(new Error(error.message + (info && info.componentStack ? "\n" + info.componentStack.trim().split("\n").slice(0, 6).join("\n") : "")), "Error while rendering"),
      });
      const app = React.createElement(App);
      root.render(strict === false ? app : React.createElement(React.StrictMode, null, app));
      send({ type: "rendered" });
    } catch (e) {
      showError(e);
    }
  }
  function setDark(dark) { document.documentElement.classList.toggle("dark", !!dark); }

  // Tell the page how tall the content is (used for auto-height lesson previews).
  if (MODE === "preview" && window.ResizeObserver) {
    let last = 0;
    new ResizeObserver(() => {
      const h = Math.ceil(document.documentElement.scrollHeight);
      if (h !== last) { last = h; send({ type: "height", height: h }); }
    }).observe(document.body);
  }

  // ------------------------------------------------------------------ tests
  function test({ files, entry, tests, runId, libs: names }) {
    const done = (out) => send({ type: "results", runId, error: out.error || null, results: out.results });
    withLibs(
      names,
      async (importMap) => {
        window.IS_REACT_ACT_ENVIRONMENT = true;
        const env = { libs: importMap, RTL: window.RQ_TESTING.RTL, userEvent: window.RQ_TESTING.userEvent, Sucrase: window.Sucrase, doc: document, shop, Next: window.RQNext };
        let out;
        try { out = await RQRuntime.runTests({ files, entry, tests, env }); }
        catch (e) { out = { error: e.message, results: [] }; }
        done(out);
      },
      (e) => done({ error: e.message, results: [] }),
    );
  }

  window.addEventListener("message", (e) => {
    const m = e.data;
    if (!m || !m.__rq) return;
    if (m.type === "preview") preview(m);
    else if (m.type === "dark") setDark(m.dark);
    else if (m.type === "test") test(m);
  });
  send({ type: "ready", mode: MODE });
})();
