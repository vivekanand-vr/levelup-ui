# 008: World: Next.js routing and layouts

- **Type:** content
- **Priority:** P2
- **Size:** L
- **Depends on:** 007
- **Labels:** phase-3, new-world, nextjs

## Summary
First of three Next.js worlds. Teach the App Router file conventions.

## Topics
`app/` folder routing, `page` and `layout`, nested layouts, route groups, dynamic routes `[id]`, `Link`, `useRouter`, `usePathname`, `loading`, `error`, `not-found`, metadata basics.

## Scope
- Folder `src/worlds/w17-nextjs-routing/` (use the next free id; see the id note in ticket 013).
- About 8–10 challenges: home page → shared layout with nav → products list → dynamic product page → `not-found` → `loading` skeleton → active link styling with `usePathname`.
- Challenge files are virtual `app/...` paths; tests render routes with the simulator from ticket 007.

## Acceptance criteria
- [ ] `npm run verify` passes for the world (JS and TS).
- [ ] Prompts name every route, text and role the tests check.
- [ ] Lesson clearly marks which parts are simulated and links to the real Next.js docs.
- [ ] README roadmap updated.
