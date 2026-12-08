# 006: World: shadcn/ui

- **Type:** content
- **Priority:** P2
- **Size:** XL
- **Depends on:** 001, 003
- **Labels:** phase-3, new-world, ui

## Summary
Add a world that teaches shadcn/ui. shadcn is copy-paste component code built on Radix and Tailwind, not an installable package, so learners work with real `components/ui/*` files.

## Topics
`cn()` with `clsx` + `tailwind-merge`, variants with `class-variance-authority`, Radix primitives and accessibility, theming with CSS variables (light and dark), Button, Card, Input, Dialog, Select, Form with validation, composing and customising a copied component.

## Scope
- Libraries (declared in `libs`): `class-variance-authority`, `clsx`, `tailwind-merge`, the needed `@radix-ui/*` packages, `lucide-react`.
- Challenges ship a ready `components/ui/*` folder as starter files (copied from shadcn, trimmed). Learners edit and compose them.
- The preview already runs Tailwind v4 in the browser; make sure the shadcn theme variables (`--background`, `--primary`, ...) and the `dark` class work inside the sandbox page.
- Lesson explains the CLI (`npx shadcn@latest add button`) even though it cannot run in the page.
- Boss: a ShopVerse product card + quick-view dialog + order form.

## Acceptance criteria
- [ ] `npm run verify` passes for the world (JS and TS).
- [ ] Dark mode toggle in the preview bar switches the shadcn theme.
- [ ] Tests use roles and labels (Radix portals render outside the app root; assert with `screen`, not `container`).
- [ ] Bundle size of the world's libraries is reported in the PR and loaded lazily (ticket 002).

## Notes
Check license headers: shadcn/ui is MIT; keep attribution in the lesson.
