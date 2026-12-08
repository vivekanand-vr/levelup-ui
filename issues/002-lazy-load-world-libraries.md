# 002: Load a world's libraries only when it opens

- **Type:** enhancement
- **Priority:** P2
- **Size:** M
- **Depends on:** 001
- **Labels:** phase-2, performance, sandbox

## Summary
Optional libraries from ticket 001 should be fetched only when a world that needs them is opened, not at first page load.

## Why
Redux Toolkit, Radix and similar libraries are large. Learners in Worlds 0–13 should not pay for them.

## Scope
- Load a library script inside the sandbox frame on first use (a dynamic `<script>` injection keyed by library name), cache it for later runs in the same frame.
- Show a short "Loading libraries…" state in the preview and in the test run while a script loads.
- Keep the first-load size of the app unchanged (measure with `npm run build`).
- Make sure test frames (a fresh frame per run) do not re-download on every run: rely on the browser HTTP cache and set cache-friendly file names.

## Acceptance criteria
- [ ] Network tab shows no optional library requests on the map page or in Worlds 0–13.
- [ ] First open of a library world shows a loading state, then works; the second run is instant.
- [ ] A failed load shows an actionable error, not a blank preview.
- [ ] Test runs time out cleanly if a library never loads.

## Notes
Works offline once built, because the files are static assets served with the app.
