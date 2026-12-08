# 004: World: Redux Toolkit

- **Type:** content
- **Priority:** P1
- **Size:** L
- **Depends on:** 001, 003
- **Labels:** phase-3, new-world, redux

## Summary
Add World 14, teaching Redux Toolkit by moving the ShopVerse cart from Context (World 8) to a store.

## Topics
`configureStore`, `createSlice` (reducers and immer-style updates), `Provider`, `useSelector` / `useDispatch`, selectors and derived data, `createAsyncThunk` for the fake store API, `createEntityAdapter`, when to use Redux vs Context, typed hooks in TS mode.

## Scope
- New folder `src/worlds/w14-redux-toolkit/` with `meta.ts` (`libs: ["@reduxjs/toolkit", "react-redux"]`), `lesson.ts`, `examples.ts` and about 10 challenges in `challenges/`.
- Difficulty curve: counter slice (easy) → cart slice → selectors → async product loading → entity adapter → **boss:** replace the Context cart from World 8 with a Redux store.
- Each challenge: starter that fails, 2–3 solutions, traps for classic mistakes (mutating outside immer, missing `Provider`, selecting a new object every render).
- TS notes for `RootState`, `AppDispatch`, typed hooks.
- Register the world in `src/worlds/index.ts`; add an icon to `components/ui/icons.ts` if needed.

## Acceptance criteria
- [ ] `npm run verify -- 14` passes in JS and TS mode, twice in a row.
- [ ] Every challenge has at least one trap that fails.
- [ ] Tests check behaviour (what the user sees), not the code shape.
- [ ] The lesson examples run in the browser without React warnings.
- [ ] README roadmap table lists the new world.

## Notes
See `docs/AUTHORING.md` for the challenge format and rules. Keep challenge ids stable (`w14-01`, ...) because saved progress is keyed by them.
