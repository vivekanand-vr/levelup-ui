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
  function preview({ files, entry, strict, dark }) {
    hideError();
    document.documentElement.classList.toggle("dark", !!dark);
    try { if (root) root.unmount(); } catch { /* ignore */ }
    root = null;
    const old = document.getElementById("root");
    const el = document.createElement("div");
    el.id = "root";
    old.replaceWith(el);
    shop = RQRuntime.createShopverse(); // fresh data for every preview, so earlier runs cannot leave changes behind
    try {
      const req = RQRuntime.createRequire(files, Object.assign({}, libs, { shopverse: shop.api }), window.Sucrase);
      const mod = req("./" + entry);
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
  async function test({ files, entry, tests, runId }) {
    window.IS_REACT_ACT_ENVIRONMENT = true;
    const env = { libs, RTL: window.RQ_TESTING.RTL, userEvent: window.RQ_TESTING.userEvent, Sucrase: window.Sucrase, doc: document, shop };
    let out;
    try { out = await RQRuntime.runTests({ files, entry, tests, env }); }
    catch (e) { out = { error: e.message, results: [] }; }
    send({ type: "results", runId, error: out.error || null, results: out.results });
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
