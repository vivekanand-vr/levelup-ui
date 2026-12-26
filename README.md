# LevelUp UI: learn frontend engineering by playing

A frontend engineering course and game: React, Tailwind CSS, Redux Toolkit, Next.js, forms, testing, and a handbook for the rest of the job. It is built as a **React 19 + Vite + TypeScript + Tailwind CSS v4** app with **Redux Toolkit** for its own state.
You're building the front-end of **ShopVerse**, an online store.
Every world teaches a group of concepts with a short interactive lesson, then gives you real UI tasks. Each task is checked by automated tests that click, type and read the page like a real user.
Earn XP, climb ranks, unlock worlds, and after every solve compare your code with **2–3 different solutions**.

Everything works in **JavaScript or TypeScript**: flip the **TS** switch in the top bar.

---

## 1. Setup

You need Node.js 20 or newer.

```bash
npm install
npm run dev          # http://localhost:5173, with hot reload
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Type-checks, then builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit and UI tests for the app (Vitest, in `src/test/`) |
| `npm run verify` | Tests every challenge's starter, solutions and traps (see [docs/AUTHORING.md](docs/AUTHORING.md)) |
| `npm run build:sandbox` | Rebuilds the libraries the sandbox frame uses (only after changing their versions) |
| `npm run format` | Prettier on `src/` |

The built app is plain static files and needs no network at runtime: host `dist/` on any static server.
Opening `dist/index.html` straight from disk does not work, because browsers block module scripts on `file://`.

