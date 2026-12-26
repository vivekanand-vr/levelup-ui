# Writing LevelUp UI content

Every world is a **folder** in `src/worlds/`, named `wNN-topic/`, and listed in `src/worlds/all.ts`.
Content is plain, typed data (HTML strings and code strings); the types are in `src/worlds/types.ts`, so `npm run typecheck` catches a misspelled field.
After any change, run `npm run typecheck` and `npm run verify` (see the end of this page).

## A world's folder

```
src/worlds/w04-state/
  index.ts          export default defineWorld({ ...meta, lesson, examples, challenges })
  meta.ts           id, title, icon, tagline, keywords
  lesson.ts         the lesson HTML, with <div data-example="name"></div> slots
  examples.ts       the code samples the lesson refers to
  challenges/
    index.ts          the ordered list; this is the order learners see
    01-add-to-cart-counter.ts    one file per challenge, exporting `challenge`
    02-say-hello.ts
```

- **Add a world:** create the folder with these files, then import and list it in `src/worlds/all.ts`, add its id to an act in `src/features/map/journey.ts`, register its icon in `src/components/ui/icons.ts` if it is new, and run `npm run build:worlds`.
- **World ids:** saved progress is keyed by challenge ids (`w4-03`), so never renumber a world: give a new world the next free id (the folder and challenge ids follow it, `w24-01`), and place it on the map with `order` (see "Loading, the manifest and `order`" below). Unlocking follows map order.
- **Add a challenge:** create `challenges/NN-title.ts` and add it to `challenges/index.ts`.

```ts
// meta.ts
export const meta: WorldMeta = {
  id: 4,
  title: "State & Events",
  icon: "toggle-left",   // a Lucide icon registered in src/components/ui/icons.ts (add it there if it is new)
  tagline: "One sentence shown on the map.",
  keywords: ["useState", "onClick"],
};

// lesson.ts
export const lesson: string = `<p>HTML…</p> <div data-example="counter"></div> …`;

// examples.ts
export const examples: Examples = {
  counter: `export default function App() { … }`,          // runnable example
  syntax: { code: `…`, norun: true },                       // shown, not runnable
  typed:  { code: `…`, ts: true },                          // a .tsx example, shown only in TS mode
  noisy:  { code: `…`, warns: true },                       // allowed to log React warnings
};
```

### Libraries (`libs`)

Learner code, tests and lesson examples can always import `react`, `react-dom`, `react-dom/client` and `shopverse`.
A world that needs more lists them in `libs`:

```ts
// meta.ts
export const meta: WorldMeta = {
  id: 14,
  // …
  libs: ["@reduxjs/toolkit", "react-redux"],
};
```

- The names come from [`src/sandbox/libraries.json`](../src/sandbox/libraries.json), so a typo fails `npm run typecheck`. Each entry lists
  the import paths it provides (`@reduxjs/toolkit` also provides `@reduxjs/toolkit/query` and `@reduxjs/toolkit/query/react`)
  and the libraries it needs loaded first.
- Only the declared libraries can be imported. Anything else fails with `Cannot find module '…'`, in the browser and in the verifier alike.
- The libraries are downloaded only when a world that uses them is opened. The Playground can import every library.
- **Adding a library:** `npm install --save-exact <name>`, add an entry to `libraries.json`, then run `npm run build:sandbox`. It bundles
  the library into `public/sandbox/vendor/libs/` against the sandbox's single copy of React (so hooks from the library work
  with the learner's components). Commit the generated files.
- **Fresh state per test.** Modules are shared by all the tests of one run, so a store created at module level keeps its state from test to test.
  Export a factory instead (for example `makeStore()`), let the app create its store when it mounts, and let tests create their own.

### Files in folders, CSS and the `@/` alias

Challenge files may live in folders (`components/ui/button.jsx`, `lib/utils.js`). Imports resolve like in a bundler: `./x` and `../x` from the importing file, `@/x` from the project root, and a folder import finds its `index` file.
An imported `.css` file of the project (`import "./globals.css"`) is applied to the preview by the Tailwind browser build, so `@theme`, `@layer` and CSS variables work (World 16 uses this for the shadcn theme). Tests ignore CSS.

### Next.js challenges

