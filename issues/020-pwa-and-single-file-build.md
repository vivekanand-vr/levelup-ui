# 020: Installable PWA and a `file://` single-file build

- **Type:** enhancement
- **Priority:** P3
- **Size:** M
- **Depends on:** none (simpler after 014 is decided)
- **Labels:** distribution

## Summary
Two ways to use the app offline: install it as a PWA, and (optionally) produce one HTML file that opens by double-click, as the first version did.

## Scope
- **PWA:** web manifest, icons, and a service worker that precaches the app and `public/sandbox/**` (the sandbox iframe and its vendor scripts must be cached too). Show an "update available" prompt.
- **Single file (optional):** a separate build target that inlines the app. Browsers block module scripts on `file://`, so use an IIFE build; the sandbox iframe must also work from `file://` (it did in the first version because it used plain scripts).
- Decide how the single-file build and per-world code splitting (ticket 014) coexist; document the trade-off.

## Acceptance criteria
- [ ] After one visit, the app works with the network off, including the preview and test runs.
- [ ] Lighthouse PWA checks pass.
- [ ] Single-file build (if done) opens from disk and passes a manual smoke test: map, a challenge, run tests.
- [ ] README setup section updated.
