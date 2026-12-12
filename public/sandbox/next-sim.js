/* LevelUp UI Next.js simulator: the App Router experience inside the sandbox, without a server.
   Shared by the browser sandbox (sandbox.html) and tools/verify.mjs. See docs/NEXTJS-SIMULATOR.md.

   - files named page.jsx, layout.jsx (anywhere under app/), loading.jsx, error.jsx, not-found.jsx form the routes
   - Server Components (files without "use client") are called and awaited in a "server pass" before React
     renders; what reaches React is host elements and Client Components, like an RSC payload
   - next/link, next/navigation, next/image, next/font and next/cache are small shims
   - "use server" functions are Server Actions: an async call with the fake store's delay, then a refresh
     when they call revalidatePath                                                                         */
(function (root) {
  "use strict";

  const PAGE_RE = /^app\/(?:(.*)\/)?page\.(?:jsx|tsx|js|ts)$/;
  const EXTS = ["jsx", "tsx", "js", "ts"];
  const NOT_FOUND = "NEXT_NOT_FOUND";
  const REDIRECT = "NEXT_REDIRECT";
  // Errors that are bugs in the project (shown as an overlay and failing tests), not something error.jsx handles
  const FATAL = ["server-hook", "boundary", "module", "compile"];
  const HOOKS = ["useState", "useReducer", "useEffect", "useLayoutEffect", "useInsertionEffect", "useRef", "useContext", "useMemo",
    "useCallback", "useTransition", "useDeferredValue", "useImperativeHandle", "useSyncExternalStore", "useActionState", "useOptimistic"];
  const DOM_HOOKS = ["useFormStatus", "useFormState"];

  const isNextProject = (files) => Object.keys(files).some((f) => PAGE_RE.test(f));

  /** "client", "server" or null: a "use client" / "use server" directive at the top of a file. */
  function directive(source) {
    const m = /^(?:\s|\/\/[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)*(["'])use (client|server)\1/.exec(source || "");
    return m ? m[2] : null;
  }

  const controlError = (digest, message) => Object.assign(new Error(message), { digest });
  const isControl = (e) => !!(e && typeof e.digest === "string" && (e.digest === NOT_FOUND || e.digest.startsWith(REDIRECT)));
  const isFatal = (e) => !!(e && FATAL.includes(e.kind));
  const fatal = (kind, message) => Object.assign(new Error(message), { kind });

  /** A Promise that also has the values as properties: `await params` and (older code) `params.id` both work. */
  const thenable = (obj) => Object.assign(Promise.resolve(obj), obj);

  function parseSearch(search) {
    const out = {};
    for (const [k, v] of new URLSearchParams(search)) {
      if (k in out) out[k] = [].concat(out[k], v);
      else out[k] = v;
    }
    return out;
  }

  // ---------------------------------------------------------------- routes
  function kindOf(seg) {
    let m;
    if (/^\(.*\)$/.test(seg)) return { group: seg };
    if ((m = /^\[\[\.\.\.([\w-]+)\]\]$/.exec(seg))) return { optionalCatchAll: m[1] };
    if ((m = /^\[\.\.\.([\w-]+)\]$/.exec(seg))) return { catchAll: m[1] };
    if ((m = /^\[([\w-]+)\]$/.exec(seg))) return { param: m[1] };
    return { static: seg };
  }

  /** Every page in the project, with the folders from app/ down to it. */
  function routesOf(files) {
    const routes = [];
    for (const file of Object.keys(files)) {
      const m = PAGE_RE.exec(file);
      if (!m) continue;
      const parts = (m[1] || "").split("/").filter(Boolean);
      const dirs = ["app"];
      for (const p of parts) dirs.push(dirs[dirs.length - 1] + "/" + p);
      routes.push({ file, parts, kinds: parts.map(kindOf), dirs });
    }
    return routes;
  }

  /** Match a URL path: the best route (static beats [param] beats [...catchAll]), its params and its levels. */
  function matchPath(routes, pathname) {
    let parts;
    try { parts = pathname.split("/").filter(Boolean).map(decodeURIComponent); } catch { parts = pathname.split("/").filter(Boolean); }
    let best = null;
    for (const route of routes) {
      const params = {};
      const score = [];
      const levels = [{ dir: "app", params: {}, url: "/" }];
      let i = 0;
      let ok = true;
      for (let k = 0; k < route.kinds.length && ok; k++) {
        const s = route.kinds[k];
        if (s.static !== undefined) {
          if (parts[i] !== s.static) ok = false;
          else { i++; score.push(3); }
        } else if (s.param) {
          if (i >= parts.length) ok = false;
          else { params[s.param] = parts[i++]; score.push(2); }
        } else if (s.catchAll) {
          if (i >= parts.length) ok = false;
          else { params[s.catchAll] = parts.slice(i); i = parts.length; score.push(1); }
        } else if (s.optionalCatchAll) {
          if (i < parts.length) params[s.optionalCatchAll] = parts.slice(i);
          i = parts.length;
          score.push(0);
        }
        levels.push({ dir: route.dirs[k + 1], params: Object.assign({}, params), url: "/" + parts.slice(0, i).join("/") });
      }
      if (!ok || i !== parts.length) continue;
      if (!best || better(score, best.score)) best = { route, params, score, levels };
    }
    return best;
  }
  function better(a, b) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] > b[i];
    return a.length > b.length;
  }

  // --------------------------------------------------------------- project
  /**
   * Load a Next.js project. Returns { require, mount(path, options) }.
   * opts: { files, libs (import map), Sucrase, runtime (RQRuntime), delay() (ms, for Server Actions), onCss }
   */
  function project(opts) {
    const { files, Sucrase, runtime } = opts;
    const React = opts.libs.react;
    const ReactDOM = opts.libs["react-dom"];
    const h = React.createElement;
    const routes = routesOf(files);

    const clientRefs = new WeakSet(); // components React renders itself: client modules, libraries, shims
    const fileOf = new WeakMap(); // function → the project file that exports it (for messages)
    const pass = { active: false, name: "", file: "" }; // the server pass, while a Server Component's code runs
    const state = { router: null, revalidate: false }; // the mounted app (Server Actions refresh it)

    const markClient = (mod) => {
      if (!mod || (typeof mod !== "object" && typeof mod !== "function")) return;
      for (const v of Object.values(mod)) if (typeof v === "function" || (v && typeof v === "object" && v.$$typeof)) clientRefs.add(v);
    };

    // Hooks in Server Components fail with a clear message, as in a real Next.js build
    function guard(name, fn) {
      const guarded = function () {
        if (pass.active) {
          const who = pass.name ? `"${pass.name}"${pass.file ? " in " + pass.file : ""}` : "This component";
          throw fatal("server-hook", `${name} only works in Client Components. ${who} is a Server Component (its file has no "use client" at the top). ` +
            `Add "use client" as the first line of ${pass.file || "the file"}, or move the interactive part into a small client component.`);
        }
        return fn.apply(this, arguments);
      };
      return guarded;
    }
    const guardedReact = Object.assign({}, React);
    for (const n of HOOKS) if (typeof React[n] === "function") guardedReact[n] = guard(n, React[n]);
    const guardedReactDOM = Object.assign({}, ReactDOM);
    for (const n of DOM_HOOKS) if (typeof ReactDOM[n] === "function") guardedReactDOM[n] = guard(n, ReactDOM[n]);

    // ---- Server Actions
    const actions = new WeakMap();
    const isAction = (fn) => !!(fn.$$rqAction || actions.has(fn) || /^[^{]*\{\s*(["'])use server\1/.test(Function.prototype.toString.call(fn)));
    function wrapAction(fn) {
      if (fn.$$rqAction) return fn;
      if (actions.has(fn)) return actions.get(fn);
      const action = async function (...args) {
        await new Promise((r) => setTimeout(r, opts.delay ? opts.delay() : 0)); // the round trip to the "server"
        try {
          return await fn.apply(this, args);
        } catch (e) {
          if (e && typeof e.digest === "string" && e.digest.startsWith(REDIRECT) && state.router) {
            state.router.push(e.digest.slice(REDIRECT.length + 1));
            return undefined;
          }
          throw e;
        } finally {
          // As in Next.js, the action's response carries the revalidated page: wait for its new server data,
          // so the update lands together with the end of the action (no flash of old data in useOptimistic)
          if (state.revalidate) {
            state.revalidate = false;
            if (state.router) await state.router.refresh();
          }
        }
      };
      action.$$rqAction = true;
      Object.defineProperty(action, "name", { value: fn.name });
      // removeItem.bind(null, id) is still a Server Action (Next.js passes the bound arguments along)
      action.bind = function (...bound) {
        const b = Function.prototype.bind.apply(action, bound);
        b.$$rqAction = true;
        return b;
      };
      actions.set(fn, action);
      return action;
    }

    // ---- next/* shims
    const RouterContext = React.createContext(null);
    const useRouterCtx = () => {
      const ctx = React.useContext(RouterContext);
      if (!ctx) throw new Error("next/navigation hooks only work inside the Next.js app");
      return ctx;
    };
    const navigation = {
      useRouter: guard("useRouter", () => useRouterCtx().router),
      usePathname: guard("usePathname", () => useRouterCtx().loc.pathname),
      useSearchParams: guard("useSearchParams", () => useRouterCtx().searchParams),
      useParams: guard("useParams", () => useRouterCtx().params),
      useSelectedLayoutSegment: guard("useSelectedLayoutSegment", () => useRouterCtx().loc.pathname.split("/").filter(Boolean)[0] ?? null),
      notFound() { throw controlError(NOT_FOUND, "NEXT_NOT_FOUND"); },
      redirect(url) { throw controlError(REDIRECT + ";" + url, "NEXT_REDIRECT"); },
      permanentRedirect(url) { throw controlError(REDIRECT + ";" + url, "NEXT_REDIRECT"); },
    };
    function hrefToString(href) {
      if (typeof href === "string") return href;
      if (!href) return "/";
      const q = href.query ? "?" + new URLSearchParams(href.query).toString() : "";
      return (href.pathname || "") + q + (href.hash ? "#" + href.hash : "");
    }
    function Link(props) {
      const { href, replace, scroll, prefetch, onClick, children, ...rest } = props;
      const ctx = React.useContext(RouterContext);
      const url = hrefToString(href);
      const external = /^[a-z]+:/i.test(url) || url.startsWith("//");
      return h("a", Object.assign({}, rest, {
        href: url,
        onClick(e) {
          if (onClick) onClick(e);
          if (e.defaultPrevented || external || !ctx || rest.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
          e.preventDefault();
          if (replace) ctx.router.replace(url);
          else ctx.router.push(url);
        },
      }), children);
    }
    function Image(props) {
      const { src, alt, width, height, fill, priority, quality, placeholder, blurDataURL, sizes, loader, unoptimized, style, ...rest } = props;
      if (alt === undefined) console.error(`Image with src "${typeof src === "object" ? src.src : src}" is missing the required "alt" property.`);
      const fillStyle = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : null;
      return h("img", Object.assign({}, rest, {
        src: typeof src === "object" && src ? src.src : src,
        alt,
        width: fill ? undefined : width,
        height: fill ? undefined : height,
        loading: priority ? "eager" : "lazy",
        style: Object.assign({}, fillStyle, style),
      }));
    }
    const font = (name) => (options) => ({
      className: "font-" + String(name).replace(/_/g, "-").toLowerCase(),
      style: { fontFamily: String(name).replace(/_/g, " ") },
      variable: (options && options.variable) || "",
    });
    const fontGoogle = new Proxy({}, { get: (_, name) => (typeof name === "string" && name !== "then" && name !== "__esModule" ? font(name) : undefined) });
    const nextCache = {
      revalidatePath() { state.revalidate = true; },
      revalidateTag() { state.revalidate = true; },
      unstable_noStore() {},
    };
    for (const c of [Link, Image]) clientRefs.add(c);
    const shims = {
      next: {},
      "next/link": { default: Link, __esModule: true },
      "next/navigation": navigation,
      "next/image": { default: Image, __esModule: true },
      "next/font/google": fontGoogle,
      "next/font/local": { default: font("local"), __esModule: true },
      "next/cache": nextCache,
    };

    // ---- modules
    const importMap = Object.assign({}, opts.libs, { react: guardedReact, "react-dom": guardedReactDOM }, shims);
    for (const [name, mod] of Object.entries(opts.libs)) if (!/^(react|react-dom|shopverse)$/.test(name)) markClient(mod);
    const req = runtime.createRequire(files, importMap, Sucrase, {
      onCss: opts.onCss,
      onModule(name, module, source) {
        const d = directive(source);
        const ex = module.exports;
        if (d === "server") {
          for (const [k, v] of Object.entries(ex)) if (typeof v === "function") ex[k] = wrapAction(v);
        }
        for (const v of Object.values(ex)) if (typeof v === "function" && !fileOf.has(v)) fileOf.set(v, name);
        if (d === "client") markClient(ex);
      },
    });
    const load = (file) => req("./" + file);
    const special = (dir, base) => EXTS.map((e) => dir + "/" + base + "." + e).find((f) => f in files) || null;

    // ---- the server pass: Server Components → host elements and Client Components
    const isElement = (v) => React.isValidElement(v);
    const keyed = (key, node) => (key == null ? node : isElement(node) ? React.cloneElement(node, { key }) : h(React.Fragment, { key }, node));
    // Rebuild an element with resolved props. Children go back as separate arguments, as JSX passes static
    // children: as one array, React would treat them as a list and warn about missing keys.
    function rebuild(node, props) {
      if (!("children" in props)) return React.cloneElement(node, props);
      const { children, ...rest } = props;
      return Array.isArray(children) ? React.cloneElement(node, rest, ...children) : React.cloneElement(node, rest, children);
    }
    function nameOf(type) {
      return (type && (type.displayName || type.name)) || "Component";
    }
    function boundaryError(where, prop) {
      return fatal("boundary", `Functions cannot be passed to Client Components unless they are Server Actions (marked with "use server"). ` +
        `<${where} ${prop}={function}> is rendered by a Server Component. Move the handler into a Client Component ("use client"), or make it a Server Action.`);
    }
    async function resolveProps(props, where, host) {
      const out = {};
      for (const [k, v] of Object.entries(props)) {
        if (k === "children") out[k] = await resolve(v);
        else if (typeof v === "function" && k !== "ref") {
          if (isAction(v)) out[k] = wrapAction(v);
          else if (!host && clientRefs.has(v)) out[k] = v; // a client component passed as a prop is fine
          else throw host && /^on[A-Z]/.test(k)
            ? fatal("boundary", `Event handlers cannot be passed to Client Component props: <${where} ${k}={function}> is rendered by a Server Component. ` +
                `Add "use client" to the file of the component that owns the handler.`)
            : boundaryError(where, k);
        } else if (isElement(v) || (Array.isArray(v) && v.some(isElement))) out[k] = await resolve(v);
        else out[k] = v;
      }
      return out;
    }
    async function resolve(node) {
      if (node == null || typeof node === "boolean" || typeof node === "string" || typeof node === "number") return node;
      if (Array.isArray(node)) return Promise.all(node.map(resolve));
      if (typeof node.then === "function") return resolve(await node);
      if (!isElement(node)) return node;
      const { type, key } = node;
      const props = node.props || {};
      if (typeof type === "string") {
        // A root layout renders <html> and <body>: the preview is already a page, so they become wrappers
        if (type === "head") return null;
        const resolved = await resolveProps(props, type, true);
        const kids = (c) => (Array.isArray(c) ? c : [c]);
        if (type === "html") return h(React.Fragment, { key }, ...kids(resolved.children));
        if (type === "body") {
          const { children, ...rest } = resolved;
          return h("div", Object.assign({ key, "data-next-body": "" }, rest), ...kids(children));
        }
        return rebuild(node, resolved);
      }
      if (type === React.Suspense) {
        // Streaming: the fallback shows while the children resolve
        const fallback = await resolve(props.fallback);
        const children = track(resolve(props.children));
        return h(React.Suspense, { key, fallback }, h(Await, { promise: children }));
      }
      if (typeof type !== "function" || clientRefs.has(type) || (type.prototype && type.prototype.isReactComponent)) {
        // A Client Component, a Fragment, a context provider…: React renders it; its element props are resolved
        return rebuild(node, await resolveProps(props, nameOf(type), false));
      }
      // A Server Component: run it now
      let out;
      pass.active = true;
      pass.name = nameOf(type);
      pass.file = fileOf.get(type) || "";
      try {
        out = type(props);
      } finally {
        pass.active = false;
      }
      if (out && typeof out.then === "function") out = await out;
      return keyed(key, await resolve(out));
    }

    // ---- helpers rendered by React
    const pending = new Set();
    function track(promise) {
      pending.add(promise);
      // Mark the outcome the way React reads it, so use() of a settled promise does not suspend again
      // (block bodies: returning `promise` itself would make the derived promise follow it and reject unhandled)
      promise.then(
        (value) => {
          Object.assign(promise, { status: "fulfilled", value });
        },
        (reason) => {
          Object.assign(promise, { status: "rejected", reason }); // shown by the error boundaries
        },
      );
      return promise;
    }
    function Await({ promise }) {
      return React.use(promise);
    }
    function Thrower({ error }) {
      throw error;
    }
    const OutletContext = React.createContext(null);
    function Outlet() {
      return React.useContext(OutletContext);
    }
    // error.jsx. reset() asks for fresh server data; the boundary forgets its error when that data (a new
    // generation) arrives, then renders the segment again.
    class ErrorBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null, gen: props.gen };
      }
      static getDerivedStateFromError(error) {
        return { error };
      }
      static getDerivedStateFromProps(props, st) {
        return props.gen !== st.gen ? { error: null, gen: props.gen } : null;
      }
      render() {
        const e = this.state.error;
        if (!e) return this.props.children;
        if (isControl(e) || isFatal(e)) throw e;
        return h(this.props.component, {
          error: e,
          reset: () => {
            if (state.router) state.router.refresh();
          },
        });
      }
    }
    class NotFoundBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
      }
      static getDerivedStateFromError(error) {
        return { error };
      }
      render() {
        const e = this.state.error;
        if (!e) return this.props.children;
        if (e.digest !== NOT_FOUND) throw e;
        return this.props.fallback;
      }
    }
    function DefaultNotFound() {
      return h("div", { style: { padding: "48px 16px", textAlign: "center", fontFamily: "system-ui, sans-serif" } },
        h("h1", { style: { fontSize: 24, margin: 0 } }, "404"),
        h("p", null, "This page could not be found."));
    }
    for (const c of [Await, Thrower, Outlet, ErrorBoundary, NotFoundBoundary, DefaultNotFound]) clientRefs.add(c);

    // ---- mount: one running app (the preview, or a test's renderRoute)
    function mount(initialPath, options = {}) {
      const caches = { page: new Map(), layout: new Map(), meta: new Map() };
      const cached = (map, key, make) => {
        if (!map.has(key)) map.set(key, track(Promise.resolve().then(make)));
        return map.get(key);
      };
      const parse = (url, base) => {
        const u = new URL(url, "http://sandbox" + (base || "/"));
        return { pathname: u.pathname, search: u.search };
      };
      const nav = { entries: [Object.assign(parse(initialPath || "/"), { gen: 0 })], index: 0, gen: 0 };
      let setLoc = null;
      let fatalError = null;
      const listeners = new Set();
      const current = () => nav.entries[nav.index];
      // Navigation is asynchronous, as in Next.js: the new route renders in a transition on the next tick (which
      // also keeps it out of a test's synchronous act() around the click, where a suspending render would stall)
      function go(loc) {
        const next = Object.assign({}, loc, { gen: nav.gen });
        setTimeout(() => {
          if (setLoc) React.startTransition(() => setLoc(next));
          for (const l of listeners) l(next);
        }, 0);
      }
      const router = {
        push(url) {
          nav.entries = nav.entries.slice(0, nav.index + 1).concat(parse(url, current().pathname));
          nav.index++;
          go(current());
        },
        replace(url) {
          nav.entries[nav.index] = parse(url, current().pathname);
          go(current());
        },
        back() {
          if (nav.index > 0) { nav.index--; go(current()); }
        },
        forward() {
          if (nav.index < nav.entries.length - 1) { nav.index++; go(current()); }
        },
        /** New server data for the same URL (client state stays). Resolves when that data is ready. */
        refresh() {
          nav.gen++;
          const before = new Set(pending);
          try {
            buildTree(Object.assign({}, current(), { gen: nav.gen })); // start the server pass now
          } catch {
            // shown when React renders the route
          }
          go(current());
          return Promise.allSettled([...pending].filter((p) => !before.has(p))).then(() => undefined);
        },
        prefetch() {},
        get pathname() { return current().pathname; },
        get search() { return current().search; },
        get canGoBack() { return nav.index > 0; },
        get canGoForward() { return nav.index < nav.entries.length - 1; },
        subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
      };
      state.router = router;

      function layoutElement(file, level, gen) {
        const promise = cached(caches.layout, gen + "|" + level.dir + "|" + level.url, () => {
          const Layout = load(file).default;
          if (typeof Layout !== "function") throw fatal("module", `${file} must export a layout component as default.`);
          return resolve(h(Layout, { params: thenable(level.params) }, h(Outlet)));
        });
        return h(Await, { promise });
      }
      function pageElement(match, loc) {
        const promise = cached(caches.page, loc.gen + "|" + loc.pathname + loc.search, () => {
          const Page = load(match.route.file).default;
          if (typeof Page !== "function") throw fatal("module", `${match.route.file} must export a page component as default.`);
          return resolve(h(Page, { params: thenable(match.params), searchParams: thenable(parseSearch(loc.search)) }));
        });
        return h(Await, { promise });
      }
      const component = (file) => {
        const C = load(file).default;
        if (typeof C !== "function") throw fatal("module", `${file} must export a component as default.`);
        return C;
      };

      function buildTree(loc) {
        const match = matchPath(routes, loc.pathname);
        const levels = match ? match.levels : [{ dir: "app", params: {}, url: "/" }];
        let content = match ? pageElement(match, loc) : h(Thrower, { error: controlError(NOT_FOUND, "NEXT_NOT_FOUND") });
        // From the page up: each folder wraps its children in not-found, loading and error boundaries, then its layout
        for (let k = levels.length - 1; k >= 0; k--) {
          const level = levels[k];
          const childKey = k === levels.length - 1 ? "page:" + loc.pathname : levels[k + 1].dir + "|" + levels[k + 1].url;
          let wrapped = content;
          const notFound = special(level.dir, "not-found");
          if (notFound || k === 0) wrapped = h(NotFoundBoundary, { fallback: h(notFound ? component(notFound) : DefaultNotFound) }, wrapped);
          const loading = special(level.dir, "loading");
          if (loading) wrapped = h(React.Suspense, { fallback: h(component(loading)) }, wrapped);
          const error = special(level.dir, "error");
          if (error) {
            if (directive(files[error]) !== "client") {
              throw fatal("module", `${error} must be a Client Component: add "use client" as its first line (error boundaries catch errors in the browser).`);
            }
            wrapped = h(ErrorBoundary, { component: component(error), gen: loc.gen }, wrapped);
          }
          wrapped = h(React.Fragment, { key: childKey }, wrapped); // a new child segment: new boundaries (shows its loading.jsx)
          const layout = special(level.dir, "layout");
          content = layout ? h(OutletContext.Provider, { value: wrapped }, layoutElement(layout, level, loc.gen)) : wrapped;
        }
        return { tree: content, match };
      }

      async function computeTitle(match, loc) {
        if (!match) return null;
        let title = null;
        let template = null;
        const files = match.levels.map((l) => special(l.dir, "layout")).filter(Boolean).concat(match.route.file);
        for (const file of files) {
          const mod = load(file);
          const props = { params: thenable(match.params), searchParams: thenable(parseSearch(loc.search)) };
          const meta = typeof mod.generateMetadata === "function" ? await mod.generateMetadata(props) : mod.metadata;
          const t = meta && meta.title;
          if (t == null) continue;
          if (typeof t === "string") title = template ? template.replace("%s", t) : t;
          else {
            if (t.absolute) title = t.absolute;
            else if (t.default) title = t.default;
            if (t.template) template = t.template;
          }
        }
        return title;
      }

      // The outermost boundary: redirects, and errors nothing else handled. It forgets its error when the URL
      // changes (not by remounting, which would throw away the layouts' state).
      class FatalBoundary extends React.Component {
        constructor(props) {
          super(props);
          this.state = { error: null, locKey: props.locKey };
        }
        static getDerivedStateFromError(error) {
          return { error };
        }
        static getDerivedStateFromProps(props, st) {
          return props.locKey !== st.locKey ? { error: null, locKey: props.locKey } : null;
        }
        componentDidCatch(error) {
          if (isControl(error) && error.digest.startsWith(REDIRECT)) {
            const url = error.digest.slice(REDIRECT.length + 1);
            setTimeout(() => router.replace(url), 0);
            return;
          }
          fatalError = error;
          if (options.onFatal) options.onFatal(error);
        }
        render() {
          const e = this.state.error;
          if (!e) return this.props.children;
          if (isControl(e) && e.digest.startsWith(REDIRECT)) return null;
          return h("div", { role: "alert", style: { margin: 16, padding: 12, borderRadius: 8, background: "#fef2f2", color: "#991b1b", font: "13px/1.5 system-ui, sans-serif", whiteSpace: "pre-wrap" } },
            h("b", { style: { display: "block", marginBottom: 4 } }, isFatal(e) ? "Error" : "Application error: an unhandled error (add an error.jsx to handle it)"),
            e.message);
        }
      }

      function UrlBar({ loc }) {
        const [text, setText] = React.useState(loc.pathname + loc.search);
        React.useEffect(() => setText(loc.pathname + loc.search), [loc]);
        const btn = { border: "1px solid #cbd5e1", background: "#fff", borderRadius: 6, width: 28, height: 26, cursor: "pointer", color: "#334155" };
        return h("form", {
          "data-rq-urlbar": "",
          onSubmit(e) {
            e.preventDefault();
            router.push(text.startsWith("/") ? text : "/" + text);
          },
          style: { display: "flex", gap: 4, padding: 6, background: "#f1f5f9", borderBottom: "1px solid #e2e8f0", position: "sticky", top: 0, zIndex: 2147483000, font: "13px system-ui, sans-serif" },
        },
        h("button", { type: "button", style: btn, onClick: router.back, disabled: !router.canGoBack, "aria-label": "Back" }, "←"),
        h("button", { type: "button", style: btn, onClick: router.forward, disabled: !router.canGoForward, "aria-label": "Forward" }, "→"),
        h("button", { type: "button", style: btn, onClick: router.refresh, "aria-label": "Refresh" }, "↻"),
        h("input", {
          value: text,
          onChange: (e) => setText(e.target.value),
          "aria-label": "Address",
          spellCheck: false,
          style: { flex: 1, border: "1px solid #cbd5e1", borderRadius: 6, padding: "3px 8px", font: "inherit", color: "#0f172a", background: "#fff" },
        }));
      }

      function NextRoot() {
        const [loc, set] = React.useState(current);
        setLoc = set;
        const { tree, match } = React.useMemo(() => {
          try {
            return buildTree(loc);
          } catch (error) {
            return { tree: h(Thrower, { error }), match: null }; // e.g. a loading.jsx that does not compile
          }
        }, [loc]);
        const ctx = React.useMemo(
          () => ({ router, loc, params: match ? match.params : {}, searchParams: new URLSearchParams(loc.search) }),
          [loc, match],
        );
        React.useEffect(() => {
          let live = true;
          cached(caches.meta, loc.gen + "|" + loc.pathname + loc.search, () => computeTitle(match, loc)).then(
            (title) => { if (live && title != null) document.title = title; },
            (e) => console.error("generateMetadata failed: " + e.message),
          );
          if (options.onNavigate) options.onNavigate(loc);
          return () => { live = false; };
        }, [loc, match]);
        return h(RouterContext.Provider, { value: ctx },
          options.urlBar ? h(UrlBar, { loc }) : null,
          h(FatalBoundary, { locKey: loc.pathname + loc.search + "|" + loc.gen }, tree));
      }

      return {
        element: h(NextRoot),
        router,
        get fatal() { return fatalError; },
        /** Waits until every server pass started so far has finished (renderRoute in tests). */
        async settle(act) {
          for (let round = 0; round < 25; round++) {
            const before = pending.size;
            const step = () => Promise.allSettled([...pending]).then(() => new Promise((r) => setTimeout(r, 0)));
            if (act) await act(step);
            else await step();
            if (pending.size === before) break;
          }
          if (fatalError) throw fatalError;
        },
      };
    }

    return { require: req, routes, mount, matchPath: (p) => matchPath(routes, p) };
  }

  const api = { isNextProject, project, directive, routesOf, matchPath };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.RQNext = api;
})(typeof window !== "undefined" ? window : globalThis);
