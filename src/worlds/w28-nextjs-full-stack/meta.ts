import type { WorldMeta } from "../types";

export const meta: WorldMeta = {
  id: 28,
  title: "Next.js: Full Stack",
  icon: "server",
  tagline: "The server side of Next.js: an API with route handlers, cookies, a proxy that guards pages, cached data, parallel routes and a modal with its own URL.",
  keywords: ["route.js", "NextResponse", "cookies()", "proxy.js", '"use cache"', "cacheTag", "updateTag", "@slot", "intercepting routes"],
  libs: ["zod"],
  // Optional: after Server Actions on the map, outside the unlock chain
  order: 19.5,
  optional: true,
};
