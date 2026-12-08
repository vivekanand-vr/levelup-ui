# 013: Worlds: React Router, TanStack Query, Zustand

- **Type:** content
- **Priority:** P3
- **Size:** L
- **Depends on:** 001, 003
- **Labels:** phase-3, new-world

## Summary
Three optional worlds that fit between the core React course and the Redux world: client-side routing, server-state caching and a lightweight store.

## Scope
- **React Router:** routes, nested routes, `Link` / `NavLink`, params, `useNavigate`, loaders and actions (data router, using `createMemoryRouter` in the sandbox).
- **TanStack Query:** `useQuery`, keys, caching, `useMutation`, invalidation; compare with World 6 and with RTK Query (ticket 005).
- **Zustand:** `create`, selectors, middleware (`persist`); compare with Context and Redux.
- Each world about 8 challenges, using `libs` (ticket 001).

## Important: world ids
Worlds are ordered by `id`, unlocking depends on that order, and saved progress is keyed by challenge ids like `w4-03`. **Do not renumber existing worlds.** Either give these worlds new ids after the current last world and add an explicit `order` field to `WorldMeta` for the map and unlock chain, or append them at the end. Decide this before starting and note it in `docs/AUTHORING.md`.

## Acceptance criteria
- [ ] `npm run verify` passes for each new world.
- [ ] Existing progress and challenge ids are unaffected (add a test that loads an old save and checks unlocking).
- [ ] README roadmap updated.
