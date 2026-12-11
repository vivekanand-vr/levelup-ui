import type { WorldMeta } from "../types";

export const meta: WorldMeta = {
  id: 23,
  title: "Zustand",
  icon: "package",
  tagline: "A tiny store without providers: create, selectors, actions, persist middleware, and when to choose it over Context or Redux.",
  keywords: ["create", "selector", "set", "get", "persist", "shallow"],
  libs: ["zustand"],
  // An optional world: it sits between World 13 and Redux Toolkit on the map without being part of the unlock chain
  order: 13.3,
  optional: true,
};
