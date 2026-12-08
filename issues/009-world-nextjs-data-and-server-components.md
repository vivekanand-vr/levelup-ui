# 009: World: Next.js data and Server Components

- **Type:** content
- **Priority:** P2
- **Size:** L
- **Depends on:** 008
- **Labels:** phase-3, new-world, nextjs

## Summary
Second Next.js world: fetching data on the server and the server / client component split.

## Topics
`async` server components, fetching from the fake store API, `"use client"` boundaries, passing props across the boundary (serialisable data only), composing a server page with client islands, `loading.jsx` and Suspense streaming (as simulated), `generateStaticParams` and `generateMetadata` concepts.

## Scope
- Folder `src/worlds/w18-nextjs-data/`.
- About 8–10 challenges: async page that lists products → client-side search island → pass server data into a client component → error boundary with `error.jsx` → dynamic metadata.
- Traps: using hooks in a server component, passing a function across the boundary, fetching in a client component when a server one is enough.
- Simulator must reject hooks in server components with a clear message (extend ticket 007 if needed).

## Acceptance criteria
- [ ] `npm run verify` passes (JS and TS).
- [ ] The simulator error for "useState in a server component" is shown in the preview and tests.
- [ ] README roadmap updated.
