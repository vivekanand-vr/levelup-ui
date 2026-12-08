# 010: World: Next.js Server Actions

- **Type:** content
- **Priority:** P2
- **Size:** L
- **Depends on:** 009
- **Labels:** phase-3, new-world, nextjs

## Summary
Third Next.js world: mutations with Server Actions, forms and revalidation.

## Topics
`"use server"` functions, `<form action={fn}>`, `FormData`, `useActionState` and `useFormStatus` (from World 12, now with a server), validation errors returned from an action, `revalidatePath`, `redirect`, optimistic UI with `useOptimistic`.

## Scope
- Folder `src/worlds/w19-nextjs-actions/`.
- Simulator: treat a `"use server"` function as an async call into the fake store (with the usual delay); implement `revalidatePath` as "re-render the affected server components".
- About 8–10 challenges: contact form → add to cart action → validation with `useActionState` → pending state → revalidate after order → boss: checkout flow with server validation.

## Acceptance criteria
- [ ] `npm run verify` passes (JS and TS).
- [ ] Tests can assert pending states (`api.setDelay`) and failures (`api.failNext`).
- [ ] The lesson states plainly that actions run in the simulator, not on a real server, and points to ticket 011's export for the real thing.
- [ ] README roadmap updated.
