/* ReactQuest: game logic and UI. Plain JS, no build step. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const I = window.icon;
  const view = $("#view");
  const WORLDS = RQ.worlds;
  const XP = { 1: 10, 2: 20, 3: 35, 4: 60 };
  const DIFF = { 1: "Easy", 2: "Medium", 3: "Hard", 4: "Boss" };
  const UNLOCK_RATIO = 0.6;
  const STORE = "reactquest.v1";
  const THEME_KEY = "reactquest.theme";
  const SANDBOX = "app/sandbox.html";

  document.querySelectorAll("[data-icon]").forEach((b) => b.insertAdjacentHTML("afterbegin", I(b.dataset.icon)));

  // ------------------------------------------------------------------ state
  const state = Object.assign(
    { solved: {}, revealed: {}, hints: {}, drafts: {}, days: [], unlockAll: false, ts: false, playground: {} },
    JSON.parse(localStorage.getItem(STORE) || "{}")
  );
  const save = () => localStorage.setItem(STORE, JSON.stringify(state));
  const mode = () => (state.ts ? "ts" : "js");

  // ------------------------------------------------------------------ theme
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $("#themeBtn").innerHTML = I(t === "dark" ? "sun" : "moon");
    $('meta[name="theme-color"]').setAttribute("content", t === "dark" ? "#0a0b0d" : "#f8fafc");
  }
  applyTheme(document.documentElement.dataset.theme || "dark");
  $("#themeBtn").onclick = () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, t);
    applyTheme(t);
  };
  const tsToggle = $("#tsToggle");
  tsToggle.checked = state.ts;
  document.body.classList.toggle("ts-mode", state.ts);
  tsToggle.onchange = () => {
    state.ts = tsToggle.checked;
    save();
    document.body.classList.toggle("ts-mode", state.ts);
    toast(state.ts ? "TypeScript mode on: files are .tsx and type annotations are allowed" : "JavaScript mode", "file-type");
    route();
  };

  // ------------------------------------------------------------------ data helpers
  const allChallenges = WORLDS.flatMap((w) => w.challenges.map((c) => ((c.world = w), c)));
  const byId = Object.fromEntries(allChallenges.map((c) => [c.id, c]));
  const totalXP = allChallenges.reduce((s, c) => s + XP[c.difficulty], 0);
  const RANKS = [
    [0, "Rookie"], [0.04, "Component Cadet"], [0.12, "Props Pilot"], [0.24, "State Shaper"], [0.36, "Effect Explorer"],
    [0.5, "Hook Smith"], [0.62, "Context Captain"], [0.75, "Render Ranger"], [0.9, "React Architect"],
  ];
  const toTs = (n) => n.replace(/\.jsx$/, ".tsx").replace(/\.js$/, ".ts");
  const renameAll = (files) => Object.fromEntries(Object.entries(files).map(([k, v]) => [toTs(k), v]));
  const entryOf = (ch) => (state.ts ? toTs(ch.entry || Object.keys(ch.files)[0]) : ch.entry || Object.keys(ch.files)[0]);
  function starterFiles(ch) {
    if (!state.ts) return Object.assign({}, ch.files);
    return Object.assign(renameAll(ch.files), ch.tsFiles || {});
  }
  function solutionChanged(ch, s) { // just the files this solution changes, named for the current mode
    if (state.ts && s.ts) return Object.assign({}, s.ts);
    return state.ts ? renameAll(s.files || {}) : Object.assign({}, s.files || {});
  }
  const solutionFiles = (ch, s) => Object.assign(starterFiles(ch), solutionChanged(ch, s));
  const draftKey = (ch) => ch.id + ":" + mode();
  const testNames = (src) => [...String(src).matchAll(/\btest\(\s*(["'`])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2].replace(/\\(.)/g, "$1"));

  const xpNow = () => Object.values(state.solved).reduce((s, v) => s + (v.xp || 0), 0);
  const solvedIn = (w) => w.challenges.filter((c) => state.solved[c.id]).length;
  function isUnlocked(w) {
    const i = WORLDS.indexOf(w);
    if (i <= 0 || state.unlockAll) return true;
    const prev = WORLDS[i - 1];
    return solvedIn(prev) >= Math.ceil(prev.challenges.length * UNLOCK_RATIO);
  }
  function dayStr(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function streak() {
    const days = new Set(state.days);
    let n = 0;
    const d = new Date();
    if (!days.has(dayStr(d))) d.setDate(d.getDate() - 1);
    while (days.has(dayStr(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function renderStats() {
    const xp = xpNow();
    const frac = totalXP ? xp / totalXP : 0;
    let idx = 0;
    RANKS.forEach((r, i) => { if (frac >= r[0]) idx = i; });
    const next = RANKS[idx + 1];
    const lo = RANKS[idx][0] * totalXP, hi = next ? next[0] * totalXP : totalXP;
    $("#rankName").innerHTML = next ? esc(RANKS[idx][1]) : `${I("crown")}${esc(RANKS[idx][1])}`;
    $("#xpFill").style.width = Math.min(100, ((xp - lo) / Math.max(1, hi - lo)) * 100) + "%";
    $("#xpText").textContent = next ? `${xp} XP · ${Math.ceil(hi - xp)} to next` : `${xp} / ${totalXP} XP`;
    const s = streak();
    $("#streak").innerHTML = `${I("flame")}${s}`;
    $("#streak").classList.toggle("on", s > 0);
  }

  // ------------------------------------------------------------------ utilities
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }
  const fb = (kind, iconName, html) => `<div class="feedback ${kind}">${I(iconName)}<div>${html}</div></div>`;
  function toast(msg, iconName = "sparkles", ms = 2600) {
    const t = $("#toast");
    t.innerHTML = I(iconName) + `<span>${msg}</span>`;
    t.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add("hidden"), ms);
  }
  function celebrate(anchor) {
    const css = getComputedStyle(document.documentElement);
    const colors = ["--accent", "--success", "--info", "--warning"].map((v) => css.getPropertyValue(v).trim());
    const r = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    for (let i = 0; i < 28; i++) {
      const s = document.createElement("div");
      s.className = "spark";
      s.style.left = r.left + r.width / 2 + "px";
      s.style.top = r.top + r.height / 2 + "px";
      s.style.background = colors[i % colors.length];
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 140;
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", Math.sin(a) * d + "px");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1000);
    }
  }
  const setActiveNav = (name) => document.querySelectorAll(".nav [data-nav]").forEach((b) => b.classList.toggle("active", b.dataset.nav === name));

  // ------------------------------------------------------------------ CodeMirror
  const T = CM.tags;
  const highlight = CM.syntaxHighlighting(CM.HighlightStyle.define([
    { tag: [T.keyword, T.controlKeyword, T.moduleKeyword, T.operatorKeyword, T.definitionKeyword, T.modifier], color: "var(--tok-kw)" },
    { tag: [T.function(T.variableName), T.function(T.propertyName)], color: "var(--tok-fn)" },
    { tag: [T.string, T.special(T.string), T.regexp], color: "var(--tok-str)" },
    { tag: [T.number, T.bool, T.null, T.atom], color: "var(--tok-num)" },
    { tag: [T.tagName, T.angleBracket], color: "var(--tok-tag)" },
    { tag: [T.attributeName], color: "var(--tok-attr)" },
    { tag: [T.typeName, T.className, T.namespace], color: "var(--tok-type)" },
    { tag: [T.comment, T.lineComment, T.blockComment], color: "var(--tok-cmt)", fontStyle: "italic" },
    { tag: [T.variableName, T.propertyName], color: "var(--text)" },
    { tag: [T.operator, T.punctuation, T.brace, T.bracket, T.paren], color: "var(--muted)" },
  ]));
  const lang = (name) => CM.javascript({ jsx: true, typescript: /\.tsx?$/.test(name) });

  function editorState(doc, name, { onChange, onRun } = {}) {
    const keys = CM.keymap.of([
      { key: "Mod-Enter", run: () => { onRun && onRun(); return true; } },
      { key: "Mod-s", run: () => { onRun && onRun(); return true; } },
      CM.indentWithTab,
    ]);
    return CM.EditorState.create({
      doc,
      extensions: [
        keys, CM.basicSetup, lang(name), highlight, CM.EditorState.tabSize.of(2),
        CM.EditorView.updateListener.of((u) => { if (u.docChanged && onChange) onChange(); }),
      ],
    });
  }
  function readOnlyCode(parent, doc, name) {
    return new CM.EditorView({
      parent,
      state: CM.EditorState.create({
        doc: doc.replace(/\s+$/, ""),
        extensions: [lang(name), highlight, CM.EditorState.readOnly.of(true), CM.EditorView.editable.of(false), CM.EditorView.lineWrapping],
      }),
    });
  }

  // Multi-file editor with tabs.
  function createWorkspace(tabsEl, editorEl, initial, { onChange, onRun, canEditFiles = false, entry }) {
    let files = Object.assign({}, initial);
    let active = entry && files[entry] !== undefined ? entry : Object.keys(files)[0];
    const states = {};
    const view = new CM.EditorView({ parent: editorEl });
    const makeState = (n) => editorState(files[n], n, { onChange: () => { files[n] = view.state.doc.toString(); onChange && onChange(); }, onRun });
    function open(n) {
      if (view.state && states[active] !== undefined) states[active] = view.state;
      active = n;
      if (!states[n]) states[n] = makeState(n);
      view.setState(states[n]);
      renderTabs();
    }
    function renderTabs() {
      tabsEl.innerHTML = Object.keys(files).map((n) =>
        `<button class="tab ${n === active ? "active" : ""}" data-f="${esc(n)}">${I("file-code")}${esc(n)}${canEditFiles && n !== entry ? `<span class="x" data-del="${esc(n)}" title="Delete file">${I("x")}</span>` : ""}</button>`).join("") +
        (canEditFiles ? `<button class="tab" data-add="1" title="New file">${I("plus")}</button>` : "");
      tabsEl.querySelectorAll("[data-f]").forEach((b) => (b.onclick = (e) => {
        if (e.target.closest("[data-del]")) return;
        open(b.dataset.f);
      }));
      tabsEl.querySelectorAll("[data-del]").forEach((x) => (x.onclick = () => {
        const n = x.dataset.del;
        if (!confirm(`Delete ${n}?`)) return;
        delete files[n]; delete states[n];
        if (active === n) { active = Object.keys(files)[0]; view.setState(states[active] || (states[active] = makeState(active))); }
        renderTabs(); onChange && onChange();
      }));
      const add = tabsEl.querySelector("[data-add]");
      if (add) add.onclick = () => {
        const ext = state.ts ? ".tsx" : ".jsx";
        let n = prompt(`New file name (for example Button${ext})`, "Button" + ext);
        if (!n) return;
        n = n.trim().replace(/^\.\//, "");
        if (!/\.(jsx?|tsx?|css)$/.test(n)) n += ext;
        if (files[n] !== undefined) return toast("That file already exists", "triangle-alert");
        const comp = n.replace(/\.[^.]+$/, "").replace(/[^A-Za-z0-9_]/g, "");
        files[n] = `export default function ${comp || "Component"}() {\n  return <div>${comp}</div>;\n}\n`;
        open(n); onChange && onChange();
      };
    }
    open(active);
    return {
      getFiles: () => Object.assign({}, files),
      setFiles(next) {
        files = Object.assign({}, next);
        for (const k in states) delete states[k];
        active = entry && files[entry] !== undefined ? entry : Object.keys(files)[0];
        states[active] = makeState(active);
        view.setState(states[active]);
        renderTabs();
      },
      focus: () => view.focus(),
      destroy: () => view.destroy(),
    };
  }

  // ------------------------------------------------------------------ sandbox frames
  const frames = new Map(); // contentWindow -> handler
  addEventListener("message", (e) => {
    const m = e.data;
    if (!m || !m.__rq) return;
    const h = frames.get(e.source);
    if (h) h(m);
  });
  function createPreview(iframe, { onConsole, onStatus, onHeight } = {}) {
    let ready = false, pending = null, dark = false;
    iframe.src = SANDBOX + "#preview";
    const handler = (m) => {
      if (m.type === "ready") { ready = true; if (pending) { iframe.contentWindow.postMessage(pending, "*"); pending = null; } }
      else if (m.type === "console") onConsole && onConsole(m.level, m.text);
      else if (m.type === "error") onStatus && onStatus("error", m.message);
      else if (m.type === "rendered") onStatus && onStatus("ok");
      else if (m.type === "height") onHeight && onHeight(m.height);
    };
    iframe.addEventListener("load", () => frames.set(iframe.contentWindow, handler));
    frames.set(iframe.contentWindow, handler);
    return {
      run(files, entry) {
        const msg = { __rq: true, type: "preview", files, entry, dark };
        if (ready) iframe.contentWindow.postMessage(msg, "*"); else pending = msg;
      },
      setDark(d) { dark = d; if (ready) iframe.contentWindow.postMessage({ __rq: true, type: "dark", dark: d }, "*"); },
      reload() { ready = false; iframe.src = SANDBOX + "#preview&" + Date.now(); },
    };
  }
  // Each test run gets a brand-new hidden frame, so nothing leaks between runs.
  function runTestsInFrame(files, entry, tests) {
    return new Promise((resolve) => {
      const f = document.createElement("iframe");
      f.style.cssText = "position:absolute;width:1024px;height:768px;left:-10000px;top:0;border:0;visibility:hidden";
      f.setAttribute("aria-hidden", "true");
      const runId = Math.random().toString(36).slice(2);
      let done = false;
      const finish = (out) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        frames.delete(f.contentWindow);
        f.remove();
        resolve(out);
      };
      const timer = setTimeout(() => finish({ error: "The tests did not finish within 30 seconds. Is there an endless loop or a promise that never resolves?", results: [] }), 30000);
      const handler = (m) => {
        if (m.type === "ready") f.contentWindow.postMessage({ __rq: true, type: "test", files, entry, tests, runId }, "*");
        else if (m.type === "results" && m.runId === runId) finish(m);
      };
      f.addEventListener("load", () => frames.set(f.contentWindow, handler));
      f.src = SANDBOX + "#test";
      document.body.appendChild(f);
      frames.set(f.contentWindow, handler);
    });
  }

  // Lesson examples: code + Run button with an inline, auto-height preview.
  function mountExamples(root, w) {
    root.querySelectorAll("[data-example]").forEach((slot) => {
      const ex0 = (w.examples || {})[slot.dataset.example];
      if (!ex0) return;
      const ex = typeof ex0 === "string" ? { code: ex0 } : ex0;
      const fname = ex.file || (ex.ts ? "App.tsx" : "App.jsx");
      slot.className = "example" + (ex.ts ? " ts-only" : "");
      slot.innerHTML = `<div class="example-bar"><span class="fname">${esc(fname)}</span>
        ${ex.norun ? "" : `<button class="sm ghost" data-a="play">${I("play")}Run</button>`}
        <button class="sm ghost" data-a="open" title="Open in the Playground">${I("flask-conical")}Playground</button></div><div class="code"></div>`;
      readOnlyCode(slot.querySelector(".code"), ex.code, fname);
      const playBtn = slot.querySelector('[data-a="play"]');
      if (playBtn) playBtn.onclick = () => {
        let pv = slot.querySelector(".example-preview");
        if (pv) { pv.remove(); playBtn.innerHTML = I("play") + "Run"; return; }
        pv = document.createElement("div");
        pv.className = "example-preview";
        pv.innerHTML = "<iframe title='Example preview'></iframe>";
        slot.appendChild(pv);
        playBtn.innerHTML = I("x") + "Close";
        const fr = pv.querySelector("iframe");
        const p = createPreview(fr, { onHeight: (h) => (fr.style.height = Math.min(Math.max(h, 60), 520) + "px") });
        p.run({ [fname]: ex.code }, fname);
      };
      slot.querySelector('[data-a="open"]').onclick = () => {
        state.playground[mode()] = { files: { [state.ts ? toTs(fname) : fname]: ex.code } };
        save();
        location.hash = "#/playground";
      };
    });
  }

  // ------------------------------------------------------------------ views
  function renderMap() {
    setActiveNav("map");
    const solvedTotal = Object.keys(state.solved).length;
    let h = `<div class="hero"><div><div class="eyebrow">ShopVerse · Front-end team</div><h1>Learn React by playing</h1>
      <p>You're building the ShopVerse store's front-end. Each world teaches a group of React and Tailwind CSS concepts through a short lesson and real UI tasks,
      checked by automated tests. Turn on <b>TS</b> in the top bar to do everything in TypeScript. Solve ${Math.round(UNLOCK_RATIO * 100)}% of a world to unlock the next.</p></div>
      <div class="summary"><div><b>${solvedTotal}<span style="font-size:.9rem;color:var(--faint)">/${allChallenges.length}</span></b><span>challenges</span></div>
      <div><b>${xpNow()}</b><span>XP earned</span></div><div><b>${streak()}</b><span>day streak</span></div></div></div><div class="worlds">`;
    for (const w of WORLDS) {
      const n = solvedIn(w), t = w.challenges.length, un = isUnlocked(w), done = n === t && t > 0;
      const st = !un ? `<span class="state">${I("lock")}Locked</span>` : done ? `<span class="state done">${I("circle-check")}Complete</span>` : "";
      h += `<div class="world-card ${un ? "" : "locked"} ${done ? "done" : ""}" data-world="${w.id}" tabindex="0" role="button" aria-label="World ${w.id}: ${esc(w.title)}">
        <div class="card-top"><span class="tile">${I(un ? w.icon : "lock", "lg")}</span>${st}</div>
        <div><div class="eyebrow">World ${String(w.id).padStart(2, "0")}</div><h3>${esc(w.title)}</h3></div>
        <p class="tag">${esc(w.tagline)}</p>
        <div class="chips">${(w.keywords || []).slice(0, 8).map((k) => `<span>${esc(k)}</span>`).join("")}</div>
        <div class="progress"><div style="width:${t ? (n / t) * 100 : 0}%"></div></div>
        <div class="meta"><span>${n} / ${t} solved</span><span>${w.challenges.reduce((s, c) => s + XP[c.difficulty], 0)} XP</span></div></div>`;
    }
    h += `</div><div class="settings">
      <label class="switch"><input type="checkbox" id="unlockAll" ${state.unlockAll ? "checked" : ""}> Unlock all worlds</label>
      <span class="spacer"></span>
      <button class="ghost" id="exportBtn">${I("download")}Export progress</button>
      <button class="ghost" id="importBtn">${I("upload")}Import</button>
      <button class="ghost" id="resetBtn">${I("trash-2")}Reset</button></div>`;
    view.innerHTML = h;
    view.querySelectorAll(".world-card").forEach((el) => {
      const open = () => {
        const w = WORLDS.find((x) => x.id == el.dataset.world);
        if (!isUnlocked(w)) return toast("Solve more of the previous world to unlock this one", "lock");
        location.hash = `#/w/${w.id}`;
      };
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
    $("#unlockAll").onchange = (e) => { state.unlockAll = e.target.checked; save(); renderMap(); };
    $("#resetBtn").onclick = () => { if (confirm("Erase all progress, XP and saved code?")) { localStorage.removeItem(STORE); location.reload(); } };
    $("#exportBtn").onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: "application/json" }));
      a.download = "reactquest-progress.json";
      a.click();
    };
    $("#importBtn").onclick = () => {
      const inp = document.createElement("input");
      inp.type = "file"; inp.accept = ".json";
      inp.onchange = async () => {
        try { Object.assign(state, JSON.parse(await inp.files[0].text())); save(); location.reload(); }
        catch { toast("That file is not a progress export", "triangle-alert"); }
      };
      inp.click();
    };
  }

  function sidebarHTML(w, activeId) {
    let h = `<div class="side-head"><span class="tile">${I(w.icon)}</span><div><div class="eyebrow">World ${w.id} · ${solvedIn(w)}/${w.challenges.length}</div><b>${esc(w.title)}</b></div><span class="side-toggle">${I("chevron-right")}</span></div>
      <div class="ch-item ${activeId === "lesson" ? "active" : ""}" data-go="#/w/${w.id}/lesson"><span class="st">${I("book-open")}</span><span class="t">Lesson</span></div><div class="side-sep"></div>`;
    w.challenges.forEach((c, i) => {
      const st = state.solved[c.id] ? `<span class="st ok">${I("circle-check")}</span>` : state.revealed[c.id] ? `<span class="st seen">${I("eye")}</span>` : `<span class="st">${I("circle")}</span>`;
      h += `<div class="ch-item ${activeId === c.id ? "active" : ""}" data-go="#/w/${w.id}/c/${c.id}" title="${esc(c.title)}">${st}<span class="t">${i + 1}. ${esc(c.title)}</span><span class="diff d${c.difficulty}" title="${DIFF[c.difficulty]}"></span></div>`;
    });
    const i = WORLDS.indexOf(w);
    if (WORLDS[i + 1]) h += `<div class="side-sep"></div><div class="ch-item" data-go="#/w/${WORLDS[i + 1].id}"><span class="st">${I("arrow-right")}</span><span class="t">Next world</span></div>`;
    return h;
  }
  function wireSidebar() {
    const sb = $(".sidebar");
    view.querySelectorAll("[data-go]").forEach((el) => (el.onclick = () => {
      const m = el.dataset.go.match(/^#\/w\/(\d+)$/);
      if (m && !isUnlocked(WORLDS.find((x) => x.id == m[1]))) return toast("Solve more challenges here first", "lock");
      sb.classList.remove("open");
      location.hash = el.dataset.go;
    }));
    $(".side-head", sb).onclick = () => sb.classList.toggle("open");
  }

  function renderLesson(w) {
    setActiveNav("map");
    view.innerHTML = `<div class="world-layout"><aside class="sidebar">${sidebarHTML(w, "lesson")}</aside>
      <section><div class="card lesson"><div class="eyebrow">World ${w.id} · Lesson</div>
      <h1><span class="tile">${I(w.icon, "lg")}</span>${esc(w.title)}</h1>${w.lesson}
      <div class="actions" style="margin-top:28px">${w.challenges[0] ? `<button class="primary" id="startBtn">Start the challenges${I("arrow-right")}</button>` : ""}</div>
      </div></section></div>`;
    wireSidebar();
    mountExamples(view, w);
    const sb = $("#startBtn");
    if (sb) sb.onclick = () => (location.hash = `#/w/${w.id}/c/${(w.challenges.find((c) => !state.solved[c.id]) || w.challenges[0]).id}`);
  }

  // The shared editor + preview + results panel, used by challenges and the playground.
  function workspaceHTML({ challenge }) {
    return `<div class="workspace">
      <div class="ws-bar"><div class="tabs" id="tabs"></div><span class="spacer"></span>
        ${challenge ? `<button class="ghost sm" id="resetCode" title="Go back to the starter code">${I("rotate-ccw")}Reset</button>
        <button class="ghost sm" id="hintBtn" title="Halves the XP for this challenge">${I("lightbulb")}Hint</button>
        <button class="ghost sm" id="giveBtn" title="0 XP for this challenge">${I("flag")}Solution</button>
        <span class="kbd"><kbd>Ctrl</kbd> <kbd>Enter</kbd></span>
        <button class="primary" id="runBtn">${I("list-checks")}Run tests</button>` : `<button class="ghost sm" id="resetCode">${I("rotate-ccw")}Reset</button>`}
      </div>
      <div class="ws-split">
        <div class="ws-editor" id="editor"></div>
        <div class="ws-preview">
          <div class="preview-bar"><span class="label"><span class="dot" id="pvDot"></span><span id="pvLabel">Your app</span></span>
            ${challenge ? `<button class="ghost sm" id="targetBtn" title="Preview what the finished result looks like">${I("crosshair")}Target</button>` : ""}
            <button class="ghost sm icon-btn" id="pvDark" title="Preview in dark mode (adds class=&quot;dark&quot;)">${I("moon")}</button>
            <button class="ghost sm icon-btn" id="pvReload" title="Reload preview">${I("refresh-cw")}</button></div>
          <iframe id="preview" title="Preview"></iframe>
        </div>
      </div>
      <div class="results">
        <div class="results-tabs">${challenge ? `<button data-rt="tests" class="active">${I("list-checks")}Tests <span class="count" id="testCount"></span></button>` : ""}
          <button data-rt="console" class="${challenge ? "" : "active"}">${I("terminal")}Console <span class="count" id="logCount">0</span></button></div>
        <div class="results-body">${challenge ? `<div id="testsPane"></div>` : ""}<div id="consolePane" class="${challenge ? "hidden" : ""}"><div class="empty">console.log output from the preview appears here.</div></div></div>
      </div></div>`;
  }
  function wireWorkspace({ files, entry, canEditFiles, onChange, onRun }) {
    let logs = 0;
    const consolePane = $("#consolePane");
    const pvDot = $("#pvDot"), pvLabel = $("#pvLabel");
    const preview = createPreview($("#preview"), {
      onConsole: (level, text) => {
        if (!logs) consolePane.innerHTML = "";
        logs++;
        $("#logCount").textContent = logs;
        if (logs > 300) return;
        consolePane.insertAdjacentHTML("beforeend", `<div class="console-line ${level}"><span class="lv">${level}</span><span>${esc(text)}</span></div>`);
        consolePane.parentElement.scrollTop = consolePane.parentElement.scrollHeight;
      },
      onStatus: (s) => pvDot.classList.toggle("err", s === "error"),
    });
    let dark = false;
    $("#pvDark").onclick = () => { dark = !dark; preview.setDark(dark); $("#pvDark").classList.toggle("on", dark); };
    const clearConsole = () => { logs = 0; $("#logCount").textContent = 0; consolePane.innerHTML = `<div class="empty">console.log output from the preview appears here.</div>`; };
    let showingTarget = false;
    const runPreview = (fs) => {
      clearConsole();
      preview.run(fs || ws.getFiles(), entry);
    };
    let t;
    const ws = createWorkspace($("#tabs"), $("#editor"), files, {
      entry, canEditFiles, onRun,
      onChange: () => {
        if (showingTarget) setTarget(false);
        clearTimeout(t);
        t = setTimeout(() => { runPreview(); onChange && onChange(ws.getFiles()); }, 450);
      },
    });
    function setTarget(on, targetFiles) {
      showingTarget = on;
      pvLabel.textContent = on ? "Target (the official solution)" : "Your app";
      pvDot.classList.toggle("target", on);
      const b = $("#targetBtn");
      if (b) b.classList.toggle("on", on);
      runPreview(on ? targetFiles : null);
    }
    $("#pvReload").onclick = () => { preview.reload(); setTimeout(() => runPreview(), 50); };
    document.querySelectorAll("[data-rt]").forEach((b) => (b.onclick = () => {
      document.querySelectorAll("[data-rt]").forEach((x) => x.classList.toggle("active", x === b));
      const tp = $("#testsPane");
      if (tp) tp.classList.toggle("hidden", b.dataset.rt !== "tests");
      consolePane.classList.toggle("hidden", b.dataset.rt !== "console");
    }));
    runPreview();
    if (matchMedia("(pointer: fine)").matches) ws.focus();
    return { ws, runPreview, setTarget, isTarget: () => showingTarget };
  }

  function renderChallenge(w, ch) {
    setActiveNav("map");
    const idx = w.challenges.indexOf(ch);
    const hints = [].concat(ch.hint || []);
    const solved = !!state.solved[ch.id];
    const entry = entryOf(ch);
    const names = testNames(ch.tests);
    view.innerHTML = `<div class="world-layout"><aside class="sidebar">${sidebarHTML(w, ch.id)}</aside><section>
      <div class="card">
        <div class="card-head"><div class="eyebrow">World ${w.id} · Challenge ${idx + 1} of ${w.challenges.length}</div>
          <span class="diff pill d${ch.difficulty}">${DIFF[ch.difficulty]} · ${XP[ch.difficulty]} XP</span></div>
        <h2>${esc(ch.title)}${solved ? `<span class="ok">${I("circle-check", "lg")}</span>` : ""}</h2>
        <div class="prompt">${ch.prompt}</div>
        <div class="note-line">${I("info")}The tests below check what your app does, not how the code looks. Any approach that passes is correct.</div>
      </div>
      <div id="hintArea"></div><div id="fb"></div>
      ${workspaceHTML({ challenge: true })}
      <div id="solArea"></div>
      <div class="pager"><button id="prevBtn" ${idx === 0 ? "disabled" : ""}>${I("chevron-left")}Previous</button>
        <button id="nextBtn">${idx === w.challenges.length - 1 ? `${I("map")}Back to map` : `Next${I("chevron-right")}`}</button></div>
    </section></div>`;
    wireSidebar();
    const testsPane = $("#testsPane");
    const idleRows = () => names.map((n) => `<div class="test-row idle"><span class="ico">${I("circle-dashed")}</span><div>${esc(n)}</div></div>`).join("");
    testsPane.innerHTML = idleRows() || `<div class="empty">Run the tests to see the checklist.</div>`;
    $("#testCount").textContent = names.length ? `0/${names.length}` : "";

    const draft = state.drafts[draftKey(ch)];
    const W = wireWorkspace({
      files: draft || starterFiles(ch), entry, canEditFiles: false, onRun: run,
      onChange: (files) => { state.drafts[draftKey(ch)] = files; save(); },
    });

    let hintShown = state.hints[ch.id] ? (state.hints[ch.id] === true ? 1 : state.hints[ch.id]) : 0;
    const showHints = () => ($("#hintArea").innerHTML = hints.slice(0, hintShown).map((h, i) => `<div class="hintbox">${I("lightbulb")}<div><b>Hint ${i + 1}.</b> ${h}</div></div>`).join(""));
    showHints();
    $("#hintBtn").onclick = () => {
      if (!hints.length) return toast("No hint for this one. You've got this.", "lightbulb");
      hintShown = Math.min(hints.length, hintShown + 1);
      if (!state.solved[ch.id]) { state.hints[ch.id] = hintShown; save(); }
      showHints();
    };
    $("#giveBtn").onclick = () => {
      if (!state.solved[ch.id] && !state.revealed[ch.id] && !confirm("Show the solution? You'll get 0 XP for this challenge (you can still solve it to mark it done).")) return;
      if (!state.solved[ch.id]) { state.revealed[ch.id] = true; save(); }
      showSolutions(ch, W);
      $("#solArea").scrollIntoView({ behavior: "smooth", block: "start" });
    };
    $("#resetCode").onclick = () => {
      if (!confirm("Replace your code with the starter code?")) return;
      delete state.drafts[draftKey(ch)]; save();
      W.ws.setFiles(starterFiles(ch));
      W.runPreview();
    };
    $("#targetBtn").onclick = () => W.setTarget(!W.isTarget(), solutionFiles(ch, ch.solutions[0]));
    $("#runBtn").onclick = run;
    $("#prevBtn").onclick = () => (location.hash = `#/w/${w.id}/c/${w.challenges[idx - 1].id}`);
    $("#nextBtn").onclick = () => { const nx = w.challenges[idx + 1]; location.hash = nx ? `#/w/${w.id}/c/${nx.id}` : "#/map"; };
    if (solved) showSolutions(ch, W);

    let running = false;
    async function run() {
      if (running) return;
      running = true;
      const btn = $("#runBtn");
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner" style="width:14px;height:14px;border-width:2px;border-top-color:var(--on-accent)"></span>Running`;
      document.querySelector('[data-rt="tests"]').click();
      testsPane.innerHTML = names.map((n) => `<div class="test-row idle"><span class="ico"><span class="spinner" style="width:13px;height:13px"></span></span><div>${esc(n)}</div></div>`).join("");
      const files = W.ws.getFiles();
      state.drafts[draftKey(ch)] = files; save();
      const out = await runTestsInFrame(files, entry, ch.tests);
      running = false;
      if (!document.body.contains(btn)) return; // navigated away
      btn.disabled = false;
      btn.innerHTML = `${I("list-checks")}Run tests`;
      const box = $("#fb");
      if (out.error) {
        testsPane.innerHTML = idleRows();
        $("#testCount").textContent = `0/${names.length}`;
        box.innerHTML = fb("err", "triangle-alert", esc(out.error));
        return;
      }
      const res = out.results || [];
      const passed = res.filter((r) => r.pass).length;
      $("#testCount").textContent = `${passed}/${res.length}`;
      testsPane.innerHTML = res.map((r) => `<div class="test-row ${r.pass ? "pass" : "fail"}"><span class="ico">${I(r.pass ? "circle-check" : "circle-x")}</span>
        <div>${esc(r.name)}${r.pass ? "" : `<pre>${esc(r.error || "")}</pre>`}</div></div>`).join("");
      if (passed !== res.length || !res.length) {
        box.innerHTML = fb("bad", "circle-x", `<b>${passed} of ${res.length} tests pass.</b> Open the failing ones below to see what was expected.`);
        return;
      }
      const first = !state.solved[ch.id];
      if (first) {
        const xp = state.revealed[ch.id] ? 0 : state.hints[ch.id] ? Math.floor(XP[ch.difficulty] / 2) : XP[ch.difficulty];
        state.solved[ch.id] = { xp, at: Date.now() };
        const today = dayStr(new Date());
        if (!state.days.includes(today)) state.days.push(today);
        const was = WORLDS.map(isUnlocked);
        save();
        renderStats();
        celebrate(btn);
        const newly = WORLDS.filter((x, i) => !was[i] && isUnlocked(x));
        toast(xp ? `+${xp} XP` : "Solved · 0 XP because the solution was revealed", xp ? "sparkles" : "check");
        if (newly.length) setTimeout(() => toast(`World ${newly[0].id} unlocked: ${esc(newly[0].title)}`, "trophy", 3500), 1800);
        $(".sidebar").innerHTML = sidebarHTML(w, ch.id);
        wireSidebar();
      }
      box.innerHTML = fb("ok", "circle-check", `<b>All ${res.length} tests pass${first ? "" : " (already solved)"}.</b> Compare your code with the other solutions below.`);
      showSolutions(ch, W);
    }
  }

  function showSolutions(ch, W) {
    const area = $("#solArea");
    area.innerHTML = `<div class="card solutions"><h3>${I("book-open")}Solutions · ${ch.solutions.length} way${ch.solutions.length > 1 ? "s" : ""}</h3>
      ${ch.solutions.map((s, i) => `<div class="solution" data-i="${i}"><div class="solution-head"><b>Way ${i + 1}${s.label ? ": " + esc(s.label) : ""}</b>
        <button class="sm ghost" data-load="${i}" title="Replace the editor contents with this solution">${I("upload")}Load into editor</button></div>
        <div class="sol-files"></div>${s.note ? `<div class="note">${s.note}</div>` : ""}</div>`).join("")}
      ${ch.explain ? `<div class="info">${ch.explain}</div>` : ""}</div>`;
    ch.solutions.forEach((s, i) => {
      const box = area.querySelector(`[data-i="${i}"] .sol-files`);
      for (const [name, code] of Object.entries(solutionChanged(ch, s))) {
        const ex = document.createElement("div");
        ex.className = "example";
        ex.innerHTML = `<div class="example-bar"><span class="fname">${esc(name)}</span></div><div class="code"></div>`;
        box.appendChild(ex);
        readOnlyCode(ex.querySelector(".code"), code, name);
      }
    });
    area.querySelectorAll("[data-load]").forEach((b) => (b.onclick = () => {
      if (!confirm("Replace your code with this solution?")) return;
      const files = solutionFiles(ch, ch.solutions[+b.dataset.load]);
      W.ws.setFiles(files);
      state.drafts[draftKey(ch)] = files; save();
      W.runPreview();
      $(".workspace").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
  }

  // ------------------------------------------------------------------ playground
  const PLAY_DEFAULT = (ts) => ({
    [ts ? "App.tsx" : "App.jsx"]:
`import { useState } from "react";
import Badge from "./Badge";

export default function App() {
  const [count, setCount] = useState${ts ? "<number>" : ""}(0);
  return (
    <main className="min-h-screen grid place-items-center bg-slate-50 dark:bg-slate-900">
      <div className="rounded-2xl bg-white dark:bg-slate-800 p-8 shadow-lg text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Hello, ReactQuest</h1>
        <Badge>{count} clicks</Badge>
        <div>
          <button
            onClick={() => setCount((c) => c + 1)}
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Click me
          </button>
        </div>
      </div>
    </main>
  );
}
`,
    [ts ? "Badge.tsx" : "Badge.jsx"]:
`${ts ? "type BadgeProps = { children: React.ReactNode };\n\n" : ""}export default function Badge({ children }${ts ? ": BadgeProps" : ""}) {
  return (
    <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
      {children}
    </span>
  );
}
`,
  });
  function renderPlayground() {
    setActiveNav("playground");
    const ts = state.ts;
    const saved = state.playground[mode()];
    let files = saved && saved.files && Object.keys(saved.files).length ? saved.files : PLAY_DEFAULT(ts);
    const entry = Object.keys(files).find((n) => /^App\.[jt]sx?$/.test(n)) || Object.keys(files)[0];
    view.innerHTML = `<div class="card"><div class="eyebrow">Free play</div><h2>Playground</h2>
      <p style="color:var(--muted);margin:0">Write any React + Tailwind code. <code>${esc(entry)}</code> is the entry file and must <code>export default</code> a component.
      Add files with <b>+</b> and import them with <code>import X from "./X"</code>. You can also import <code>react</code> and the fake store API <code>shopverse</code>.</p></div>
      ${workspaceHTML({ challenge: false })}`;
    const W = wireWorkspace({
      files, entry, canEditFiles: true, onRun: () => W.runPreview(),
      onChange: (f) => { state.playground[mode()] = { files: f }; save(); },
    });
    $("#resetCode").onclick = () => {
      if (!confirm("Reset the playground to the example code?")) return;
      delete state.playground[mode()]; save();
      W.ws.setFiles(PLAY_DEFAULT(ts));
      W.runPreview();
    };
  }

  // ------------------------------------------------------------------ store API drawer
  function renderApiDocs() {
    const rows = [
      ["products", "Array of 24 products: { id, name, category, brand, price, rating, reviewCount, stock, color, description }"],
      ["categories", "Array of category names"],
      ["customers, orders, reviews", "Small arrays of sample data"],
      ["formatPrice(n)", 'Formats a number as money: formatPrice(1199) → "$1,199.00"'],
      ["fetchProducts({ category, search, sort, page, pageSize })", 'Promise of { items, total, page, pageSize }. sort: "price-asc", "price-desc" or "rating"'],
      ["fetchProduct(id)", "Promise of one product. Rejects if the id doesn't exist"],
      ["searchProducts(query)", "Promise of the products whose name contains query (empty query → [])"],
      ["fetchReviews(productId)", "Promise of the reviews for a product"],
      ["fetchCategories()", "Promise of the category names"],
      ["placeOrder(items)", "items: [{ id, qty }]. Promise of { orderId, total }. Rejects if empty"],
      ["login(email, password)", 'Promise of { id, name, email }. The password is always "secret", e.g. aarav@example.com'],
    ];
    $("#drawerBody").innerHTML = `<p>A pretend back-end for the data-fetching worlds. Every <code>fetch…</code> function waits about 0.6 s, like a real network request.</p>
      <div class="example"><div class="example-bar"><span class="fname">usage</span></div><div class="code" id="apiCode"></div></div>
      ${rows.map(([n, d]) => `<h4><code>${esc(n)}</code></h4><p>${esc(d)}</p>`).join("")}`;
    readOnlyCode($("#apiCode"), `import { products, fetchProducts, formatPrice } from "shopverse";\n\nconst { items } = await fetchProducts({ category: "Audio", sort: "price-asc" });`, "x.jsx");
  }
  function toggleDrawer(show) {
    const open = show ?? $("#drawer").classList.contains("hidden");
    if (open && !$("#drawerBody").innerHTML) renderApiDocs();
    $("#drawer").classList.toggle("hidden", !open);
    $("#scrim").classList.toggle("hidden", !open);
    $("#apiBtn").classList.toggle("active", open);
  }

  // ------------------------------------------------------------------ router
  function route() {
    const h = location.hash || "#/map";
    let m;
    window.scrollTo(0, 0);
    if (h === "#/playground") return renderPlayground();
    if ((m = h.match(/^#\/w\/(\d+)(?:\/(lesson|c\/(.+)))?$/))) {
      const w = WORLDS.find((x) => x.id == m[1]);
      if (w && isUnlocked(w)) {
        if (m[3] && byId[m[3]]) return renderChallenge(w, byId[m[3]]);
        if (m[2] === "lesson" || !w.challenges.some((c) => state.solved[c.id])) return renderLesson(w);
        const next = w.challenges.find((c) => !state.solved[c.id]);
        return next ? renderChallenge(w, next) : renderLesson(w);
      }
    }
    renderMap();
  }

  document.querySelectorAll("[data-nav]").forEach((b) => (b.onclick = () => (location.hash = "#/" + b.dataset.nav)));
  $("#apiBtn").onclick = () => toggleDrawer();
  $("#drawerClose").onclick = () => toggleDrawer(false);
  $("#scrim").onclick = () => toggleDrawer(false);
  addEventListener("keydown", (e) => { if (e.key === "Escape") toggleDrawer(false); });
  $("#practiceBtn").onclick = () => {
    const pool = allChallenges.filter((c) => isUnlocked(c.world));
    const unsolved = pool.filter((c) => !state.solved[c.id]);
    const src = unsolved.length && Math.random() < 0.6 ? unsolved : pool;
    const c = src[Math.floor(Math.random() * src.length)];
    if (c) location.hash = `#/w/${c.world.id}/c/${c.id}`;
  };
  addEventListener("hashchange", route);
  renderStats();
  route();
})();