A challenge whose files include `app/**/page.jsx` is a **Next.js project** and runs in the simulator (`public/sandbox/next-sim.js`, see [NEXTJS-SIMULATOR.md](NEXTJS-SIMULATOR.md)):

- Files are routes as in the App Router: `app/page.jsx`, `app/layout.jsx`, `app/products/[id]/page.jsx`, `loading.jsx`, `error.jsx`, `not-found.jsx`, route groups `(name)`.
- `next/link`, `next/navigation`, `next/image`, `next/font/google`, `next/cache`, `next/headers`, `next/server` and `server-only` can be imported without declaring anything.
- `route.js`, `proxy.js`, `template.jsx`, `@slot` folders with `default.jsx`, intercepting `(.)folder` routes and `"use cache"` (in **exported** functions) work too; World 28 uses all of them.
- Set `entry` to the file the learner works on (the preview always starts at `/` and shows an address bar).
- Tests call `await renderRoute("/products/3")`, which renders the app at that URL and waits for its Server Components; it returns Testing Library's result plus `router` (`router.pathname`, `router.search`, `router.push(…)`). Navigations after a click are asynchronous: use `findBy…` / `waitFor`.
- `renderRoute(path, { cookies: { session: "abc" } })` starts with cookies; the result's `cookies` is a `Map` of the current ones. `await fetchRoute("/api/products?limit=2", { method, body })` sends a request to a route handler and returns the `Response`. Cookies and caches are cleared before each test.
- Module state (a pretend database in `lib/`) is shared by all the tests of a run: export a reset function and call it at the start of each test.
- Lesson examples can be Next.js pages too: give them `file: "app/page.jsx"`.

### Lessons: HTML or MDX

A lesson is either an HTML string (`lesson.ts`, described below) or an **MDX** file (`lesson.mdx`): Markdown with components. MDX needs no escaping of `<` and `>` (use backticks), and it takes the lesson components without importing them:

| Markdown / component | Renders as |
|---|---|
| `## Heading`, paragraphs, lists, \`code\`, \*\*bold\*\*, GFM tables | the usual lesson typography |
| `<Example name="counter" />` | the code from `examples.counter`, with **Run** and **Playground** buttons |
| `<Tip>`, `<Warn>`, `<Info>` | green, amber and violet callouts (leave blank lines around the Markdown inside) |
| `<TsNote>` | a TypeScript callout, rendered in TS mode only |
| `<Quiz question="…" options={["a", "b"]} answer={1} explanation="…" />` | a one-question quiz: pick an answer, see whether it is right and why |

```mdx
## 2. Your first component

<Example name="first" />

<Tip>

Double braces in `style={{ color: "red" }}` are an object inside the braces.