Inside the page:
- **React 19** (development build in the preview, so you see React's real warnings)
- **Tailwind CSS v4** (the browser build) in the preview
- **Sucrase**, which compiles JSX and TypeScript as you type
- **Testing Library**, which runs the challenge tests
- **CodeMirror 6**, the code editor

---

## 2. How to play

1. **Open a world and read the lesson.** Press **Run** on the examples, or **Playground** to edit them.
2. **Do the challenges.** Write code on the left; the **preview** on the right updates as you type. **Target** shows what the finished result should look like.
3. **Run tests** (**Ctrl+Enter**). The checklist shows which requirements pass. Tests check what your app *does*, not how the code looks, so any working approach is correct.
4. **Stuck?** Look at **Target** first (free). Then **Hint** (halves the XP). **Solution** gives 0 XP.
5. **After every solve, read all the solutions.** Each one shows a different technique: `&&` vs ternary, state vs reducer, effect vs event handler.
6. **Console** (below the editor) shows `console.log` output and React's warnings from your app.
7. **Playground:** free coding with several files. **Store API:** the fake ShopVerse back-end you can `import` from `"shopverse"`.
8. **Handbook** (top bar): 37 pages of theory with code samples, by chapter and with a search box: HTML and CSS, JavaScript, HTTP, TypeScript, React in depth, Next.js in depth, tooling, Git, CI/CD, testing strategy, architecture, accessibility, performance, security and more. It is open from the start, and links to the worlds that practise each topic.
9. **Tailwind autocomplete:** inside `className="…"` (and `clsx(…)` / `cn(…)` calls) the editor suggests Tailwind classes as you type, with colour swatches and variants after `hover:`, `md:` and so on. The list is generated from Tailwind itself (`npm run build:tailwind`) and loads the first time you type a class.

### Interview track

**Interview** (top bar) has 72 questions outside the course, in four levels: junior, mid and senior rounds, plus six Next.js versions. Filter them by company, level or text; the company and level are in the URL (`/interview?company=Uber`).

- 66 questions follow what candidates reported from 39 companies. The sources and how strong each one is are in [docs/INTERVIEW-QUESTIONS.md](docs/INTERVIEW-QUESTIONS.md). No company has confirmed any of them; the wording and tests are ours. A question shows a company only when there is more than weak evidence for it.
- The Next.js versions are our own and carry no company names.
- **Follow-ups** appear one at a time when the tests pass, as in a real round. A question counts as solved after its last one.
- Everything is open from the start. Interview questions do not count towards the course's rank, XP total or map. Solved ones do join **Practice**.

### Practice, daily challenge, badges and speed runs

- **Practice** (top bar) is spaced repetition. Every solved challenge has a review date: a clean first-try solve comes back after 3 days, one solved with a hint or the solution tomorrow, and each good review lets the gap grow (3, 6, then longer; a bad one starts over). Practice offers the challenge that is **due** first, then a **new** one, then any, and tells you why. The number on the button is how many are due today. Saves from before this existed get review dates from the day each challenge was solved.
- **Daily challenge** (on the map): one challenge per calendar day, the same all day, chosen from what you can open and have not solved. Solving it for the first time gives **double XP** and counts towards the streak. It changes at local midnight.
- **Badges** (top bar): *First solve*, streaks, a boss solved without help, *Finished World N* for every world, daily challenges and speed runs. Each is granted once and saved with your progress.
- **Speed run:** after solving a challenge, **Speed run** puts the editor back at the starter code and starts a clock; passing every test records your time. Your best time per challenge is kept separately for JS and TS mode, and your own solution comes back when the run ends.

All of it is saved with your progress, and is part of **Export / Import**; saves from before these features load without it.

| Difficulty | XP | Ranks |
|---|---|---|
| Easy | 10 | Rookie → Component Cadet → Props Pilot |
| Medium | 20 | State Shaper → Effect Explorer |
| Hard | 35 | Hook Smith → Context Captain |
| Boss | 60 | Render Ranger → **React Architect** (90% of all XP) |

Solve 60% of a world to unlock the next, or tick **Unlock all worlds** on the map.
Use the sun / moon button for dark or light mode. The moon in the preview bar previews your app in dark mode, which turns on Tailwind's `dark:` classes.

### TypeScript mode
With **TS** on:
- every file becomes `.tsx` and type annotations are allowed
- lessons show extra TypeScript notes
- solutions are shown in their typed versions
- **type errors are checked as you type**: a red squiggle, a mark in the gutter, and a **Problems** tab under the editor that lists every problem and jumps to it

Your code in JavaScript and in TypeScript mode is saved separately. The type check runs in a Web Worker with the real TypeScript compiler (version 5.9, with the declarations of `react`, `react-dom` and `shopverse`), starts about a second after you stop typing, and is downloaded the first time you use TS mode (about 1.4 MB gzipped, never in JS mode). Types are still removed before the code runs, so **tests run even when there are type errors**; a notice says how many.

The check is deliberately relaxed (`strict` is off, as in the exported Next.js projects), because many starters are plain JavaScript renamed to `.tsx`. It still reports wrong types, wrong props, unknown names and missing modules. Libraries such as Redux Toolkit and the `next/*` modules can be imported but are untyped (`any`).

---

## 3. The roadmap

| # | World | You learn |
|---|---|---|
| 0 | Hello, React | components, JSX rules, `{ }` expressions, fragments, `className`, `style`, import / export |
| 1 | Tailwind CSS Essentials | utilities, spacing, typography, colours, flex, grid, responsive `sm:`/`md:`, `hover:`, `dark:`, conditional classes |
| 2 | Props | passing data, destructuring, defaults, `children`, callbacks, composition, variants |
| 3 | Lists & Conditional Rendering | `map`, `key`, filter/sort, empty states, `&&`, ternaries, early returns |
| 4 | State & Events | `useState`, events, updater functions, immutable objects and arrays, lifting state up |
| 5 | Forms & User Input | controlled inputs, select / checkbox / radio, submit, validation, accessibility |
| 6 | Effects & Data Fetching | `useEffect`, dependencies, cleanup, timers, listeners, fetching, race conditions |
| 7 | Refs & the DOM | `useRef`, focus, measuring, storing values without re-rendering, `ref` as a prop |
| 8 | Context & Reducers | `createContext`, `useContext`, `useReducer`, global cart store |
| 9 | Custom Hooks | rules of hooks, `useLocalStorage`, `useDebounce`, `useFetch`, `useMediaQuery` |
| 10 | Rendering & Performance | re-renders, `key` resets, `memo`, `useMemo`, `useCallback`, moving state down |
| 11 | Advanced Patterns | compound components, render props, portals, error boundaries, `Suspense` + `lazy` |
| 12 | Modern React 19 | `useTransition`, `useDeferredValue`, `use`, Actions, `useActionState`, `useFormStatus`, `useOptimistic` |
| 24 | React: Deeper APIs (optional) | `useId`, `useSyncExternalStore`, `useEffectEvent`, `Activity`, `flushSync`, view transitions |
| 13 | Boss Projects | multi-file mini apps: catalogue, cart, data table, modal, checkout wizard, login, infinite list |
| 21 | React Router (optional) | `createMemoryRouter`, `Link` / `NavLink`, nested routes with `Outlet`, params, search params, `useNavigate`, loaders, actions and `<Form>` |
| 22 | TanStack Query (optional) | `useQuery`, query keys, caching and `staleTime`, `enabled`, paging, `useInfiniteQuery`, `useMutation`, invalidation, optimistic updates |
| 23 | Zustand (optional) | `create`, selectors and `useShallow`, actions with `set` / `get`, async actions, `persist`, using a store outside React, slices |
| 25 | Testing React (optional) | writing tests: Vitest, Testing Library queries, `userEvent`, mock functions, async UI, hooks, regression tests; your tests are checked against broken components |
| 26 | React Hook Form & Zod (optional) | `useForm`, schemas, `zodResolver`, `useFieldArray`, server errors, discriminated unions |
| 14 | Redux Toolkit | `configureStore`, `createSlice`, `Provider`, `useSelector` / `useDispatch`, selectors and `createSelector`, `createAsyncThunk`, `createEntityAdapter`, Redux vs Context |
| 15 | RTK Query | `createApi`, query hooks and status flags, caching, `skip`, mutations, `providesTags` / `invalidatesTags`, optimistic updates, polling |
| 27 | Advanced Redux Toolkit (optional) | `prepare`, matchers, listener middleware, `condition` and `abort`, `combineSlices` with lazy injection, `injectEndpoints`, `selectFromResult`, infinite queries |
| 16 | shadcn/ui | copy-in components, `cn()` with `tailwind-merge`, variants with `cva`, `asChild`, Radix `Dialog` and `Select`, theming with CSS variables, accessible forms |
| 17 | Next.js: Routing & Layouts | `app/` routes, `page` / `layout`, nested layouts, route groups, `[id]`, `Link`, `useRouter`, `usePathname`, `loading` / `error` / `not-found`, metadata |
| 18 | Next.js: Data & Server Components | async Server Components, `"use client"` islands, props across the boundary, `Suspense` streaming, `Promise.all`, `generateStaticParams`, `generateMetadata` |
| 19 | Next.js: Server Actions | `"use server"`, `<form action>`, `useFormStatus`, `useActionState`, validation, `revalidatePath`, `redirect`, `bind`, `useOptimistic` |
| 28 | Next.js: Full Stack (optional) | route handlers, request validation, cookies, `proxy.js` and sessions, `"use cache"` with tags, parallel and intercepting routes |
| 20 | Capstone: The ShopVerse Storefront | seven tickets that build one project: Next.js routes and Server Components, shadcn/ui, a Redux cart, a Server Action checkout; the finished project downloads as a real Next.js app |

Worlds 21–28 are **optional** side paths, listed above where they sit on the map: each opens together with the next required world and never blocks it. They do count towards the total XP that ranks are measured against. Clear every required world for the "Course complete" screen.

Worlds 17–20 and 28 run in a Next.js simulator inside the sandbox (no server, works offline); see [docs/NEXTJS-SIMULATOR.md](docs/NEXTJS-SIMULATOR.md) for what is simulated.

### Export a Next.js challenge as a real project

Every Next.js challenge has an **Export** button above the editor. It downloads your current files as a zip with a real Next.js project: the files at the same paths, `package.json` with pinned versions (Next.js, React, Tailwind CSS and the world's libraries), `next.config.mjs`, the Tailwind setup, `jsconfig.json` or `tsconfig.json` (in TS mode) with the `@/` and `shopverse` aliases, `lib/shopverse.js` (the same fake store) and a README.

```bash
unzip levelup-w17-10.zip && cd levelup-w17-10
npm install
npm run dev        # http://localhost:3000
```

It needs Node.js 20.9 or newer. The zip is built in the browser, so it works offline; nothing is uploaded.

### Suggested study plan (about 3 weeks at 1–1.5 h/day)

| Days | Do |
|---|---|
| 1 | Worlds 0–1 |
| 2–3 | Worlds 2–3 |
| 4–5 | World 4: state is the heart of React |
| 6 | World 5 |
| 7–8 | World 6: effects are where most React bugs live |
| 9 | World 7 |
| 10–11 | World 8 |
| 12 | World 9 |
| 13–14 | World 10 |
| 15–16 | World 11 |
| 17–18 | World 12 |
| 19–21 | World 13, then redo every challenge you needed a hint for |
| Then | Worlds 14–16: Redux Toolkit, RTK Query and shadcn/ui |
| Then | Worlds 17–19: Next.js, in order, then the capstone (World 20) |
| On the side | Worlds 25 and 26 (testing, forms) as soon as they open; a Handbook page whenever a topic is new to you |
| Every day | 10 minutes of **Practice** before starting something new |

---

## 4. The fake store API

Import it in any challenge or in the Playground:

```js
import { products, fetchProducts, formatPrice } from "shopverse";

const { items, total } = await fetchProducts({ category: "Audio", sort: "price-asc", page: 1, pageSize: 6 });
```

| Export | What it gives you |
|---|---|
| `products`, `categories`, `customers`, `orders`, `reviews` | Sample data (24 products in 8 categories) |
| `formatPrice(n)` | `"$1,199.00"` |
| `fetchProducts({ category, search, sort, page, pageSize })` | `{ items, total, page, pageSize }` |
| `fetchProduct(id)`, `fetchReviews(productId)`, `fetchCategories()`, `searchProducts(q)` | Promises; `fetchProduct` rejects for unknown ids |
| `placeOrder([{ id, qty }])` | `{ orderId, total }`; rejects for an empty cart |
| `fetchOrders()` | The signed-in customer's orders, newest first, including those placed with `placeOrder` |
| `addReview(productId, { author, rating, text })` | The saved review; `fetchReviews` includes it from then on |
| `login(email, password)` | The password is always `secret` (for example `aarav@example.com`) |

In the preview, every request waits about 0.6 seconds, so you can see your loading states.

---

## 5. Project structure

The app and the learner's code run in **two separate places**:

- **The app** (`src/`) is a normal React + TypeScript project built by Vite.
- **The sandbox** (`public/sandbox/`) is a small static page that runs the learner's code and the challenge tests inside an `<iframe>`.
  It stays framework-free on purpose: it is isolated from the app, and `tools/verify.mjs` runs the very same `runtime.js` in Node.
  The app talks to it with `postMessage` (see `src/sandbox/protocol.ts`).

```
index.html                  Vite entry
vite.config.mts             Vite + React + Tailwind + Vitest
public/sandbox/             the sandbox frame (served as /sandbox/sandbox.html)
  sandbox.html, sandbox.js    frame page and its message handling
  runtime.js                  Sucrase compile, module system, fake store, test runner (shared with the verifier)
  vendor/                     React, Testing Library, Sucrase, Tailwind browser build (npm run build:sandbox)
src/
  main.tsx                  mounts <Provider> + router
  app/                      App shell (App.tsx), routes (router.tsx), document effects (AppEffects.tsx)
  features/                 one folder per screen or area; each owns its components
    map/                      world cards, progress, export / import / reset
    world/                    sidebar, lesson/, challenge/ (run tests, hints, solutions)
    workspace/                editor + preview + tests/console panel, shared by challenges and the Playground
    playground/               free-coding page
    handbook/                 contents with search, article page, code blocks
    layout/                   top bar, rank meter, streak, theme and TS toggles, toasts
    api-docs/                 the Store API drawer
  components/ui/            small reusable parts: Button, Card, Icon, Switch, Spinner, ...
  editor/                   CodeMirror: theme, editable <CodeEditor>, read-only <CodeBlock>
  sandbox/                  app side of the sandbox: iframe registry, usePreview(), runTestsInFrame()
  store/                    Redux Toolkit: progress / settings / ui slices, persistence, selectors, thunks
  core/                     pure game rules, no React: XP, ranks, unlocking, streak, reviews, badges, file naming
  hooks/, lib/              shared hooks and helpers
  styles/                   Tailwind entry, design tokens (theme.css), base and lesson-prose styles
  worlds/                   the course content, one folder per world (see below)
  handbook/                 the theory pages: index.ts lists them, pages/<slug>.mdx holds them
  test/                     every unit and UI test of the app, in the same folders as the code it tests
tools/
  verify.mjs                tests every challenge in Node + jsdom
  build-sandbox-vendor.mjs  rebuilds public/sandbox/vendor
docs/AUTHORING.md           how to write lessons and challenges
```

### A world is a folder

Each world holds everything about itself. The content is plain data (HTML strings and code strings), typed by `src/worlds/types.ts`:

```
src/worlds/w04-state/
  index.ts          defineWorld({ ...meta, lesson, examples, challenges })
  meta.ts           id, title, icon, tagline, keywords
  lesson.ts         the lesson HTML, with <div data-example="name"> slots
  examples.ts       runnable / readable code samples used by the lesson
  challenges/
    index.ts          the ordered list
    01-add-to-cart-counter.ts   one file per challenge: prompt, starter files, tests, hints, solutions, traps
    02-say-hello.ts
    …
```

To add a world, create the folder and register it as described in [docs/AUTHORING.md](docs/AUTHORING.md).

### How the app works

- **Routing:** hash routes (`#/w/4/c/w4-03`), the same URLs as the first version.
- **State:** Redux Toolkit. `progress` (solved, hints, drafts, streak days, playground files, review schedule), `game` (badges, speed run times, the daily challenge), `settings` (TypeScript mode, unlock-all, theme), `ui` (toast, drawer).
  Saved to `localStorage` under the **same keys as the first version**, so existing progress carries over. Saving is debounced so typing never blocks.
- **Styling:** Tailwind utilities in the components. Colours are design tokens (CSS variables in `theme.css`) exposed to Tailwind (`bg-surface`, `text-muted`, `border-line`, ...), so light and dark themes are one attribute switch.
  Authored lesson HTML is styled by `styles/prose.css`.
- **Lessons:** the lesson HTML is rendered once, and each `data-example` placeholder receives a real React `<ExampleBlock>` through a portal.
- **Tests for the app:** all of them live in `src/test/`, in the same folders as the code they test (`src/core/review.ts` is tested by `src/test/core/review.test.ts`), and import the code with the `@/` alias. `npm test` runs them; they cover the game rules, the store and persistence, the sandbox and the Next.js simulator, the editor's type checker and autocomplete, the export, the world manifest and the routing / lesson screens. `src/test/setup.ts` is their shared setup. `npm run verify` covers the course content. A new test file goes in `src/test/<folder>/<name>.test.ts`; `vite.config.mts` only runs files there.

---

## 6. Limits

- **Only the bundled libraries can be imported inside the preview:** React, `shopverse` and the libraries a world declares (Redux Toolkit, React Router, TanStack Query, Zustand, React Hook Form, Zod, Radix and others; the list is `src/sandbox/libraries.json`). There's no npm inside the page.
- **Next.js is simulated.** The Next.js worlds follow the behaviour of Next.js 16 for what they teach, but there is no real server, build or network. [docs/NEXTJS-SIMULATOR.md](docs/NEXTJS-SIMULATOR.md) lists the differences; the Export button gives you the real thing.
- **Type checking is relaxed and partly untyped.** TS mode type-checks with the real compiler, but without `strict`, and the optional libraries (Redux Toolkit, Radix, …) and `next/*` are `any`. Types for `shopverse` are checked against the runtime by a test.
- **Endless loops freeze the tab.** A truly endless loop, such as `while (true)`, can freeze the page. Reload it; your code is saved.

---

## 7. Ideas for later

- More optional worlds: React Hook Form's multi-step forms, animation with Motion, tables and virtual lists, GraphQL.
- `vi.mock` in World 25's test runner (today tests pass fakes as props).
- Convert the remaining lessons to MDX (`node tools/lesson-to-mdx.mjs <world id>`).
- An installable app (PWA), and a single-file build that works from `file://`.
