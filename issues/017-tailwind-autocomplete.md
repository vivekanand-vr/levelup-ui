# 017: Tailwind class autocomplete in the editor

- **Type:** enhancement
- **Priority:** P3
- **Size:** M
- **Depends on:** none
- **Labels:** editor, tailwind

## Summary
Suggest Tailwind utility classes while typing inside `className="..."`, including variants such as `hover:` and `md:`.

## Scope
- A CodeMirror completion source (`@codemirror/autocomplete`) that activates inside `className` strings (and `clsx` / template strings if easy).
- Source the class list from Tailwind v4: generate a static list of utilities and variants at build time (a script), rather than shipping the compiler.
- Show a colour swatch or short CSS preview next to colour and spacing classes where cheap.
- Do not slow typing; build the lookup lazily and cache it.

## Acceptance criteria
- [ ] Typing `bg-bl` inside `className="..."` suggests `bg-blue-500`, etc.
- [ ] Variants complete after `hover:` / `md:`.
- [ ] No suggestions outside class strings.
- [ ] Works in challenges and the Playground; unit test for the completion source.
