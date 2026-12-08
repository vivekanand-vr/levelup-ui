# 012: World: Capstone (ShopVerse in Next.js + shadcn + RTK)

- **Type:** content
- **Priority:** P3
- **Size:** XL
- **Depends on:** 004, 005, 006, 008, 009, 010
- **Labels:** phase-3, new-world, capstone

## Summary
A final multi-file project that combines everything: a ShopVerse storefront with Next.js routing, shadcn/ui components and a Redux Toolkit cart.

## Scope
- Folder `src/worlds/w20-capstone/` with 6–8 large boss-level challenges, each building on the last: catalogue pages, product page, cart store, cart UI with shadcn components, checkout with a Server Action, polish.
- Starter projects are large; consider "checkpoint" starters so a stuck learner can continue from a known good state.
- Prompts act like tickets from a team ("As a shopper I can ...").
- Final screen: show a summary of what was built, and offer the export from ticket 011.

## Acceptance criteria
- [ ] `npm run verify` passes (JS and TS).
- [ ] Every challenge is solvable using only what Worlds 0–19 taught.
- [ ] Tests stay within the 8-second per-test limit; document anything slower.
- [ ] README roadmap updated and a "course complete" state added to the map.
