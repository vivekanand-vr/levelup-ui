# 019: Daily challenge, achievements and speed runs

- **Type:** feature
- **Priority:** P3
- **Size:** L
- **Depends on:** none
- **Labels:** engagement, app

## Summary
Add game features that bring learners back: a daily challenge, achievement badges and timed speed runs.

## Scope
- **Daily challenge:** pick one challenge per calendar day deterministically (hash of the date, so it works offline), shown on the map with a bonus XP multiplier. Extends the existing streak (`days`).
- **Achievements:** a list of badges with rules evaluated from progress, for example "First solve", "7-day streak", "Solved a boss without hints", "Finished World N". Show unlocks with a toast and a badges page.
- **Speed runs:** replay a solved challenge against a timer; store the best time per challenge.
- Pure rules in `src/core/` with unit tests; state in a new Redux slice, persisted in the existing save.

## Acceptance criteria
- [ ] Daily challenge is stable for a given date and changes at local midnight.
- [ ] Achievements are granted once and survive reload and import / export.
- [ ] Speed-run times are stored per mode (JS / TS), like drafts.
- [ ] Old saves load without these fields.

## Notes
Consider splitting into three PRs, one per feature.
