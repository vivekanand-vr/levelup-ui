# 005: World: RTK Query

- **Type:** content
- **Priority:** P2
- **Size:** L
- **Depends on:** 004
- **Labels:** phase-3, new-world, redux

## Summary
Add World 15: data fetching with RTK Query against the fake `shopverse` API.

## Topics
`createApi` with `fakeBaseQuery` (or a `queryFn` wrapping `shopverse`), query hooks and their status flags, caching and deduplication, `providesTags` / `invalidatesTags`, mutations (`placeOrder`), optimistic updates, polling and refetch, compared with `useEffect` fetching from World 6.

## Scope
- Folder `src/worlds/w15-rtk-query/` with lesson, examples and about 8–10 challenges.
- Boss: a product list with search, a detail view and a "place order" mutation that refreshes cached data.
- The store API already delays about 0.6 s in the preview and 20 ms in tests; use `api.failNext` and `api.calls` in tests to check caching and error states.

## Acceptance criteria
- [ ] `npm run verify -- 15` passes (JS and TS, two rounds).
- [ ] Tests prove caching (a second component using the same query does not call the API again) using `api.calls(...)`.
- [ ] Traps cover missing tags (stale data after a mutation) and refetch loops.
- [ ] README roadmap updated.

## Notes
RTK Query ships inside `@reduxjs/toolkit`, so no extra library is needed, only the `@reduxjs/toolkit/query/react` entry point in the sandbox bundle (see ticket 001).
