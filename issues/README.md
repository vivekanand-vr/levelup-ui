# Issues

Tickets for the "Future enhancements" in the root README. Each file is one issue: copy its content into your tracker, or work from the file directly.

**Sizes:** S = under a day, M = 1–3 days, L = about a week, XL = more than a week.
**Priority:** P1 unblocks other work, P2 valuable, P3 nice to have.

## Phase 2: per-world libraries

| # | Ticket | Size | Priority | Depends on |
|---|---|---|---|---|
| [001](001-sandbox-per-world-libraries.md) | Let each world declare importable libraries | L | P1 | none |
| [002](002-lazy-load-world-libraries.md) | Load a world's libraries only when it opens | M | P2 | 001 |
| [003](003-verify-per-world-libraries.md) | Teach the verifier the per-world libraries | S | P1 | 001 |

## Phase 3: new worlds

| # | Ticket | Size | Priority | Depends on |
|---|---|---|---|---|
| [004](004-world-redux-toolkit.md) | World: Redux Toolkit | L | P1 | 001, 003 |
| [005](005-world-rtk-query.md) | World: RTK Query | L | P2 | 004 |
| [006](006-world-shadcn-ui.md) | World: shadcn/ui | XL | P2 | 001, 003 |
| [007](007-nextjs-simulator.md) | Next.js simulator engine | XL | P1 | 001 |
| [008](008-world-nextjs-routing.md) | World: Next.js routing and layouts | L | P2 | 007 |
| [009](009-world-nextjs-data-and-server-components.md) | World: Next.js data and Server Components | L | P2 | 008 |
| [010](010-world-nextjs-server-actions.md) | World: Next.js Server Actions | L | P2 | 009 |
| [011](011-export-real-nextjs-project.md) | Export a lesson as a real Next.js project | L | P3 | 007 |
| [012](012-world-capstone.md) | World: Capstone (ShopVerse in Next.js + shadcn + RTK) | XL | P3 | 004–006, 008–010 |
| [013](013-extra-worlds-router-tanstack-zustand.md) | Worlds: React Router, TanStack Query, Zustand | L | P3 | 001, 003 |

## Platform and quality

| # | Ticket | Size | Priority | Depends on |
|---|---|---|---|---|
| [014](014-code-split-worlds.md) | Load each world on demand | M | P2 | none |
| [015](015-lessons-as-mdx.md) | Write lessons as MDX | L | P3 | none |
| [016](016-typescript-type-checking.md) | Real type checking in TS mode | L | P2 | none |
| [017](017-tailwind-autocomplete.md) | Tailwind class autocomplete in the editor | M | P3 | none |

## Engagement

| # | Ticket | Size | Priority | Depends on |
|---|---|---|---|---|
| [018](018-spaced-repetition-practice.md) | Spaced-repetition Practice | M | P2 | none |
| [019](019-daily-challenge-achievements-speedruns.md) | Daily challenge, achievements and speed runs | L | P3 | none |
| [020](020-pwa-and-single-file-build.md) | Installable PWA and a `file://` single-file build | M | P3 | none |

## Suggested order

014 → 001 → 003 → 002 → 004 → 005 → 006 → 007 → 008 → 009 → 010 → 012. The rest can be picked up at any time.
