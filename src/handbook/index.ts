import type { FunctionComponent } from "react";
import type { MDXComponents } from "mdx/types";

/**
 * The Handbook: theory pages for everything a frontend engineer needs that a challenge in the browser cannot teach
 * (servers, builds, teams, production), plus reference pages. Each page is `pages/<slug>.mdx`, loaded when it is opened.
 * To add a page, write the file and list it here; a test checks that both exist.
 */
export interface HandbookPage {
  /** The file name in `pages/` and the end of the URL: #/handbook/<slug>. Never rename one: lessons link to it. */
  slug: string;
  title: string;
  summary: string;
  /** Extra words the search finds the page by. */
  keywords: string[];
  /** Worlds in which to practise the topic. */
  practice?: number[];
}

export interface HandbookChapter {
  title: string;
  icon: string;
  pages: HandbookPage[];
}

export const HANDBOOK: readonly HandbookChapter[] = [
  {
    title: "Web foundations",
    icon: "code-xml",
    pages: [
      { slug: "html-semantics", title: "HTML that means something", summary: "The right element for the job, page structure, forms and the head.", keywords: ["semantic", "landmarks", "button", "form", "meta", "dialog"], practice: [0, 5] },
      { slug: "css-layout", title: "CSS and layout", summary: "The cascade, the box model, flexbox, grid, positioning and stacking.", keywords: ["specificity", "box model", "flexbox", "grid", "position", "z-index"], practice: [1] },
      { slug: "modern-css", title: "Modern CSS", summary: "Custom properties, container queries, :has(), nesting, layers and fluid sizes.", keywords: ["variables", "container query", "clamp", "layer", "nesting", "logical properties", "view transitions"], practice: [1] },
      { slug: "javascript-essentials", title: "JavaScript essentials", summary: "The language features React code uses on every line.", keywords: ["destructuring", "spread", "closures", "modules", "immutability", "array methods", "equality"], practice: [2, 3] },
      { slug: "async-javascript", title: "Async JavaScript", summary: "The event loop, promises, async/await, running things in parallel and cancelling them.", keywords: ["event loop", "microtask", "promise", "await", "AbortController", "debounce", "race condition"], practice: [6] },
      { slug: "dom-and-events", title: "The DOM and events", summary: "What React does for you: nodes, event propagation, observers and the rendering pipeline.", keywords: ["bubbling", "delegation", "IntersectionObserver", "reflow", "layout", "paint", "portal"], practice: [7, 24] },
      { slug: "http-and-apis", title: "HTTP and APIs", summary: "Requests, status codes, headers, caching, CORS, REST and GraphQL.", keywords: ["fetch", "REST", "GraphQL", "CORS", "status codes", "Cache-Control", "pagination", "idempotent"], practice: [6, 28] },
      { slug: "browser-storage", title: "Browser storage", summary: "Cookies, localStorage, sessionStorage, IndexedDB and the URL: what goes where.", keywords: ["cookie", "localStorage", "sessionStorage", "IndexedDB", "URL state"], practice: [9, 28] },
    ],
  },
  {
    title: "TypeScript",
    icon: "file-type",
    pages: [
      { slug: "typescript-basics", title: "TypeScript basics", summary: "Types, unions, narrowing, generics and the compiler options that matter.", keywords: ["interface", "type", "union", "narrowing", "generics", "unknown", "any", "strict", "tsconfig"] },
      { slug: "typescript-react", title: "TypeScript with React", summary: "Typing props, events, refs, state, context, generic components and Redux.", keywords: ["props", "ReactNode", "ComponentProps", "useState", "event types", "generic component", "PayloadAction"] },
      { slug: "typescript-advanced", title: "Advanced TypeScript", summary: "Mapped and conditional types, satisfies, branded types and types at the edges of an app.", keywords: ["keyof", "infer", "mapped types", "conditional types", "satisfies", "as const", "utility types", "brand"] },
    ],
  },
  {
    title: "React in depth",
    icon: "atom",
    pages: [
      { slug: "react-hooks-reference", title: "Hooks reference", summary: "Every hook in React 19 on one page: what it is for and the mistake people make with it.", keywords: ["useState", "useEffect", "useRef", "useMemo", "useTransition", "useEffectEvent", "use", "useOptimistic"], practice: [4, 6, 9, 12, 24] },
      { slug: "react-rendering", title: "How React renders", summary: "Render and commit, keys, batching, when components re-render, and the React Compiler.", keywords: ["reconciliation", "virtual DOM", "fiber", "keys", "batching", "memo", "compiler", "Strict Mode", "hydration"], practice: [10] },
      { slug: "rendering-strategies", title: "Rendering strategies", summary: "CSR, SSR, SSG, ISR, streaming and Server Components, and when each one fits.", keywords: ["client-side rendering", "server-side rendering", "static", "ISR", "streaming", "RSC", "hydration", "islands"], practice: [18] },
      { slug: "state-management", title: "Choosing a state tool", summary: "Local state, URL, Context, Redux, Zustand, TanStack Query: a decision guide.", keywords: ["Redux", "Zustand", "Context", "server state", "client state", "Jotai", "TanStack Query", "MobX"], practice: [8, 14, 15, 22, 23] },
      { slug: "redux-architecture", title: "Redux in a large app", summary: "Folder structure, typed hooks, login with token refresh, streaming updates, persistence and tests.", keywords: ["feature folders", "RTK Query", "token refresh", "WebSocket", "persist", "saga", "legacy Redux", "migration"], practice: [14, 15, 27] },
    ],
  },
  {
    title: "Next.js in depth",
    icon: "server",
    pages: [
      { slug: "next-caching", title: "Caching in Next.js", summary: "Cache Components and \"use cache\", the older fetch options, and how to refresh data.", keywords: ["use cache", "cacheLife", "cacheTag", "revalidate", "ISR", "PPR", "force-dynamic", "stale"], practice: [18, 19, 28] },
      { slug: "next-auth", title: "Authentication and authorization", summary: "Sessions, OAuth, proxy.js, a data access layer, roles and safe Server Actions.", keywords: ["login", "session", "JWT", "OAuth", "proxy", "middleware", "Auth.js", "roles", "passkeys"], practice: [28] },
      { slug: "next-advanced-routing", title: "Advanced routing", summary: "Route groups, templates, parallel and intercepting routes, redirects and rewrites.", keywords: ["route groups", "template", "parallel routes", "intercepting routes", "catch-all", "redirect", "rewrite"], practice: [17, 28] },
      { slug: "next-assets-and-seo", title: "Images, fonts and SEO", summary: "next/image, next/font, next/script, metadata, sitemaps and social cards.", keywords: ["next/image", "next/font", "Script", "metadata", "Open Graph", "sitemap", "robots", "structured data"], practice: [18] },
      { slug: "next-deployment", title: "Environment and deployment", summary: "Environment variables, Node servers, Docker, static export, databases and checks before launch.", keywords: ["env", "NEXT_PUBLIC", "Docker", "standalone", "static export", "Vercel", "instrumentation", "database"] },
      { slug: "next-testing", title: "Testing Next.js apps", summary: "What to test with Vitest, what with Playwright, and how to test route handlers and actions.", keywords: ["Vitest", "Playwright", "route handler", "Server Action", "end-to-end"], practice: [25] },
    ],
  },
  {
    title: "Engineering",
    icon: "wrench",
    pages: [
      { slug: "tooling", title: "Tooling", summary: "npm, lockfiles, semantic versions, Vite and bundlers, ESLint, Prettier and starting a project.", keywords: ["npm", "package.json", "semver", "Vite", "bundler", "tree shaking", "ESLint", "Prettier", "source maps"] },
      { slug: "git-and-code-review", title: "Git and code review", summary: "Branches, good commits, rebasing, conflicts, pull requests and useful reviews.", keywords: ["commit", "branch", "rebase", "merge", "pull request", "conflict", "conventional commits"] },
      { slug: "ci-cd", title: "CI/CD", summary: "Checks on every push, preview deployments, releases, feature flags and rolling back.", keywords: ["GitHub Actions", "pipeline", "preview", "rollback", "feature flags", "canary"] },
      { slug: "testing-strategy", title: "Testing strategy", summary: "What to test at which level, MSW for the network, Playwright for the browser, and flaky tests.", keywords: ["unit", "integration", "end-to-end", "MSW", "Playwright", "coverage", "visual regression", "flaky"], practice: [25] },
      { slug: "architecture", title: "Frontend architecture", summary: "Feature folders, dependency rules, layers, monorepos and micro-frontends.", keywords: ["folder structure", "features", "monorepo", "Turborepo", "micro-frontends", "boundaries", "barrel files"], practice: [11, 13, 20] },
      { slug: "design-systems", title: "Design systems", summary: "Tokens, components with variants, Storybook, theming and documentation.", keywords: ["tokens", "Storybook", "variants", "theme", "dark mode", "shadcn", "Radix", "Figma"], practice: [1, 16] },
      { slug: "debugging", title: "Debugging", summary: "A method that works, the browser's DevTools, React DevTools and common React errors.", keywords: ["breakpoint", "DevTools", "React DevTools", "hydration mismatch", "infinite loop", "network tab"] },
      { slug: "frontend-system-design", title: "Frontend system design", summary: "A way to plan a feature, or answer an interview question, from requirements to trade-offs.", keywords: ["interview", "requirements", "autocomplete", "infinite feed", "trade-offs", "API design"], practice: [13, 20] },
    ],
  },
  {
    title: "Quality in production",
    icon: "gauge",
    pages: [
      { slug: "accessibility", title: "Accessibility", summary: "Keyboard, names and roles, focus, contrast, live regions, and how to test for them.", keywords: ["a11y", "ARIA", "WCAG", "keyboard", "focus", "screen reader", "contrast"], practice: [5, 16] },
      { slug: "performance", title: "Web performance", summary: "Core Web Vitals, bundle size, images, long tasks, rendering, and measuring before you change anything.", keywords: ["Core Web Vitals", "LCP", "INP", "CLS", "code splitting", "Lighthouse", "bundle", "virtualization"], practice: [10] },
      { slug: "security", title: "Frontend security", summary: "XSS, CSRF, Content Security Policy, tokens, dependencies and secrets.", keywords: ["XSS", "CSRF", "CSP", "sanitize", "secrets", "supply chain", "clickjacking", "open redirect"], practice: [28] },
      { slug: "internationalization", title: "Internationalization", summary: "Translations, plurals, dates, currencies, right-to-left text and routes per language.", keywords: ["i18n", "l10n", "Intl", "plural", "RTL", "locale", "currency", "timezone"] },
      { slug: "monitoring", title: "Monitoring and analytics", summary: "Error reports, real-user metrics, logs, analytics with consent, and experiments.", keywords: ["Sentry", "error tracking", "RUM", "web-vitals", "analytics", "A/B test", "logging", "consent"] },
      { slug: "pwa-and-realtime", title: "Offline and real-time", summary: "Service workers, installable apps, WebSockets, server-sent events and polling.", keywords: ["PWA", "service worker", "manifest", "WebSocket", "SSE", "polling", "offline", "push"], practice: [15] },
      { slug: "animation", title: "Animation", summary: "CSS transitions, view transitions, Motion, gestures, and respecting reduced motion.", keywords: ["transition", "keyframes", "Motion", "Framer Motion", "View Transitions", "reduced motion", "FLIP"], practice: [1] },
    ],
  },
];

