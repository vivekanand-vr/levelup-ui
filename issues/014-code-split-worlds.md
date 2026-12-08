# 014: Load each world on demand

- **Type:** enhancement
- **Priority:** P2
- **Size:** M
- **Depends on:** none
- **Labels:** performance, app

## Summary
The whole course is one bundle (about 500 kB gzip). Load each world's content (`lesson`, `examples`, `challenges`) only when it is opened.

## Why
First load stays small as Phase 3 adds many more worlds.

## Scope
- Split the registry into **light metadata** (id, title, icon, tagline, keywords, challenge ids, titles, difficulties) loaded eagerly, and **heavy content** (prompt, files, tests, solutions, lesson) loaded with `import()` per world.
- The map, XP totals, ranks, unlocking, the sidebar and "Practice" need only the light part. Generate it at build time (a small script or Vite plugin) or keep a hand-maintained `index` per world and test that it matches.
- Add a loading state to `LessonPage` and `ChallengeView`; prefetch the next challenge or world.
- Keep `tools/verify.mjs` working (it bundles all worlds with esbuild).
- Update `src/core/catalog.ts`, which currently imports everything synchronously.

## Acceptance criteria
- [ ] Initial JS for the map page drops substantially (record before and after sizes in the PR).
- [ ] Opening a world fetches only that world's chunk.
- [ ] Deep links such as `#/w/4/c/w4-03` still work on a cold load.
- [ ] Unit tests for the catalog and routing still pass; add one for the loading state.
