/* LevelUp UI runtime: shared by the browser sandbox (app/sandbox.html) and tools/verify.mjs.
   - compiles JSX / TypeScript with Sucrase
   - a tiny module system so files can import each other, React, "shopverse" and the world's libraries
   - the fake "shopverse" store API used by data-fetching challenges
   - a test runner with an expect() that understands DOM elements                       */
(function (root) {
  "use strict";

  // ------------------------------------------------------------------ compile
  function compile(code, filename, Sucrase) {
    const transforms = ["jsx", "imports"];
    if (/\.tsx?$/.test(filename)) transforms.push("typescript");
    try {
      return Sucrase.transform(code, { transforms, jsxRuntime: "automatic", production: true, filePath: filename }).code;
    } catch (e) {
      const err = new Error(`${filename}: ${e.message}`);
      err.kind = "compile";
      throw err;
    }
  }

  // ------------------------------------------------------------- module system
  const EXT = ["", ".jsx", ".tsx", ".js", ".ts", "/index.jsx", "/index.tsx", "/index.js", "/index.ts"];
  // The libraries named in "Cannot find module": everything importable except JSX's internal runtimes.
  const libraryList = (libs) => Object.keys(libs).filter((k) => !/\/jsx(-dev)?-runtime$/.test(k)).join(", ");
  /** "a/./b/../c" → "a/c" (paths of the virtual file system have no leading slash). */
  function normalize(path) {
    const out = [];
    for (const part of path.split("/")) {
      if (part === "" || part === ".") continue;
      if (part === "..") out.pop();
      else out.push(part);
    }
    return out.join("/");
  }
  const dirOf = (name) => name.split("/").slice(0, -1).join("/");
  /**
   * The module system. Files can live in folders (components/ui/button.jsx, app/products/[id]/page.jsx):
   * "./x" and "../x" resolve from the importing file, "@/x" from the project root (like shadcn and Next.js),
   * and a bare name that is not a library is looked up from the root.
   * libs: import path -> module. React's, "shopverse", and the optional libraries the world declares (its `libs`).
   * options.onModule(name, module, source): called after a file ran; may replace module.exports.
   * options.onCss(name, source): called when a .css file of the project is imported.
   * options.globals: names the files see instead of the real globals (the Next.js simulator's fetch).
   */
  function createRequire(files, libs, Sucrase, options = {}) {
    const cache = {};
    const names = Object.keys(files);
    function resolve(spec, dir) {
      let base;
      if (spec.startsWith("@/")) base = normalize(spec.slice(2));
      else if (spec === "." || spec === ".." || spec.startsWith("./") || spec.startsWith("../")) base = normalize((dir ? dir + "/" : "") + spec);
      else base = normalize(spec);
      for (const e of EXT) if (names.includes(base + e)) return base + e;
      return null;
    }
    function requireFrom(dir) {
      return function req(spec) {
        if (Object.prototype.hasOwnProperty.call(libs, spec)) return libs[spec];
        const name = resolve(spec, dir);
        if (/\.css$/.test(spec)) {
          if (name && options.onCss) options.onCss(name, files[name]);
          return {};
        }
        if (!name) {
          const err = new Error(`Cannot find module '${spec}'. Files you can import: ${names.map((n) => "./" + n.replace(/\.[jt]sx?$/, "")).join(", ")}; libraries: ${libraryList(libs)}.`);
          err.kind = "module";
          throw err;
        }
        if (cache[name]) return cache[name].exports;
        const module = { exports: {} };
        cache[name] = module;
        const js = compile(files[name], name, Sucrase);
        const args = [requireFrom(dirOf(name)), module, module.exports];
        // eslint-disable-next-line no-new-func
        if (!options.globals) new Function("require", "module", "exports", js + "\n//# sourceURL=" + name)(...args);
        // an inner function, so a file may still declare a variable with one of those names
        // eslint-disable-next-line no-new-func
        else new Function("require", "module", "exports", ...Object.keys(options.globals), "(function () {" + js + "\n})();\n//# sourceURL=" + name)(...args, ...Object.values(options.globals));
        if (options.onModule) options.onModule(name, module, files[name]);
        return module.exports;
      };
    }
    return requireFrom("");
  }

  /**
   * A library bundled with only some of its exports (libraries.json "pick", e.g. a set of lucide-react icons).
   * Using any other export fails with a clear message instead of an "Element type is invalid" from React.
   */
  function pickExports(mod, picked, libName) {
    const out = {};
    for (const n of picked) out[n] = mod[n];
    return new Proxy(out, {
      get(target, prop) {
        if (typeof prop === "string" && !(prop in target) && /^[A-Z]/.test(prop)) {
          throw new Error(`"${prop}" is not available from ${libName} in the sandbox. Available: ${picked.join(", ")}.`);
        }
        return target[prop];
      },
    });
  }

  // ----------------------------------------------------------- fake store API
  function createShopverse() {
    const C = ["Phones", "Laptops", "Audio", "Accessories", "Home", "Fashion", "Books", "Sports"];
    const P = [
      [1, "Nova X1 Smartphone", "Phones", "Nova", 699, 4.6, 214, 42, "sky"],
      [2, "Nova X1 Pro", "Phones", "Nova", 999, 4.7, 98, 12, "indigo"],
      [3, "Pixelite 8", "Phones", "Pixelite", 549, 4.2, 131, 0, "violet"],
      [4, "AeroBook 14", "Laptops", "Aero", 1199, 4.5, 77, 9, "slate"],
      [5, "AeroBook 16 Pro", "Laptops", "Aero", 1899, 4.8, 41, 4, "zinc"],
      [6, "StudentBook 13", "Laptops", "Learnly", 449, 3.9, 160, 55, "teal"],
      [7, "BassPro Headphones", "Audio", "SoundWave", 149, 4.4, 302, 80, "rose"],
      [8, "AirBuds Wireless", "Audio", "SoundWave", 99, 4.1, 540, 130, "cyan"],
      [9, "StudioMax Speakers", "Audio", "SoundWave", 329, 4.6, 66, 7, "amber"],
      [10, "Pocket Speaker", "Audio", "Boomie", 39, 3.8, 210, 0, "lime"],
      [11, "Mechanical Keyboard", "Accessories", "Clicky", 89, 4.5, 188, 64, "emerald"],
      [12, "Wireless Mouse", "Accessories", "Clicky", 29, 4.0, 390, 210, "blue"],
      [13, "65W Fast Charger", "Accessories", "ChargeIt", 39, 4.3, 275, 150, "orange"],
      [14, "Laptop Sleeve 14in", "Accessories", "Carrio", 25, 4.1, 95, 33, "stone"],
      [15, "Espresso Machine", "Home", "BrewMaster", 399, 4.7, 59, 6, "red"],
      [16, "Air Fryer 5L", "Home", "KitchenPro", 129, 4.2, 233, 41, "yellow"],
      [17, "Standing Desk", "Home", "Nordic", 499, 4.4, 47, 3, "neutral"],
      [18, "Ergo Office Chair", "Home", "Nordic", 319, 4.3, 88, 15, "gray"],
      [19, "Winter Jacket", "Fashion", "NorthPeak", 149, 4.5, 120, 28, "indigo"],
      [20, "Running Shoes", "Fashion", "Sprintz", 119, 4.6, 260, 70, "fuchsia"],
      [21, "Summer Dress", "Fashion", "Bloom", 49, 4.0, 85, 0, "pink"],
      [22, "SQL for Beginners", "Books", "Digital Shelf", 9.99, 4.9, 512, 999, "green"],
      [23, "The Art of Cooking", "Books", "PageTurner", 29, 4.4, 73, 40, "orange"],
      [24, "Yoga Mat", "Sports", "FitGear", 29, 4.2, 140, 90, "purple"],
    ];
    const products = P.map(([id, name, category, brand, price, rating, reviewCount, stock, color]) =>
      ({ id, name, category, brand, price, rating, reviewCount, stock, color, description: `${brand} ${name.toLowerCase()} from our ${category.toLowerCase()} range.` }));
    const customers = [
      { id: 1, name: "Aarav Sharma", email: "aarav@example.com", city: "Mumbai", tier: "Gold" },
      { id: 2, name: "Emma Johansson", email: "emma@example.com", city: "Stockholm", tier: "Silver" },
      { id: 3, name: "Liam Smith", email: "liam@example.com", city: "Austin", tier: "Bronze" },
      { id: 4, name: "Priya Reddy", email: "priya@example.com", city: "Bengaluru", tier: "Platinum" },
      { id: 5, name: "Felix Müller", email: "felix@example.com", city: "Berlin", tier: null },
    ];
    const orders = [
      { id: 1001, customerId: 1, date: "2025-11-28", status: "delivered", total: 798 },
      { id: 1002, customerId: 2, date: "2025-11-29", status: "shipped", total: 149 },
      { id: 1003, customerId: 1, date: "2025-12-01", status: "processing", total: 1199 },
      { id: 1004, customerId: 4, date: "2025-12-02", status: "cancelled", total: 89 },
      { id: 1005, customerId: 3, date: "2025-12-03", status: "delivered", total: 428 },
      { id: 1006, customerId: 5, date: "2025-12-04", status: "returned", total: 329 },
    ];
    const reviews = [
      { id: 1, productId: 1, author: "Aarav", rating: 5, text: "Best phone I have owned." },
      { id: 2, productId: 1, author: "Emma", rating: 4, text: "Great camera, average battery." },
      { id: 3, productId: 7, author: "Liam", rating: 5, text: "Deep bass, comfy fit." },
      { id: 4, productId: 7, author: "Priya", rating: 3, text: "Good but a bit heavy." },
      { id: 5, productId: 4, author: "Felix", rating: 5, text: "Fast and light." },
    ];

    // placed / reviews: what placeOrder and addReview added (the sample data above never changes)
    const state = { delay: 600, fail: null, calls: [], placed: [], reviews: [] };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    async function call(name, args, produce) {
      state.calls.push({ name, args });
      await sleep(state.delay);
      if (state.fail) { const msg = state.fail; state.fail = null; throw new Error(msg); }
      return JSON.parse(JSON.stringify(produce()));
    }
    const api = {
      products, categories: C, customers, orders, reviews,
      formatPrice: (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      fetchProducts: (opts = {}) => call("fetchProducts", opts, () => {
        let list = products;
        if (opts.category) list = list.filter((p) => p.category === opts.category);
        if (opts.search) list = list.filter((p) => p.name.toLowerCase().includes(String(opts.search).toLowerCase()));
        if (opts.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price || a.id - b.id);
        if (opts.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price || a.id - b.id);
        if (opts.sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating || a.id - b.id);
        const pageSize = opts.pageSize || list.length || 1, page = opts.page || 1;
        return { items: list.slice((page - 1) * pageSize, page * pageSize), total: list.length, page, pageSize };
      }),
      fetchProduct: (id) => call("fetchProduct", [id], () => {
        const p = products.find((x) => x.id === Number(id));
        if (!p) throw new Error(`Product ${id} not found`);
        return p;
      }),
      searchProducts: (q) => call("searchProducts", [q], () =>
        q ? products.filter((p) => p.name.toLowerCase().includes(String(q).toLowerCase())) : []),
      fetchReviews: (productId) => call("fetchReviews", [productId], () => reviews.concat(state.reviews).filter((r) => r.productId === Number(productId))),
      fetchCategories: () => call("fetchCategories", [], () => C),
      placeOrder: (items) => call("placeOrder", [items], () => {
        if (!items || !items.length) throw new Error("Your cart is empty");
        const total = items.reduce((s, it) => s + (products.find((p) => p.id === it.id)?.price || 0) * (it.qty || 1), 0);
        const order = { orderId: 2000 + state.calls.length, total: Math.round(total * 100) / 100 };
        state.placed.push({ id: order.orderId, customerId: 1, date: "2025-12-05", status: "processing", total: order.total });
        return order;
      }),
      // The signed-in customer's orders, newest first, including the ones placed with placeOrder.
      fetchOrders: () => call("fetchOrders", [], () => [...state.placed].reverse().concat(orders.filter((o) => o.customerId === 1).reverse())),
      addReview: (productId, review = {}) => call("addReview", [productId, review], () => {
        if (!products.some((p) => p.id === Number(productId))) throw new Error(`Product ${productId} not found`);
        if (!review.text || !String(review.text).trim()) throw new Error("Write a few words first");
        const rating = Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5)));
        const added = { id: 100 + state.reviews.length, productId: Number(productId), author: review.author || "Anonymous", rating, text: String(review.text).trim() };
        state.reviews.push(added);
        return added;
      }),
      login: (email, password) => call("login", [email], () => {
        const c = customers.find((x) => x.email === email);
        if (!c || password !== "secret") throw new Error("Wrong email or password");
        return { id: c.id, name: c.name, email: c.email };
      }),
    };
    // controls for tests (not part of the store API learners use)
    const control = {
      setDelay: (ms) => { state.delay = ms; },
      delay: () => state.delay,
      failNext: (msg = "Network error") => { state.fail = msg; },
      calls: (name) => state.calls.filter((c) => !name || c.name === name),
      reset: (delay) => { state.fail = null; state.calls.length = 0; state.placed.length = 0; state.reviews.length = 0; if (delay !== undefined) state.delay = delay; },
    };
    return { api, control };
  }

  // ------------------------------------------------------------------- expect
  const fmt = (v) => {
    if (v && v.nodeType === 1) return `<${v.tagName.toLowerCase()}>${v.textContent ? ' "' + v.textContent.slice(0, 40) + '"' : ""}`;
    if (typeof v === "function") return v._isMock ? "mock function" : "function";
    try { return JSON.stringify(v); } catch { return String(v); }
  };
  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => deepEqual(a[k], b[k]));
  }
  const norm = (s) => String(s).replace(/\s+/g, " ").trim();
  const isEl = (v) => v && v.nodeType === 1;
  function needEl(v, name) { if (!isEl(v)) throw new Error(`${name}() needs a DOM element, got ${fmt(v)}`); }

  function makeExpect(doc) {
    function expect(actual) {
      const run = (neg) => {
        const m = {};
        const check = (pass, msg) => { if (!!pass === neg) throw new Error((neg ? "Expected NOT: " : "Expected: ") + msg); };
        m.toBe = (e) => check(Object.is(actual, e), `${fmt(actual)} to be ${fmt(e)}`);
        m.toEqual = (e) => check(deepEqual(actual, e), `${fmt(actual)} to equal ${fmt(e)}`);
        m.toBeTruthy = () => check(!!actual, `${fmt(actual)} to be truthy`);
        m.toBeFalsy = () => check(!actual, `${fmt(actual)} to be falsy`);
        m.toBeNull = () => check(actual === null, `${fmt(actual)} to be null`);
        m.toBeDefined = () => check(actual !== undefined, `value to be defined`);
        m.toBeUndefined = () => check(actual === undefined, `${fmt(actual)} to be undefined`);
        m.toBeGreaterThan = (n) => check(actual > n, `${fmt(actual)} to be greater than ${n}`);
        m.toBeGreaterThanOrEqual = (n) => check(actual >= n, `${fmt(actual)} to be at least ${n}`);
        m.toBeLessThan = (n) => check(actual < n, `${fmt(actual)} to be less than ${n}`);
        m.toBeLessThanOrEqual = (n) => check(actual <= n, `${fmt(actual)} to be at most ${n}`);
        m.toHaveLength = (n) => check(actual != null && actual.length === n, `length ${actual == null ? "?" : actual.length} to be ${n}`);
        m.toContain = (x) => check(actual != null && actual.includes(x), `${fmt(actual)} to contain ${fmt(x)}`);
        m.toMatch = (re) => check(typeof actual === "string" && (re instanceof RegExp ? re.test(actual) : actual.includes(re)), `${fmt(actual)} to match ${re}`);
        m.toThrow = (match) => {
          let error = null;
          try { actual(); } catch (e) { error = e || new Error(String(e)); }
          const text = error ? String(error.message || error) : "";
          check(!!error && (match === undefined || (match instanceof RegExp ? match.test(text) : text.includes(match))), `function to throw${match === undefined ? "" : " " + match}${error ? ` (threw "${text}")` : ""}`);
        };
        m.toBeInstanceOf = (C) => check(actual instanceof C, `${fmt(actual)} to be an instance of ${C && C.name}`);
        // DOM matchers
        m.toBeInTheDocument = () => check(isEl(actual) && doc.body.contains(actual), `element to be on the page`);
        m.toHaveTextContent = (t) => {
          needEl(actual, "toHaveTextContent");
          const txt = norm(actual.textContent);
          check(t instanceof RegExp ? t.test(txt) : txt.includes(norm(t)), `text "${txt.slice(0, 120)}" to contain ${t instanceof RegExp ? t : '"' + t + '"'}`);
        };
        m.toHaveClass = (...cls) => {
          needEl(actual, "toHaveClass");
          const list = cls.flatMap((c) => String(c).split(/\s+/)).filter(Boolean);
          check(list.every((c) => actual.classList.contains(c)), `class="${actual.className}" to include ${list.join(" ")}`);
        };
        m.toHaveValue = (v) => { needEl(actual, "toHaveValue"); const val = actual.type === "number" ? (actual.value === "" ? null : Number(actual.value)) : actual.value; check(val === v, `value ${fmt(val)} to be ${fmt(v)}`); };
        m.toBeChecked = () => { needEl(actual, "toBeChecked"); check(!!actual.checked || actual.getAttribute("aria-checked") === "true", `element to be checked`); };
        m.toBeDisabled = () => { needEl(actual, "toBeDisabled"); check(actual.disabled === true || actual.getAttribute("aria-disabled") === "true" || !!actual.closest("fieldset[disabled]"), `element to be disabled`); };
        m.toBeEnabled = () => { needEl(actual, "toBeEnabled"); check(!(actual.disabled === true || actual.getAttribute("aria-disabled") === "true"), `element to be enabled`); };
        m.toHaveAttribute = (name, value) => {
          needEl(actual, "toHaveAttribute");
          const has = actual.hasAttribute(name);
          check(value === undefined ? has : has && actual.getAttribute(name) === String(value), `attribute ${name}${value === undefined ? "" : '="' + value + '"'} (found ${has ? '"' + actual.getAttribute(name) + '"' : "none"})`);
        };
        m.toHaveFocus = () => { needEl(actual, "toHaveFocus"); check(doc.activeElement === actual, `element to have focus (focused: ${fmt(doc.activeElement)})`); };
        m.toBeVisible = () => { needEl(actual, "toBeVisible"); check(doc.body.contains(actual) && !actual.closest("[hidden]") && actual.style.display !== "none", `element to be visible`); };
        // mock matchers
        const mock = () => { if (!actual || !actual._isMock) throw new Error(`expected a mock function made with fn(), got ${fmt(actual)}`); return actual.mock.calls; };
        m.toHaveBeenCalled = () => check(mock().length > 0, `mock to have been called (called ${mock().length} times)`);
        m.toHaveBeenCalledOnce = () => check(mock().length === 1, `mock to be called once (called ${mock().length} times)`);
        m.toHaveBeenCalledTimes = (n) => check(mock().length === n, `mock to be called ${n} times (called ${mock().length})`);
        m.toHaveBeenCalledWith = (...args) => check(mock().some((c) => deepEqual(c, args)), `mock to be called with ${fmt(args)} (calls: ${fmt(mock())})`);
        m.toHaveBeenLastCalledWith = (...args) => { const c = mock(); check(c.length > 0 && deepEqual(c[c.length - 1], args), `last call to be ${fmt(args)} (was ${fmt(c[c.length - 1])})`); };
        return m;
      };
      const pos = run(false);
      pos.not = run(true);
      // await expect(promise).resolves.toBe(…) / .rejects.toThrow(…)
      const settled = (wantError) => new Proxy({}, {
        get: (_, name) => async (...args) => {
          let value, failed = false;
          try { value = await actual; } catch (e) { value = e; failed = true; }
          if (failed !== wantError) throw new Error(wantError ? "Expected: promise to reject, but it resolved" : `Expected: promise to resolve, but it rejected: ${value && value.message}`);
          return expect(wantError && name === "toThrow" ? () => { throw value; } : value)[name](...args);
        },
      });
      pos.resolves = settled(false);
      pos.rejects = settled(true);
      return pos;
    }
    return expect;
  }
  function fn(impl) {
    const once = [];
    const f = function (...args) {
      f.mock.calls.push(args);
      const run = once.length ? once.shift() : impl;
      return run ? run.apply(this, args) : undefined;
    };
    f._isMock = true;
    f.mock = { calls: [] };
    const chain = (g) => (...a) => { g(...a); return f; };
    f.mockImplementation = chain((g) => { impl = g; });
    f.mockReturnValue = chain((v) => { impl = () => v; });
    f.mockReturnValueOnce = chain((v) => { once.push(() => v); });
    f.mockResolvedValue = chain((v) => { impl = async () => v; });
    f.mockResolvedValueOnce = chain((v) => { once.push(async () => v); });
    f.mockRejectedValue = chain((e) => { impl = async () => { throw e; }; });
    f.mockRejectedValueOnce = chain((e) => { once.push(async () => { throw e; }); });
    f.mockClear = chain(() => { f.mock.calls.length = 0; });
    f.mockReset = chain(() => { f.mock.calls.length = 0; once.length = 0; impl = undefined; });
    return f;
  }

  // ---------------------------------------------------- the learner's own tests
  /**
   * Runs a test file written by the learner (World 25), with the imports it would have in a real project: "vitest",
   * "@testing-library/react" and "@testing-library/user-event". `files` may contain a deliberately broken version of the
   * component, to check that the tests notice. Returns { error, results: [{ name, pass, error }], failed: [names] }.
   */
  async function runSuite({ files, file, libs, env, timeout = 5000 }) {
    const suite = [];
    const scopes = [{ name: "", before: [], after: [] }];
    const all = { before: [], after: [] }; // beforeAll / afterAll: once per run, whatever describe they are in
    const test = (name, f) => suite.push({ name: scopes.map((s) => s.name).concat(name).filter(Boolean).join(" > "), f, scopes: [...scopes] });
    test.skip = () => {};
    // test.each([[1, 2], …])("adds %s", (a, b) => …) and test.each([{ qty: 1 }, …])("qty $qty", ({ qty }) => …)
    test.each = (rows) => (name, f) => rows.forEach((row) => {
      const args = Array.isArray(row) ? row : [row];
      let i = 0;
      const title = name.replace(/%[sdifjo]/g, () => (typeof args[i] === "string" ? args[i++] : fmt(args[i++])))
        .replace(/\$(\w+)/g, (m, key) => (args[0] && typeof args[0] === "object" && key in args[0] ? String(args[0][key]) : m));
      test(title, () => f(...args));
    });
    const describe = (name, f) => { scopes.push({ name, before: [], after: [] }); try { f(); } finally { scopes.pop(); } };
    const top = () => scopes[scopes.length - 1];
    const spies = [];
    const mocks = [];
    const mock = (impl) => { const m = fn(impl); mocks.push(m); return m; };
    const vi = {
      fn: mock,
      spyOn(obj, key) {
        const original = obj[key];
        const spy = mock(original);
        spy.mockRestore = () => { obj[key] = original; };
        spies.push(spy);
        obj[key] = spy;
        return spy;
      },
      clearAllMocks() { for (const m of mocks) m.mockClear(); },
      resetAllMocks() { for (const m of mocks) m.mockReset(); },
      restoreAllMocks() { for (const s of spies.splice(0)) s.mockRestore(); },
    };
    const vitest = { test, it: test, describe, expect: makeExpect(env.doc), vi, beforeEach: (f) => top().before.push(f), afterEach: (f) => top().after.push(f), beforeAll: (f) => all.before.push(f), afterAll: (f) => all.after.push(f) };
    const user = Object.assign({ __esModule: true, default: env.userEvent, userEvent: env.userEvent });
    const map = Object.assign({}, libs, {
      vitest, "@testing-library/react": env.RTL, "@testing-library/user-event": user, "@testing-library/jest-dom/vitest": {}, "@testing-library/jest-dom": {},
    });
    const out = { error: null, results: [], failed: [] };
    try {
      createRequire(files, map, env.Sucrase)("./" + file);
    } catch (e) {
      out.error = e.message;
      return out;
    }
    if (env.RTL.configure) env.RTL.configure({ asyncUtilTimeout: 1000 }); // Testing Library's own default
    try {
      for (const f of all.before) await f();
    } catch (e) {
      out.error = cleanError(e);
      return out;
    }
    for (const t of suite) {
      env.RTL.cleanup();
      env.shop.control.reset(20);
      let error = null;
      try {
        for (const s of t.scopes) for (const f of s.before) await f();
        await Promise.race([
          Promise.resolve().then(() => t.f()),
          new Promise((_, rej) => setTimeout(() => rej(new Error(`Timed out after ${timeout / 1000}s`)), timeout)),
        ]);
      } catch (e) {
        error = cleanError(e);
      }
      for (const s of t.scopes) for (const f of s.after) try { await f(); } catch (e) { error = error || cleanError(e); }
      out.results.push({ name: t.name, pass: !error, error });
      if (error) out.failed.push(t.name);
    }
    for (const f of all.after) try { await f(); } catch (e) { out.error = out.error || cleanError(e); }
    vi.restoreAllMocks();
    env.RTL.cleanup();
    if (env.RTL.configure) env.RTL.configure({ asyncUtilTimeout: 3000 });
    return out;
  }

  // -------------------------------------------------------------- test runner
  // env: { React libs map, RTL, userEvent, Sucrase, doc, shop (from createShopverse), Next (next-sim.js, optional) }
  async function runTests({ files, entry, tests, env, timeout = 8000, onLog }) {
    // Generous waits so tests are not flaky on slow or busy machines; correct code passes in milliseconds.
    if (env.RTL.configure) env.RTL.configure({ asyncUtilTimeout: 3000 });
    const results = [];
    const registered = [];
    const logs = [];
    let mod, req, next = null;
    const libs = Object.assign({}, env.libs, { shopverse: env.shop.api });
    try {
      // A Next.js project (app/**/page files): the simulator owns the module system (Server / Client Components)
      if (env.Next && env.Next.isNextProject(files)) {
        next = env.Next.project({ files, libs, Sucrase: env.Sucrase, runtime: api, delay: () => env.shop.control.delay() });
        req = next.require;
      } else req = createRequire(files, libs, env.Sucrase); // one module cache shared by the app and the tests
      mod = req("./" + entry);
    } catch (e) {
      return { error: e.message, results };
    }
    const App = mod && mod.default;
    const R = env.RTL;
    const expect = makeExpect(env.doc);
    const globals = {
      test: (name, f) => registered.push({ name, f }),
      render: R.render, screen: R.screen, fireEvent: R.fireEvent, waitFor: R.waitFor, within: R.within, act: R.act,
      expect, fn, App, mod, api: env.shop.control, logs, React: env.libs.react,
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      // Next.js projects: render the app at a URL, wait for its Server Components, return Testing Library's result + router
      // options.cookies: { name: value } the visitor already has. The result also has cookies (a live Map).
      renderRoute: async (path = "/", options = {}) => {
        if (!next) throw new Error("renderRoute needs a Next.js project: files such as app/page.jsx");
        for (const [k, v] of Object.entries(options.cookies || {})) next.cookies.set(k, String(v));
        const app = next.mount(path);
        let result;
        // an awaited act: the app suspends while its Server Components load
        await R.act(async () => { result = R.render(app.element); });
        await app.settle(R.act);
        return Object.assign(result, { router: app.router, cookies: next.cookies });
      },
      // Next.js projects: send a request to a route handler (app/**/route.js), as a client would
      fetchRoute: (path, init) => {
        if (!next) throw new Error("fetchRoute needs a Next.js project: files such as app/page.jsx");
        return next.fetch(path, init);
      },
      // Run a test file the learner wrote; `overrides` replaces files, for example with a broken component
      runSuite: (file, overrides) => runSuite({ files: Object.assign({}, files, Object.fromEntries(Object.entries(overrides || {}).map(([k, v]) => [sameFile(files, k), v]))), file: sameFile(files, file), libs, env }),
      files, // the project's source files
    };
    globals.user = null;
    try {
      const js = compile(tests, "__tests__.jsx", env.Sucrase);
      const names = Object.keys(globals);
      // eslint-disable-next-line no-new-func
      const run = new Function("require", "module", "exports", "__g", `const {${names.filter((n) => n !== "user").join(",")}} = __g; let user; __g.__setUser = (u) => { user = u; };\n${js}`);
      run(req, { exports: {} }, {}, globals);
    } catch (e) {
      return { error: "The tests could not load: " + e.message, results };
    }
    for (const t of registered) {
      R.cleanup();
      env.shop.control.reset(20);
      if (next) next.reset();
      logs.length = 0;
      globals.__setUser(env.userEvent.setup());
      const orig = {};
      for (const lvl of ["log", "warn", "error", "info"]) {
        orig[lvl] = console[lvl];
        console[lvl] = (...a) => {
          logs.push({ level: lvl, text: a.map((x) => (typeof x === "string" ? x : fmt(x))).join(" ") });
          if (onLog) onLog(lvl, a);
        };
      }
      let error = null;
      try {
        await Promise.race([
          Promise.resolve().then(() => t.f()),
          new Promise((_, rej) => setTimeout(() => rej(new Error(`Timed out after ${timeout / 1000}s. Is something never finishing?`)), timeout)),
        ]);
      } catch (e) {
        error = cleanError(e);
      } finally {
        Object.assign(console, orig);
      }
      results.push({ name: t.name, pass: !error, error });
    }
    R.cleanup();
    env.shop.control.reset(600);
    return { results };
  }
  /** "cart.test.jsx" in JavaScript mode is "cart.test.tsx" in TypeScript mode. */
  function sameFile(files, name) {
    if (name in files) return name;
    const ts = name.replace(/\.jsx$/, ".tsx").replace(/\.js$/, ".ts");
    return ts in files ? ts : name;
  }
  function cleanError(e) {
    let m = (e && e.message) || String(e);
    // Testing Library appends a big DOM dump: keep it short.
    const cut = m.indexOf("\n\nIgnored nodes");
    if (cut > 0) m = m.slice(0, cut);
    const lines = m.split("\n");
    if (lines.length > 14) m = lines.slice(0, 14).join("\n") + "\n…";
    return m;
  }

  const api = { compile, createRequire, pickExports, normalize, createShopverse, runTests, makeExpect, fn };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.RQRuntime = api;
})(typeof window !== "undefined" ? window : globalThis);
