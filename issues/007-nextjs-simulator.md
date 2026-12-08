# 007: Next.js simulator engine

- **Type:** feature
- **Priority:** P1
- **Size:** XL
- **Depends on:** 001
- **Labels:** phase-3, nextjs, sandbox, research

## Summary
Next.js cannot run in the browser sandbox. Build a small simulator that gives learners the App Router experience inside the existing sandbox: virtual `app/` files mapped to routes, nested layouts and special files, with server functions faked as async calls.

## Scope
- A **virtual file system** convention: files named `app/page.jsx`, `app/layout.jsx`, `app/products/[id]/page.jsx`, `loading.jsx`, `error.jsx`, `not-found.jsx`.
- A **router** that maps a URL to the matching page and wraps it in nested layouts; dynamic segments (`[id]`), `params` and `searchParams` props.
- **Shims** importable as in real Next.js: `next/link`, `next/navigation` (`useRouter`, `usePathname`, `useParams`, `notFound`, `redirect`), `next/image` (plain `<img>`), `next/font` (no-op).
- A **URL bar** in the preview so learners can navigate and see the pathname.
- Server vs client components: honour `"use client"`; server components may be `async` and are awaited by the simulator before render.
- Decide and document the limits (no real streaming, no middleware, no caching semantics).
- Extend the test runner (`public/sandbox/runtime.js`) so tests can render a route: for example `renderRoute("/products/3")`.

## Acceptance criteria
- [ ] A challenge with `app/layout.jsx` + `app/page.jsx` + `app/products/[id]/page.jsx` renders and navigates in the preview.
- [ ] Nested layouts persist state across navigation (as real Next.js does).
- [ ] `notFound()` and missing routes render `not-found.jsx`; thrown errors render `error.jsx`.
- [ ] Verifier can run route-based challenges in Node.
- [ ] A design note in `docs/` lists what is simulated, what is not, and why.

## Notes
Research first: a short spike comparing this approach with WebContainers (closer to real Next.js, but needs internet and special COOP/COEP headers, which breaks offline use). Decision recorded in the design note.
