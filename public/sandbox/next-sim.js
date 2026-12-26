/* LevelUp UI Next.js simulator: the App Router experience inside the sandbox, without a server.
   Shared by the browser sandbox (sandbox.html) and tools/verify.mjs. See docs/NEXTJS-SIMULATOR.md.

   - files named page.jsx, layout.jsx (anywhere under app/), loading.jsx, error.jsx, not-found.jsx form the routes
   - Server Components (files without "use client") are called and awaited in a "server pass" before React
     renders; what reaches React is host elements and Client Components, like an RSC payload
   - route.js files answer fetch("/api/…"), proxy.js runs before every request, cookies() reads a simulated cookie jar
   - "use cache" functions are memoised by argument, with cacheTag / cacheLife / updateTag / revalidateTag
   - template.jsx, @slot folders (parallel routes) and (.)folder (intercepting routes) work like in the App Router
   - next/link, next/navigation, next/image, next/font, next/cache, next/headers and next/server are small shims
   - "use server" functions are Server Actions: an async call with the fake store's delay, then a refresh
     when they call revalidatePath                                                                         */
(function (root) {
  "use strict";

  const PAGE_RE = /^app\/(?:(.*)\/)?page\.(?:jsx|tsx|js|ts)$/;
  const ROUTE_RE = /^app\/(?:(.*)\/)?route\.(?:js|ts)$/;
  const EXTS = ["jsx", "tsx", "js", "ts"];
  const ORIGIN = "http://localhost:3000";
  const METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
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
    if (seg.startsWith("@")) return { slot: seg.slice(1) }; // a parallel route's folder: not part of the URL
    if (/^\([^.()][^()]*\)$/.test(seg)) return { group: seg };
    if ((m = /^\[\[\.\.\.([\w-]+)\]\]$/.exec(seg))) return { optionalCatchAll: m[1] };
    if ((m = /^\[\.\.\.([\w-]+)\]$/.exec(seg))) return { catchAll: m[1] };
    if ((m = /^\[([\w-]+)\]$/.exec(seg))) return { param: m[1] };
    return { static: seg };
  }

  /** Every page (or, with ROUTE_RE, every route handler) in the project, with the folders from app/ down to it. */
  function routesOf(files, re = PAGE_RE) {
    const routes = [];
    for (const file of Object.keys(files)) {
      const m = re.exec(file);
      if (!m) continue;
      const parts = (m[1] || "").split("/").filter(Boolean);
      const dirs = ["app"];
      for (const p of parts) dirs.push(dirs[dirs.length - 1] + "/" + p);
      const slotAt = parts.findIndex((p) => p.startsWith("@"));
      const interceptAt = parts.findIndex((p) => INTERCEPT.test(p));
      const route = { file, parts, kinds: parts.map(kindOf), dirs };
      // A page inside @slot fills that slot of the layout next to it; it is not a page of its own
      if (slotAt >= 0) route.slot = { name: parts[slotAt].slice(1), dir: dirs[slotAt + 1], owner: dirs[slotAt], level: slotAt + 1 };
      if (interceptAt >= 0) {
        route.intercepts = true;
        route.kinds = interceptedKinds(parts, interceptAt);
      }
      routes.push(route);
    }
    return routes;
  }

  // (.)photo, (..)photo, (..)(..)photo, (...)photo: this page also shows for a URL that belongs to another folder
  const INTERCEPT = /^(\(\.\)|(?:\(\.\.\))+|\(\.\.\.\))(.+)$/;
  /** The kinds of an intercepting route: groups stand in for skipped folders, so levels still line up with folders. */
  function interceptedKinds(parts, at) {
    const [, marker, seg] = INTERCEPT.exec(parts[at]);
    const kinds = parts.map((p, i) => (i === at ? kindOf(seg) : kindOf(p)));
    let up = marker === "(...)" ? Infinity : marker === "(.)" ? 0 : marker.length / 4;
    // go up one URL segment at a time: groups and slots do not count
    for (let i = at - 1; i >= 0 && up > 0; i--) {
      if (kinds[i].group || kinds[i].slot) continue;
      kinds[i] = { group: parts[i] };
      up--;
    }
    return kinds;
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
    const allRoutes = routesOf(files);
    const routes = allRoutes.filter((r) => !r.slot); // the pages a URL can open
    const slotRoutes = allRoutes.filter((r) => r.slot);
    const handlers = routesOf(files, ROUTE_RE); // app/**/route.js
    const proxyFile = EXTS.map((e) => "proxy." + e).find((f) => f in files) || null;

    const clientRefs = new WeakSet(); // components React renders itself: client modules, libraries, shims
    const fileOf = new WeakMap(); // function → the project file that exports it (for messages)
    const pass = { active: false, name: "", file: "" }; // the server pass, while a Server Component's code runs
    const state = {
      router: null, // the mounted app (Server Actions refresh it)
      revalidate: false,
      jar: opts.cookies || new Map(), // the browser's cookies: name → value
      headers: null, // request headers added by proxy.js
      writable: 0, // > 0 while a Server Action, a route handler or proxy.js runs: only they may set cookies
    };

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
        state.writable++;
        try {
          return await fn.apply(this, args);
        } catch (e) {
          if (e && typeof e.digest === "string" && e.digest.startsWith(REDIRECT) && state.router) {
            state.router.push(e.digest.slice(REDIRECT.length + 1));
            return undefined;
          }
          throw e;
        } finally {
          state.writable--;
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
    // ---- "use cache": results kept by function and arguments, until their lifetime ends or a tag is invalidated
    const PROFILES = { // seconds, as in Next.js
      default: { revalidate: 900, expire: Infinity }, seconds: { revalidate: 1, expire: 60 }, minutes: { revalidate: 60, expire: 3600 },
      hours: { revalidate: 3600, expire: 86400 }, days: { revalidate: 86400, expire: 604800 }, weeks: { revalidate: 604800, expire: 2592000 },
      max: { revalidate: 2592000, expire: 31536000 },
    };
    const cacheEntries = new Map(); // key → { promise, tags, life, time, stale, running }
    const cacheScopes = []; // the cached functions running now, innermost last
    const cacheIds = new WeakMap();
    let cacheId = 0;
    const isCached = (fn) => /^[^{]*\{\s*(["'])use cache\1/.test(Function.prototype.toString.call(fn));
    function wrapCached(fn) {
      if (fn.$$rqCached) return fn;
      cacheIds.set(fn, ++cacheId);
      function start(key, args) {
        const entry = { tags: new Set(), life: PROFILES.default, time: Date.now(), stale: false };
        cacheScopes.push(entry);
        let out;
        try {
          out = fn.apply(undefined, args);
        } catch (e) {
          out = Promise.reject(e);
        }
        entry.promise = Promise.resolve(out);
        const end = () => { cacheScopes.splice(cacheScopes.indexOf(entry), 1); };
        entry.promise.then(end, () => { end(); if (cacheEntries.get(key) === entry) cacheEntries.delete(key); }); // errors are not cached
        return entry;
      }
      const cachedFn = function (...args) {
        const key = cacheIds.get(fn) + "|" + JSON.stringify(args, (k, v) => (isElement(v) ? "[jsx]" : v));
        const hit = cacheEntries.get(key);
        const age = hit ? (Date.now() - hit.time) / 1000 : 0;
        if (hit && age < hit.life.expire) {
          if ((hit.stale || age >= hit.life.revalidate) && !hit.refreshing) {
            // stale-while-revalidate: this caller gets the old value, the next one the new value
            hit.refreshing = true;
            const next = start(key, args);
            next.promise.then(() => { if (cacheEntries.get(key) === hit) cacheEntries.set(key, next); }, () => { hit.refreshing = false; });
          }
          return hit.promise;
        }
        const entry = start(key, args);
        cacheEntries.set(key, entry);
        return entry.promise;
      };
      cachedFn.$$rqCached = true;
      Object.defineProperty(cachedFn, "name", { value: fn.name });
      return cachedFn;
    }
    const cacheScope = (api) => {
      const scope = cacheScopes[cacheScopes.length - 1];
      if (!scope) throw new Error(`${api}() can only be called inside a function with the "use cache" directive.`);
      return scope;
    };
    const tagged = (tag) => [...cacheEntries].filter(([, e]) => e.tags.has(tag));
    const nextCache = {
      revalidatePath() { cacheEntries.clear(); state.revalidate = true; },
      revalidateTag(tag) { for (const [, e] of tagged(tag)) e.stale = true; state.revalidate = true; },
      updateTag(tag) {
        if (!state.writable) throw new Error("updateTag can only be called from within a Server Action. In a Route Handler, use revalidateTag.");
        for (const [k] of tagged(tag)) cacheEntries.delete(k);
        state.revalidate = true;
      },
      refresh() { state.revalidate = true; },
      cacheTag(...tags) { const s = cacheScope("cacheTag"); for (const t of tags) s.tags.add(t); },
      cacheLife(profile) {
        const s = cacheScope("cacheLife");
        const life = typeof profile === "string" ? PROFILES[profile] : Object.assign({}, PROFILES.default, profile);
        if (!life) throw new Error(`Unknown cacheLife profile "${profile}". Use one of: ${Object.keys(PROFILES).join(", ")}.`);
        s.life = life;
      },
      unstable_noStore() {},
    };

    // ---- requests: cookies, headers, route handlers and proxy.js
    const requestOnly = (api) => {
      if (cacheScopes.length) throw new Error(`${api}() cannot be used inside "use cache": its result would be shared by every visitor. Read it outside and pass the value in as an argument.`);
    };
    /** The cookie API of cookies() and request.cookies / response.cookies. `write` gets every change. */
    const cookieApi = (read, write) => ({
      get: (name) => (read().has(name) ? { name, value: read().get(name) } : undefined),
      getAll: (name) => [...read()].filter(([k]) => name === undefined || k === name).map(([k, value]) => ({ name: k, value })),
      has: (name) => read().has(name),
      set(name, value, options) {
        if (name && typeof name === "object") { options = name; value = name.value; name = name.name; }
        const gone = options && (options.maxAge === 0 || (options.expires && new Date(options.expires) <= new Date()));
        write(name, gone ? undefined : String(value));
      },
      delete(name) { write(typeof name === "object" ? name.name : name, undefined); },
      toString: () => [...read()].map(([k, v]) => k + "=" + encodeURIComponent(v)).join("; "),
    });
    const setCookie = (name, value) => { if (value === undefined) state.jar.delete(name); else state.jar.set(name, value); };
    const nextHeaders = {
      async cookies() {
        requestOnly("cookies");
        return cookieApi(() => state.jar, (name, value) => {
          if (!state.writable) throw new Error("Cookies can only be modified in a Server Action or Route Handler. A Server Component can only read them.");
          setCookie(name, value);
          state.revalidate = true; // as in Next.js: the page is rendered again with the new cookies
        });
      },
      async headers() {
        requestOnly("headers");
        const h = new Headers({ host: "localhost:3000", "user-agent": "LevelUp UI simulator" });
        for (const [k, v] of state.headers || []) h.set(k, v);
        return h;
      },
    };
    /** A Request with Next.js's extras: nextUrl and cookies (browsers do not let a page set a Cookie header itself). */
    function nextRequest(url, init) {
      const request = new Request(url, init);
      const jar = new Map(state.jar);
      Object.defineProperty(request, "nextUrl", { value: Object.assign(new URL(url), { clone: () => new URL(url) }) });
      Object.defineProperty(request, "cookies", { value: cookieApi(() => jar, (k, v) => { if (v === undefined) jar.delete(k); else jar.set(k, v); }) });
      return request;
    }
    const HasResponse = typeof Response !== "undefined";
    const NextResponse = !HasResponse ? undefined : class NextResponse extends Response {
      constructor(body, init) {
        super(body, init);
        const set = (this.$$cookies = new Map());
        Object.defineProperty(this, "cookies", { value: cookieApi(() => new Map([...set].filter(([, v]) => v !== undefined)), (k, v) => { set.set(k, v); }) });
      }
      static json(data, init) {
        const headers = new Headers(init && init.headers);
        if (!headers.has("content-type")) headers.set("content-type", "application/json");
        return new NextResponse(JSON.stringify(data), Object.assign({}, init, { headers }));
      }
      static redirect(url, init) {
        const status = typeof init === "number" ? init : (init && init.status) || 307;
        return new NextResponse(null, { status, headers: { location: String(url) } });
      }
      static rewrite(url) { return new NextResponse(null, { headers: { "x-middleware-rewrite": String(url) } }); }
      static next(init) {
        const res = new NextResponse(null, { headers: Object.assign({ "x-middleware-next": "1" }, init && init.headers && Object.fromEntries(new Headers(init.headers))) });
        if (init && init.request && init.request.headers) res.$$requestHeaders = [...new Headers(init.request.headers)];
        return res;
      }
    };
    const nextServer = {
      NextResponse,
      NextRequest: typeof Request === "undefined" ? undefined : Request,
      after(work) { setTimeout(() => (typeof work === "function" ? work() : work), 0); },
      async connection() {},
    };
    const applyCookies = (res) => { if (res && res.$$cookies) for (const [k, v] of res.$$cookies) setCookie(k, v); };

    /** proxy.js's config.matcher: "/account/:path*", several of them, or { source }. Without one, every path matches. */
    function proxyMatches(matcher, pathname) {
      if (matcher === undefined) return true;
      return [].concat(matcher).some((m) => {
        const source = typeof m === "string" ? m : m.source;
        const re = source
          .replace(/\/:\w+\*/g, "(?:/.*)?")
          .replace(/\/:\w+\+/g, "/.+")
          .replace(/\/:\w+\?/g, "(?:/[^/]+)?")
          .replace(/\/:\w+/g, "/[^/]+");
        return new RegExp("^" + re + "/?$").test(pathname);
      });
    }
    /** Run proxy.js for a request. Returns { redirect }, { rewrite }, { response } or {} (go on). */
    async function runProxy(url, init) {
      state.headers = null;
      if (!proxyFile) return {};
      const mod = req("./" + proxyFile);
      const fn = mod.proxy || mod.default;
      if (typeof fn !== "function") throw fatal("module", `${proxyFile} must export a function named "proxy" (or a default function).`);
      const u = new URL(url, ORIGIN);
      if (!proxyMatches(mod.config && mod.config.matcher, u.pathname)) return {};
      const res = await fn(nextRequest(u.href, init), { waitUntil() {} });
      if (!res) return {};
      applyCookies(res);
      const local = (to) => { const t = new URL(to, ORIGIN); return t.origin === ORIGIN ? t.pathname + t.search : to; };
      if (res.headers.get("location")) return { redirect: local(res.headers.get("location")) };
      if (res.headers.get("x-middleware-rewrite")) return { rewrite: local(res.headers.get("x-middleware-rewrite")) };
      if (res.$$requestHeaders) state.headers = res.$$requestHeaders;
      if (res.headers.get("x-middleware-next")) return {};
      return { response: res };
    }
    /** fetch() as the project's code sees it: a path of this site runs its route handler, anything else is a real request. */
    async function simFetch(input, init) {
      const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const u = new URL(raw, ORIGIN);
      if (u.origin !== ORIGIN) return fetch(input, init);
      await new Promise((r) => setTimeout(r, opts.delay ? opts.delay() : 0)); // the network
      const proxied = await runProxy(u.href, init);
      if (proxied.response) return proxied.response;
      if (proxied.redirect) return simFetch(proxied.redirect, { headers: init && init.headers });
      const target = proxied.rewrite ? new URL(proxied.rewrite, ORIGIN) : u;
      const match = matchPath(handlers, target.pathname);
      if (!match) return new Response("Not Found", { status: 404 });
      const mod = req("./" + match.route.file);
      const method = String((init && init.method) || "GET").toUpperCase();
      const handler = mod[method] || (method === "HEAD" && mod.GET);
      if (typeof handler !== "function") {
        return new Response(null, { status: 405, headers: { allow: METHODS.filter((m) => mod[m]).join(", ") } });
      }
      state.writable++;
      try {
        const res = await handler(nextRequest(target.href, init), { params: thenable(match.params) });
        if (!(res instanceof Response)) throw new Error(`No response is returned from the route handler ${match.route.file}. Return a Response, for example Response.json(data).`);
        applyCookies(res);
        return res;
      } catch (e) {
        if (isControl(e)) return e.digest === NOT_FOUND ? new Response("Not Found", { status: 404 }) : simFetch(e.digest.slice(REDIRECT.length + 1));
        console.error(`${method} ${target.pathname}: ${e.message}`);
        return new Response("Internal Server Error", { status: 500 });
      } finally {
        state.writable--;
        state.revalidate = false; // a route handler does not re-render the page; the caller decides what to do
      }
    }
    for (const c of [Link, Image]) clientRefs.add(c);
    const shims = {
      next: {},
      "next/link": { default: Link, __esModule: true },
      "next/navigation": navigation,
      "next/image": { default: Image, __esModule: true },
      "next/font/google": fontGoogle,
      "next/font/local": { default: font("local"), __esModule: true },
      "next/cache": nextCache,
      "next/headers": nextHeaders,
      "next/server": nextServer,
      "server-only": {},
    };

    // ---- modules
    const importMap = Object.assign({}, opts.libs, { react: guardedReact, "react-dom": guardedReactDOM }, shims);
    for (const [name, mod] of Object.entries(opts.libs)) if (!/^(react|react-dom|shopverse)$/.test(name)) markClient(mod);
    const req = runtime.createRequire(files, importMap, Sucrase, {
      onCss: opts.onCss,
      globals: { fetch: simFetch },
      onModule(name, module, source) {
        const d = directive(source);
        const ex = module.exports;
        const serverOnly = d === "client" && /\bfrom\s*["'](next\/headers|server-only)["']|import\s*["']server-only["']/.exec(source);
        if (serverOnly) {
          throw fatal("module", `${name} is a Client Component ("use client"), but it imports "${serverOnly[1] || "server-only"}", which only works on the server. Read the value in a Server Component and pass it down as a prop.`);
        }
        const cacheFile = /^(?:\s|\/\/[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)*(["'])use cache\1/.test(source);
        for (const [k, v] of Object.entries(ex)) if (typeof v === "function" && (cacheFile || isCached(v))) ex[k] = wrapCached(v);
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
    /** Where a layout's children, or one of its @slots, go. */
    function Outlet({ name = "children" }) {
      return React.useContext(OutletContext)[name] ?? null;
    }
    // error.jsx. retry() asks for fresh server data; the boundary forgets its error when that data (a new
    // generation) arrives, then renders the segment again. reset(), the older name, does the same here.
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
        const retry = () => {
          if (state.router) state.router.refresh();
        };
        return h(this.props.component, { error: e, retry, reset: retry });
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
      /**
       * A history entry. `slots`: the URL each parallel route shows (a slot that does not match the new URL keeps its
       * page on a client navigation; after a full load it shows default.jsx). `main`: the URL `children` shows, which
       * stays behind when an intercepting route takes the navigation.
       */
      function entryFor(url, from) {
        const loc = parse(url, from && from.pathname);
        loc.main = loc.pathname;
        loc.mainSearch = loc.search;
        loc.slots = {};
        if (from) {
          const here = matchPath(routes, from.main);
          for (const r of new Set(slotRoutes.map((x) => x.slot.dir))) if (from.slots[r]) loc.slots[r] = from.slots[r];
          for (const r of slotRoutes) {
            if (!r.intercepts || !here || !here.route.dirs.includes(r.slot.owner)) continue;
            if (!matchPath([r], loc.pathname)) continue;
            loc.main = from.main;
            loc.mainSearch = from.mainSearch;
            loc.slots[r.slot.dir] = { pathname: loc.pathname, search: loc.search, soft: true };
          }
        }
        for (const r of slotRoutes) {
          if (r.intercepts || loc.main !== loc.pathname || !matchPath([r], loc.pathname)) continue;
          loc.slots[r.slot.dir] = { pathname: loc.pathname, search: loc.search };
        }
        return loc;
      }
      const nav = { entries: [Object.assign(entryFor(initialPath || "/"), { gen: 0 })], index: 0, gen: 0 };
      let setLoc = null;
      let fatalError = null;
      const listeners = new Set();
      const current = () => nav.entries[nav.index];
      /** proxy.js decides first, as on a real server: follow its redirects, remember its rewrite. */
      async function throughProxy() {
        for (let hops = 0; proxyFile; hops++) {
          const loc = current();
          const out = await runProxy(loc.pathname + loc.search);
          loc.rewrite = out.rewrite;
          if (!out.redirect) return;
          if (hops >= 10) throw fatal("module", `Too many redirects: ${proxyFile} keeps redirecting ${loc.pathname}. Exclude the page it redirects to with config.matcher.`);
          nav.entries[nav.index] = entryFor(out.redirect);
        }
      }
      // Navigation is asynchronous, as in Next.js: the new route renders in a transition on the next tick (which
      // also keeps it out of a test's synchronous act() around the click, where a suspending render would stall)
      function go(loc) {
        const show = (to, error) => {
          const next = Object.assign({}, to, { gen: nav.gen, error });
          if (setLoc) React.startTransition(() => setLoc(next));
          for (const l of listeners) l(next);
        };
        if (proxyFile) track(throughProxy()).then(() => show(current()), (e) => show(current(), e));
        else setTimeout(() => show(loc), 0);
      }
      const router = {
        push(url) {
          nav.entries = nav.entries.slice(0, nav.index + 1).concat(entryFor(url, current()));
          nav.index++;
          go(current());
        },
        replace(url) {
          nav.entries[nav.index] = entryFor(url, current());
          go(current());
        },
        /** A full page load, as when typing an address: parallel and intercepting routes start afresh. */
        load(url) {
          nav.entries = nav.entries.slice(0, nav.index + 1).concat(entryFor(parse(url, current().pathname).pathname + parse(url).search));
          nav.index++;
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
          const slots = {};
          for (const name of slotNames(level.dir)) slots[name] = h(Outlet, { name });
          return resolve(h(Layout, Object.assign({ params: thenable(level.params) }, slots), h(Outlet)));
        });
        return h(Await, { promise });
      }
      function templateElement(file, childKey, gen) {
        const promise = cached(caches.layout, gen + "|" + file + "|" + childKey, () => {
          const Template = load(file).default;
          if (typeof Template !== "function") throw fatal("module", `${file} must export a template component as default.`);
          return resolve(h(Template, null, h(Outlet)));
        });
        return h(Await, { promise });
      }
      const slotNames = (dir) => [...new Set(slotRoutes.filter((r) => r.slot.owner === dir).map((r) => r.slot.name))]
        .concat(Object.keys(files).flatMap((f) => { // a slot may have only a default.jsx
          const m = /^(.*)\/@([\w-]+)\/default\.[jt]sx?$/.exec(f);
          return m && m[1] === dir ? [m[2]] : [];
        }))
        .filter((n, i, all) => all.indexOf(n) === i);
      /** What an @slot shows: its page for the slot's URL, else its default.jsx. */
      function slotElement(dir, name, loc) {
        const slotDir = dir + "/@" + name;
        const at = loc.slots[slotDir];
        const match = at && matchPath(slotRoutes.filter((r) => r.slot.dir === slotDir && !!r.intercepts === !!at.soft), at.pathname);
        if (match) return buildLevels(match, { pathname: at.pathname, search: at.search, gen: loc.gen, slots: loc.slots }, match.route.slot.level);
        const fallback = special(slotDir, "default");
        if (!fallback) {
          return h(Thrower, { error: fatal("module", `The parallel route @${name} has no page for ${loc.pathname}. Add ${slotDir}/default.jsx (it may return null) for the URLs the slot does not cover.`) });
        }
        return h(Await, { promise: cached(caches.page, loc.gen + "|" + fallback, () => resolve(h(component(fallback)))) });
      }
      function pageElement(match, loc) {
        const promise = cached(caches.page, loc.gen + "|" + match.route.file + "|" + loc.pathname + loc.search, () => {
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
        if (loc.error) throw loc.error; // proxy.js failed
        const shown = parse(loc.rewrite || loc.main + loc.mainSearch);
        const match = matchPath(routes, shown.pathname);
        return { tree: buildLevels(match, Object.assign({}, loc, shown), 0), match };
      }
      /** The element for a matched route, from the folder at `top` down to its page. */
      function buildLevels(match, loc, top) {
        const levels = match ? match.levels : [{ dir: "app", params: {}, url: "/" }];
        let content = match ? pageElement(match, loc) : h(Thrower, { error: controlError(NOT_FOUND, "NEXT_NOT_FOUND") });
        // From the page up: each folder wraps its children in not-found, loading and error boundaries, its template, then its layout
        for (let k = levels.length - 1; k >= top; k--) {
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
          const template = special(level.dir, "template");
          // a new child segment: a new template (state inside it resets) and new boundaries (shows its loading.jsx)
          wrapped = template
            ? h(OutletContext.Provider, { key: childKey, value: { children: wrapped } }, templateElement(template, childKey, loc.gen))
            : h(React.Fragment, { key: childKey }, wrapped);
          const layout = special(level.dir, "layout");
          if (!layout) { content = wrapped; continue; }
          const outlets = { children: wrapped };
          for (const name of slotNames(level.dir)) outlets[name] = slotElement(level.dir, name, loc);
          content = h(OutletContext.Provider, { value: outlets }, layoutElement(layout, level, loc.gen));
        }
        return content;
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
            router.load(text.startsWith("/") ? text : "/" + text);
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

      // The first request goes through proxy.js too: nothing shows until it has answered
      const firstPass = proxyFile ? track(throughProxy()) : null;
      function NextRoot() {
        const [loc, set] = React.useState(() => (firstPass ? null : current()));
        setLoc = set;
        React.useEffect(() => {
          if (firstPass) firstPass.then(() => set((l) => l || Object.assign({}, current())), (error) => set((l) => l || Object.assign({}, current(), { error })));
        }, []);
        return loc ? h(NextRoute, { loc }) : null;
      }
      function NextRoute({ loc }) {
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

    return {
      require: req,
      routes,
      mount,
      matchPath: (p) => matchPath(routes, p),
      fetch: simFetch,
      cookies: state.jar,
      /** A fresh visitor on a freshly started server (between tests): no cookies, nothing cached. */
      reset() {
        state.jar.clear();
        state.headers = null;
        state.revalidate = false;
        cacheEntries.clear();
        cacheScopes.length = 0;
      },
    };
  }

  const api = { isNextProject, isControl, project, directive, routesOf, matchPath };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.RQNext = api;
})(typeof window !== "undefined" ? window : globalThis);