/** Every page in reading order. */
export const HANDBOOK_PAGES: readonly HandbookPage[] = HANDBOOK.flatMap((c) => c.pages);
export const getHandbookPage = (slug: string): HandbookPage | undefined => HANDBOOK_PAGES.find((p) => p.slug === slug);

/** Pages that contain every word of the query in their title, summary, keywords or chapter. */
export function searchHandbook(query: string): HandbookChapter[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [...HANDBOOK];
  return HANDBOOK.map((chapter) => ({
    ...chapter,
    pages: chapter.pages.filter((p) => {
      const text = [p.title, p.summary, chapter.title, ...p.keywords].join(" ").toLowerCase();
      return words.every((w) => text.includes(w));
    }),
  })).filter((c) => c.pages.length > 0);
}

export type HandbookContent = FunctionComponent<{ components?: MDXComponents }>;
const modules = import.meta.glob<{ default: HandbookContent }>("./pages/*.mdx");

/** The slugs that have a file. */
export const handbookFiles = (): string[] => Object.keys(modules).map((f) => f.replace("./pages/", "").replace(".mdx", ""));

export function loadHandbookPage(slug: string): Promise<HandbookContent> {
  const importer = modules[`./pages/${slug}.mdx`];
  return importer ? importer().then((m) => m.default) : Promise.reject(new Error(`No handbook page "${slug}"`));
}
