# 001: Let each world declare importable libraries

- **Type:** feature
- **Priority:** P1
- **Size:** L
- **Depends on:** none
- **Labels:** phase-2, sandbox

## Summary
Today learner code and tests can import only `react`, `react-dom`, `react-dom/client` and `shopverse`. Let a world declare extra libraries (for example `@reduxjs/toolkit`, `react-redux`) that its challenges and lesson examples can import.

## Why
Every new world in Phase 3 needs a library the sandbox does not have. This is the blocker for tickets 004–013.

## Scope
- Add `libs?: string[]` to `WorldMeta` in `src/worlds/types.ts` (names of libraries the world needs).
- Extend `tools/build-sandbox-vendor.mjs` to bundle each optional library into its own file under `public/sandbox/vendor/libs/`, built against the **one shared React copy** (the existing `sharedReact` esbuild plugin does this for Testing Library).
- Extend `public/sandbox/runtime.js` (`createRequire`) so `libs` can include the optional libraries, and update the "Cannot find module" message to list them.
- Extend `public/sandbox/sandbox.js` and `src/sandbox/protocol.ts`: the `preview` and `test` messages carry the list of libraries to load; the sandbox loads them before running.
- Pass the right list from the app: `Workspace`, `ExamplePreview` (`usePreview`) and `runTestsInFrame`.
- Playground: allow every bundled library.

## Acceptance criteria
- [ ] A world with `libs: ["@reduxjs/toolkit"]` can `import { createSlice } from "@reduxjs/toolkit"` in a challenge, a lesson example and the preview.
- [ ] A library not declared by the world still fails with a clear "Cannot find module" message.
- [ ] Only one copy of React exists in the sandbox (hooks from a library work with the learner's components).
- [ ] Existing worlds behave exactly as before; `npm run verify` still passes.
- [ ] Unit test for the protocol message and for the module resolver.

## Notes
- Keep the sandbox framework-free; it is shared with `tools/verify.mjs`.
- Pin library versions in `package.json` so lessons do not drift.
