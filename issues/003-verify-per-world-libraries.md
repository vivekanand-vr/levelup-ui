# 003: Teach the verifier the per-world libraries

- **Type:** chore
- **Priority:** P1
- **Size:** S
- **Depends on:** 001
- **Labels:** phase-2, tooling

## Summary
`tools/verify.mjs` builds its own `libs` object (`react`, `react-dom`, ...) for running challenges in Node. It must also provide the libraries a world declares, so new worlds can be verified.

## Scope
- Read each world's `libs`, `require()` the matching packages from `node_modules`, and pass them to `runTests` (only the world's own libraries, to catch undeclared imports).
- Make sure the libraries use the same React instance as the verifier (react-redux needs this).
- Report a clear error if a world declares a library that is not installed.

## Acceptance criteria
- [ ] A world importing a declared library verifies; importing an undeclared one fails with the same error the browser shows.
- [ ] `npm run verify` still reports 0 errors for Worlds 0–13.
- [ ] `docs/AUTHORING.md` documents the `libs` field.
