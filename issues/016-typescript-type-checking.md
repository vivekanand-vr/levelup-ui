# 016: Real type checking in TS mode

- **Type:** feature
- **Priority:** P2
- **Size:** L
- **Depends on:** none
- **Labels:** typescript, editor

## Summary
TS mode only compiles (Sucrase strips types), so learners never see type errors. Load the TypeScript compiler on demand and show diagnostics in the editor.

## Scope
- Load the TypeScript language service lazily (only when TS mode is on and a file is edited); run it in a Web Worker so typing never blocks.
- Provide type definitions for `react`, `react-dom` and `shopverse` (and later each world's libraries) as in-memory files.
- Show errors as CodeMirror diagnostics (`@codemirror/lint`) with squiggles and a short problems list; keep running tests unblocked by type errors, but show a notice.
- Optionally add a challenge type whose tests include "must have no type errors".

## Acceptance criteria
- [ ] A type error in a `.tsx` file shows a red squiggle and message within about a second.
- [ ] No impact on JS mode or first-load size (compiler is a separate lazy chunk).
- [ ] Types for `shopverse` match `public/sandbox/runtime.js`; add a test that keeps them in sync.
- [ ] README "No type checking" limit is removed or updated.

## Notes
The `typescript` package is now the native port (v7) and may not expose the old JS API in the browser; check the current browser-ready options (`@typescript/vfs`, a bundled TS 5.x, or a compiled language service) before choosing.