</Tip>
```

World 0 is written this way (`src/worlds/w00-hello/lesson.mdx`; `index.ts` does `import lesson from "./lesson.mdx"`). To convert another world, run `node tools/lesson-to-mdx.mjs <id>`: it writes a first draft next to `lesson.ts`, which you review by hand, then delete `lesson.ts`. `npm run verify` and `npm test` check that every `<Example name>` exists in `examples.ts` (and that every example is shown) and that the file compiles.

### Loading, the manifest and `order`

The app downloads a world's lesson, examples and challenges only when the world is opened (`src/worlds/load.ts`). What the map needs up front (titles, icons, challenge ids, difficulties) is generated into `src/worlds/manifest.json`. After adding a world or changing a challenge's id, title or difficulty, run `npm run build:worlds` (`npm run build` does it too; `npm test` fails when the manifest is stale). A new world is also listed in `src/worlds/all.ts`, which the verifier uses.

Worlds are placed on the map by `order` (default: the id). Give a world added later an `order` between two others instead of renumbering (`order: 13.5`), and set `optional: true` on a side-path world: it is gated by the previous required world and never gates the next one, so nobody's existing unlocks change.

### The interview track (`track`, `companies`, `followUps`)

A world with `track: "interview"` in its `meta.ts` is a level of the interview track (worlds 29 to 32). It is listed on `/interview` instead of the map, is always unlocked, and does not count towards the course's rank and totals. It needs no act in `journey.ts`. In code, `WORLDS` and `CHALLENGES` are the course only; `INTERVIEW_WORLDS` and `INTERVIEW_CHALLENGES` are the track; `CHALLENGE_BY_ID` has both.

Its challenges have two more fields:

```ts
companies: ["Uber", "Microsoft"],   // where candidates reported it; leave it out if the evidence is weak or the question is ours
followUps: [
  { title: "Order within a column", prompt: `<p>HTML</p>`, tests: `test("…")` },
],
```

- Follow-ups appear one at a time, each when all tests so far pass. Their tests are **added** to the earlier ones, so a follow-up must never contradict the first task.
- The starter must fail the base tests. Solutions must pass the base tests and **every** follow-up; traps must fail somewhere.
- List every company and source in [INTERVIEW-QUESTIONS.md](INTERVIEW-QUESTIONS.md).

### Exporting Next.js challenges

The **Export** button on Next.js challenges (`src/export/`) builds a project from the learner's current files and the world's `libs` (pinned versions come from this app's `package.json`; `src/export/dependencies.ts` lists the npm packages behind each sandbox library, so a new sandbox library needs an entry there). A root layout that does not import a stylesheet gets `import "./globals.css"`; a stylesheet imported by the layout gets `@import "tailwindcss";` if it lacks it.

Lesson HTML conventions:

| Markup | Renders as |
|---|---|
| `<div data-example="name"></div>` | the code from `examples.name`, with **Run** and **Playground** buttons |
| `<div class="tip">`, `<div class="warn">`, `<div class="info">` | green, amber and violet callouts |
| `<div class="ts-note">` | a TypeScript callout, visible only in TS mode |
| `<code>&lt;App /&gt;</code>` | inline code (escape `<`, `>` and `&` in HTML) |

Example code is raw code, not HTML: don't escape it. It lives inside a JavaScript template literal, so escape backticks as `` \` `` and `${` as `\${`.

## A challenge

```ts
// challenges/04-like-button.ts
export const challenge: Challenge = {
  id: "w4-03",
  title: "Like button",
  difficulty: 2,                     // 1 Easy, 2 Medium, 3 Hard, 4 Boss
  prompt: `<p>HTML. Name every text, label, role and class the tests rely on.</p>`,
  files: { "App.jsx": `starter`, "LikeButton.jsx": `starter` },
  entry: "App.jsx",                  // optional; defaults to the first file
  tsFiles: { "App.tsx": `…` },       // optional starter override in TS mode
  tests: `
    test("starts at 0 likes", () => {
      render(<App />);
      expect(screen.getByRole("button", { name: /0 likes/i })).toBeInTheDocument();
    });
  `,
  hint: ["first hint", "second hint"],
  solutions: [
    { label: "useState", files: { "LikeButton.jsx": `…` }, ts: { "LikeButton.tsx": `…` }, note: "HTML" },
  ],
  traps: [{ files: { "LikeButton.jsx": `a classic wrong answer` } }],
  explain: "HTML shown under the solutions",
};
```

- **Solutions and traps list only the files they change.** They're merged over the starter files.
- **TypeScript mode** renames `.jsx` to `.tsx` and `.js` to `.ts`. If a solution has `ts`, that version is shown and tested in TS mode.

## What tests can use

Tests are plain code calling `test("name", async () => { … })`. These are available without importing:

| Name | What it is |
|---|---|
| `render`, `screen`, `within`, `waitFor`, `fireEvent`, `act` | [React Testing Library](https://testing-library.com/docs/react-testing-library/api) |
| `user` | [user-event](https://testing-library.com/docs/user-event/intro), set up fresh for each test: `await user.click(el)`, `await user.type(el, "hi")`, `user.keyboard("{Escape}")` |
| `expect` | Jest-style assertions (also `await expect(promise).resolves` / `.rejects`, and `toThrow("text")`), including DOM ones: `toBeInTheDocument`, `toHaveTextContent`, `toHaveClass`, `toHaveValue`, `toBeChecked`, `toBeDisabled`, `toHaveAttribute`, `toHaveFocus`, `toBeVisible`, mock assertions, and `.not` |
| `fn` | a mock function: `const onAdd = fn(); … expect(onAdd).toHaveBeenCalledWith(3)`. Has `mockReturnValue`, `mockResolvedValue`, `mockRejectedValue`, `mockImplementation` and their `…Once` forms |
| `App`, `mod` | the entry file's default export, and all of its exports |
| `api` | controls for the fake store: `api.setDelay(ms)`, `api.failNext("msg")`, `api.calls("searchProducts")`, `api.reset()` |
| `logs` | everything logged with `console.*` during this test: `[{ level, text }]` |
| `renderRoute(path)` | Next.js challenges only: render the app at a URL (see above) |
| `fetchRoute(path, init)` | Next.js challenges only: send a request to a route handler |
| `runSuite(file, overrides)` | run a test file **the learner wrote** (see below) |
| `files` | the project's source files, by name |
| `sleep(ms)`, `React` | helpers |

Tests can also `import` from the learner's files (for example `import { useToggle } from "./hooks"`), from `react`, `react-dom`, from `shopverse` and from the world's `libs`. Tests and the app share one module instance, so contexts and stores match. In tests, the store API answers after 20 ms instead of 600 ms. Each test has an 8 second time limit, and `findBy…` / `waitFor` wait up to 3 seconds.

The verifier uses a simulated DOM, which forgives things a real browser does not, so also run a new challenge once in the app:

- `fireEvent.dragStart(el, { dataTransfer: {…} })` throws in Chrome, which accepts only a real `DataTransfer`. Send a plain `Event` with the property defined on it, as `w31-01` does.
- Something an effect does after the last render, such as clearing a draft from `localStorage`, may not have happened yet when `findBy…` returns. Wrap the check in `waitFor`.

### Challenges in which the learner writes the tests

World 25 turns the roles around. The learner edits `Cart.test.jsx`, with real imports from `vitest`, `@testing-library/react` and `@testing-library/user-event`, and the challenge's own tests run that file:

```js
test("your tests pass with the correct component", async () => {
  const r = await runSuite("Cart.test.jsx");          // { error, results: [{ name, pass, error }], failed: [names] }
  expect(r.failed).toEqual([]);
});
test("they notice a wrong total", async () => {
  const r = await runSuite("Cart.test.jsx", { "Cart.jsx": brokenVersion });   // replaces files for this run
  expect(r.failed.length).toBeGreaterThan(0);
});
```

`src/worlds/w25-testing/shared.ts` has helpers (`passes`, `catches`) with readable messages. `vi.fn` and `vi.spyOn` exist; `vi.mock` and fake timers do not.

## Rules for good challenges

1. The prompt states every text, label, role, export name and class that the tests check.
2. Tests check **behaviour**, the way a user would see it. Test exported components with different props too, so hard-coded output can't pass.
3. The starter code must fail at least one test.
4. Add traps for the classic mistakes the challenge is about.
5. No fake timers. Use short real delays and `findBy…` / `waitFor`, so tests aren't flaky. `npm run verify` uses jsdom, and a real browser is stricter about order: wait for anything an effect or a second render does (focus, a rollback), and look for elements inside `container`, not the whole `document`.

## The Handbook

Theory that cannot be a challenge lives in `src/handbook/`. To add a page, write `pages/<slug>.mdx` and list it in `index.ts` (title, summary, search keywords, and the worlds that practise it). Link to it from lessons with `#/handbook/<slug>`, and never rename a slug.

- Components: `<Tip>`, `<Warn>`, `<Info>` and `<Quiz>`, as in lessons. Fenced code gets a header with a Copy button; text after the language becomes the title: ` ```jsx app/page.jsx `.
- `npm test` checks that listed pages and files match, that each page compiles and every sample names its language, that JS and TS samples parse, and that all `#/handbook/…` links lead somewhere.

## Checking your work

```bash
npm install                 # once
npm run verify              # every world
npm run verify -- 4 5       # only worlds 4 and 5
npm run verify -- w30-07    # only this challenge
npm run verify -- --shard=1/4   # a quarter of everything; run 1/4 to 4/4 at the same time to finish sooner
```

The verifier runs in Node with jsdom. It:
- fails a challenge if its starter already passes, if any solution fails in JavaScript **or** TypeScript mode, or if a trap passes
- runs every solution twice, to catch flaky timing
- checks that every lesson example renders without errors or React warnings
- offers each world only the libraries it declares in `libs`, and reports a declared library that is not installed
