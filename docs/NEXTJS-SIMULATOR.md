# The Next.js simulator

Worlds 17–19 teach the Next.js App Router. Next.js needs Node.js and a build step, so it cannot run inside the sandbox frame. Instead, `public/sandbox/next-sim.js` simulates the parts that matter for learning, on top of the existing sandbox: the same files, imports and code you would write in a real project, run in the browser (and in `tools/verify.mjs` with jsdom).

## Decision: a simulator, not WebContainers

| | Simulator (chosen) | WebContainers (StackBlitz) |
|---|---|---|
| Fidelity | The App Router's model (files, layouts, Server / Client Components, actions); not real Next.js | Real Next.js, running in an in-browser Node.js |
| Offline | Yes: static files shipped with the app | No: downloads Node.js, npm packages and Next.js (tens of MB) on first use |
| Hosting | Any static host, `file://` | Needs `Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy` headers, which break `file://` and many static hosts, and restrict third-party embeds |
| Start-up | Instant | `npm install` and `next dev` on each fresh frame: seconds to tens of seconds per run |
| Tests | The same `runTests` and verifier as every other world; a test frame per run | A dev server per run; tests would need a separate runner |
| Licensing | Ours | Commercial licence for production use |

LevelUp UI must work offline and as plain static files, and every challenge is checked by `npm run verify` in Node. A simulator keeps all of that. To see the real framework, ticket 011 adds an export of a challenge as a real Next.js project.

## What is simulated

- **File-system routing.** `app/**/page.jsx` (or `.tsx`, `.js`, `.ts`) files are routes. Folders map to URL segments: `[id]` (dynamic), `[...slug]` (catch-all), `[[...slug]]` (optional catch-all), `(group)` (route group, not in the URL). Static segments beat dynamic ones, which beat catch-alls.
- **Special files.** `layout`, `loading`, `error` and `not-found` in any folder, nested as Next.js nests them: `layout > error > loading (Suspense) > not-found > children`.
- **Layouts persist.** Navigating keeps the layouts that both routes share mounted, with their client state. A changed child segment gets new boundaries, so its `loading.jsx` shows.
- **Server and Client Components.** A file is a Client Component module if its first statement is `"use client"`. Everything else is a Server Component: before React renders, a *server pass* calls Server Components (awaiting `async` ones) and resolves their output into host elements and Client Components, like an RSC payload. Client Components are left for React; server-rendered elements passed to them as props or children are resolved too.
- **Server Component rules.** Calling a hook (`useState`, `useEffect`, `useContext`, `useRouter`, …) in a Server Component fails with a message that names the component and file. Passing an event handler or another function to a Client Component (or a DOM element) from a Server Component fails, unless it is a Server Action.
- **Params.** Pages receive `params` and `searchParams`, and layouts `params`. They are promises (as in Next.js 15+) that also carry the values as properties, so `await params` and older `params.id` code both work.
- **Streaming.** `loading.jsx` and `<Suspense>` inside Server Components show their fallback while the children resolve.
- **Navigation.** `next/link`'s `Link` and `next/navigation`'s `useRouter` (`push`, `replace`, `back`, `forward`, `refresh`), `usePathname`, `useSearchParams`, `useParams`, `notFound()` and `redirect()`. Navigations run in a transition, one tick later, like real client navigations.
- **Server Actions.** Functions in a `"use server"` file, or with `"use server"` as their first statement, are Server Actions: they can be passed to Client Components and to `<form action>`. A call waits for the fake store's delay first (20 ms in tests, 600 ms in the preview), so pending states show. `revalidatePath` / `revalidateTag` re-run the current route's Server Components after the action, keeping client state. `redirect()` inside an action navigates.
- **Metadata.** `export const metadata` and `generateMetadata()` from layouts and the page set `document.title`, including `title.template` / `title.default`.
- **Shims.** `next/image` renders an `<img>` (warns when `alt` is missing); `next/font/google` and `next/font/local` return `{ className, style, variable }` without loading a font; `next/cache` provides `revalidatePath` and `revalidateTag`.
- **The preview** shows a URL bar (back, forward, refresh and an address field). The path survives edits to the code. A root layout's `<html>` and `<body>` become wrappers, because the preview is already a page.
- **Tests** call `await renderRoute("/products/3")`, which renders the app at that URL and waits for its Server Components. It returns Testing Library's result plus `router` (`router.pathname`, `router.push(…)`).

## What is not simulated, and why

- **No server.** Server Components and Server Actions run in the same page as the client. Secrets, `fs`, databases and environment variables do not exist; data comes from the fake `shopverse` store.
- **No real streaming or RSC wire format.** A Server Component's output is resolved in memory. Props crossing the boundary are checked for functions only, not fully for serialisability (dates and class instances pass).
- **No caching semantics.** There is no `fetch` cache, `"use cache"`, static or dynamic rendering, ISR or `generateStaticParams` pre-rendering. Every navigation runs the route's Server Components again; shared layouts are kept until a refresh.
- **No middleware, route handlers (`route.js`), `template.js`, parallel (`@slot`) or intercepting routes, `next/headers` (cookies, headers), image optimisation or real fonts.**
- **Async Client Components** and Server Components imported *into* a Client Component behave as in React (they render on the client), not as a Next.js build would reject them.
- **A `"use client"` root layout** that renders `<html>` is not unwrapped and causes a nesting warning.

These limits are stated in the Next.js lessons, which also link to the real documentation.

## Files

- `public/sandbox/next-sim.js`: the simulator (framework-free, like `runtime.js`).
- `public/sandbox/runtime.js`: `runTests` uses it for projects with `app/**/page` files and provides `renderRoute`.
- `public/sandbox/sandbox.js`: the preview mounts a Next.js project with the URL bar.
- `src/test/sandbox/next-sim.test.tsx`: unit tests.
