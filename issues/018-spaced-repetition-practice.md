# 018: Spaced-repetition Practice

- **Type:** feature
- **Priority:** P2
- **Size:** M
- **Depends on:** none
- **Labels:** learning, app

## Summary
The Practice button picks a random challenge (leaning 60% to unsolved ones, see `src/core/practice.ts`). Make it smart: bring back challenges the learner found hard, at growing intervals.

## Scope
- Record per-challenge review data in the `progress` slice: used hints, revealed solution, number of test runs before passing, last practised date, next due date, interval.
- A simple scheduler (SM-2 or Leitner boxes) in `src/core/`, pure and unit-tested.
- Practice picks due challenges first, then unsolved, then random; show why ("Due for review", "New").
- A small "Due today" count in the top bar or on the map.
- Persist in the same `localStorage` save; old saves load without review data.

## Acceptance criteria
- [ ] A challenge solved with a hint comes back sooner than one solved cleanly.
- [ ] Scheduler has unit tests for intervals and for loading old saves.
- [ ] Export / import of progress includes the review data.
