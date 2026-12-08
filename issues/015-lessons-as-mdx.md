# 015: Write lessons as MDX

- **Type:** enhancement
- **Priority:** P3
- **Size:** L
- **Depends on:** none (easier after 014)
- **Labels:** content, authoring

## Summary
Lessons are HTML strings with CSS classes (`tip`, `warn`, `ts-note`) and `data-example` placeholders. Move them to MDX so authors use real components and plain Markdown.

## Why
No more escaping `&lt;` and `&gt;`, interactive pieces become possible (quizzes, diagrams, live sliders), and content gets type checking and editor support.

## Scope
- Add the MDX toolchain to Vite (`@mdx-js/rollup`).
- Components: `<Example name="counter" />`, `<Tip>`, `<Warn>`, `<Info>`, `<TsNote>`, plus a first interactive one such as `<Quiz>`.
- Change a world's `lesson.ts` to `lesson.mdx` (and the `World` type to hold a component or a loader).
- Write a one-off script to convert one existing lesson (start with World 0), review the output by hand, then convert the rest in a separate PR.
- Keep `npm run verify` checking that every `<Example name>` exists in `examples.ts`.

## Acceptance criteria
- [ ] World 0's lesson renders the same content as before, with no `dangerouslySetInnerHTML` for lessons.
- [ ] The TypeScript-only notes still show only in TS mode.
- [ ] `docs/AUTHORING.md` explains the MDX format.
