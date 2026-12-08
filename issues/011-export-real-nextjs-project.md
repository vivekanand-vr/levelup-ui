# 011: Export a lesson as a real Next.js project

- **Type:** feature
- **Priority:** P3
- **Size:** L
- **Depends on:** 007
- **Labels:** phase-3, nextjs, tooling

## Summary
Add an "Export as Next.js project" button on Next.js challenges that downloads a zip learners can run with `npm install && npm run dev`, so they see the real framework behind the simulator.

## Scope
- Generate a minimal Next.js project (App Router, Tailwind) from the learner's current files: map the virtual `app/...` files to real paths, add `package.json`, `next.config`, `tsconfig` (TS mode) and a `README` with run steps.
- Include a small `lib/shopverse` module with the same API as the simulator's fake store so imports keep working.
- Zip in the browser (a small library or a hand-written store-only zip writer).
- Pin Next.js, React and Tailwind versions in the generated `package.json`.
- Add a test that the generated file list and `package.json` are correct.

## Acceptance criteria
- [ ] The exported project starts with `npm install && npm run dev` and shows the same pages as the preview.
- [ ] Works in JS and TS mode.
- [ ] Works offline (no network needed to produce the zip).
- [ ] Documented in the lesson and the README.

## Notes
Manually verify with at least three challenges from different Next.js worlds before closing.
