# Writing LevelUp UI content

Every world is a **folder** in `src/worlds/`, named `wNN-topic/`, and registered with one import in `src/worlds/index.ts`.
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

- **Add a world:** create the folder with these files, then add its import to the list in `src/worlds/index.ts`.
- **World ids:** worlds are ordered by `id`, unlocking follows that order, and saved progress is keyed by challenge ids (`w4-03`). Never renumber a world: give a new world the next free id (the folder and challenge ids follow it, `w20-01`), and add it to an act in `src/features/map/journey.ts`.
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
- `next/link`, `next/navigation`, `next/image`, `next/font/google` and `next/cache` can be imported without declaring anything.
- Set `entry` to the file the learner works on (the preview always starts at `/` and shows an address bar).
- Tests call `await renderRoute("/products/3")`, which renders the app at that URL and waits for its Server Components; it returns Testing Library's result plus `router` (`router.pathname`, `router.search`, `router.push(…)`). Navigations after a click are asynchronous: use `findBy…` / `waitFor`.
- Module state (a pretend database in `lib/`) is shared by all the tests of a run: export a reset function and call it at the start of each test.
- Lesson examples can be Next.js pages too: give them `file: "app/page.jsx"`.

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
| `expect` | Jest-style assertions, including DOM ones: `toBeInTheDocument`, `toHaveTextContent`, `toHaveClass`, `toHaveValue`, `toBeChecked`, `toBeDisabled`, `toHaveAttribute`, `toHaveFocus`, `toBeVisible`, mock assertions, and `.not` |
| `fn` | a mock function: `const onAdd = fn(); … expect(onAdd).toHaveBeenCalledWith(3)` |
| `App`, `mod` | the entry file's default export, and all of its exports |
| `api` | controls for the fake store: `api.setDelay(ms)`, `api.failNext("msg")`, `api.calls("searchProducts")`, `api.reset()` |
| `logs` | everything logged with `console.*` during this test: `[{ level, text }]` |
| `renderRoute(path)` | Next.js challenges only: render the app at a URL (see above) |
| `sleep(ms)`, `React` | helpers |

Tests can also `import` from the learner's files (for example `import { useToggle } from "./hooks"`), from `react`, `react-dom`, from `shopverse` and from the world's `libs`. Tests and the app share one module instance, so contexts and stores match. In tests, the store API answers after 20 ms instead of 600 ms. Each test has an 8 second time limit, and `findBy…` / `waitFor` wait up to 3 seconds.

## Rules for good challenges

1. The prompt states every text, label, role, export name and class that the tests check.
2. Tests check **behaviour**, the way a user would see it. Test exported components with different props too, so hard-coded output can't pass.
3. The starter code must fail at least one test.
4. Add traps for the classic mistakes the challenge is about.
5. No fake timers. Use short real delays and `findBy…` / `waitFor`, so tests aren't flaky.

## Checking your work

```bash
npm install                 # once
npm run verify              # every world
npm run verify -- 4 5       # only worlds 4 and 5
```

The verifier runs in Node with jsdom. It:
- fails a challenge if its starter already passes, if any solution fails in JavaScript **or** TypeScript mode, or if a trap passes
- runs every solution twice, to catch flaky timing
- checks that every lesson example renders without errors or React warnings
- offers each world only the libraries it declares in `libs`, and reports a declared library that is not installed
