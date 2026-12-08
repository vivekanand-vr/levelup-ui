# ReactQuest: learn React and Tailwind CSS by playing

A self-contained React course and game. You're building the front-end of **ShopVerse**, an online store.
Every world teaches a group of React concepts with a short interactive lesson, then gives you real UI tasks. Each task is checked by automated tests that click, type and read the page like a real user.
Earn XP, climb ranks, unlock worlds, and after every solve compare your code with **2–3 different solutions**.

Everything works in **JavaScript or TypeScript**: flip the **TS** switch in the top bar.

---

## 1. Setup

| What | How |
|---|---|
| **Play** | Double-click `play.html` (Chrome, Edge or Firefox). **Nothing to install, works offline.** |
| **Author content / run the checks** (optional) | Install Node.js 20+, then `npm install` in this folder. See [docs/AUTHORING.md](docs/AUTHORING.md). |

Inside the page:
- **React 19** (development build, so you see React's real warnings)
- **Tailwind CSS v4** (the browser build) in the preview
- **Sucrase**, which compiles JSX and TypeScript as you type
- **Testing Library**, which runs the challenge tests
- **CodeMirror 6**, the code editor

All of them are bundled in `app/vendor/`, so no internet connection is needed.

---

## 2. How to play

1. **Open a world and read the lesson.** Press **Run** on the examples, or **Playground** to edit them.
2. **Do the challenges.** Write code on the left; the **preview** on the right updates as you type. **Target** shows what the finished result should look like.
3. **Run tests** (**Ctrl+Enter**). The checklist shows which requirements pass. Tests check what your app *does*, not how the code looks, so any working approach is correct.
4. **Stuck?** Look at **Target** first (free). Then **Hint** (halves the XP). **Solution** gives 0 XP.
5. **After every solve, read all the solutions.** Each one shows a different technique: `&&` vs ternary, state vs reducer, effect vs event handler.
6. **Console** (below the editor) shows `console.log` output and React's warnings from your app.
7. **Playground:** free coding with several files. **Store API:** the fake ShopVerse back-end you can `import` from `"shopverse"`.

| Difficulty | XP | Ranks |
|---|---|---|
| Easy | 10 | Rookie → Component Cadet → Props Pilot |
| Medium | 20 | State Shaper → Effect Explorer |
| Hard | 35 | Hook Smith → Context Captain |
| Boss | 60 | Render Ranger → **React Architect** (90% of all XP) |

Solve 60% of a world to unlock the next one, or tick **Unlock all worlds** on the map.
Use the sun / moon button for dark or light mode. The moon in the preview bar previews your app in dark mode, which turns on Tailwind's `dark:` classes.

### TypeScript mode
With **TS** on:
- every file becomes `.tsx` and type annotations are allowed
- lessons show extra TypeScript notes
- solutions are shown in their typed versions

Your code in JavaScript and in TypeScript mode is saved separately. Types are removed before the code runs, so the playground reports syntax errors but **not type errors**. Use an editor such as VS Code for full type checking.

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
| 13 | Boss Projects | multi-file mini apps: catalogue, cart, data table, modal, checkout wizard, login, infinite list |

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
| `login(email, password)` | The password is always `secret` (for example `aarav@example.com`) |

In the preview, every request waits about 0.6 seconds, so you can see your loading states.

---

## 5. Project files

```
play.html              ← open this
app/
  app.js, style.css    the game and its UI
  sandbox.html/.js     the frame that runs your code (preview and tests)
  runtime.js           compiler glue, module system, fake store, test runner (shared with the verifier)
  worlds.js            world registry
  worlds/w00…w13-*.js  lessons + challenges, one file per world
  vendor/              React, Tailwind, Sucrase, Testing Library, CodeMirror, Lucide icons (bundled)
docs/AUTHORING.md      how to write lessons and challenges
tools/
  build-vendor.mjs     rebuilds app/vendor from node_modules (npm run build:vendor)
  verify.mjs           tests every challenge (npm run verify)
```

`npm run verify` checks every challenge:
- its starter code fails
- every solution passes in JavaScript and in TypeScript mode, twice in a row
- every known-wrong "trap" answer fails
- every lesson example renders without React warnings

---

## 6. Limits

- **Only the bundled libraries can be imported:** `react`, `react-dom`, `react-dom/client` and `shopverse`. There's no npm inside the page.
- **No server features.** Server Components and Server Actions are explained in World 12 but can't run here.
- **No type checking.** TypeScript is compiled, not type-checked.
- **Endless loops freeze the tab.** A truly endless loop, such as `while (true)`, can freeze the page. Reload it; your code is saved.

---

## 7. Planned features

- Type checking in TS mode (the TypeScript compiler loaded on demand)
- Tailwind class autocomplete in the editor
- Spaced-repetition Practice that brings back challenges you found hard
- Daily challenge, achievements, speed runs
- More libraries for the advanced worlds: React Router, TanStack Query, Zustand
- An installable app (PWA)
