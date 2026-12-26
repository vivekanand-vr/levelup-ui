import type { WorldMeta } from "../types";

export const meta: WorldMeta = {
  id: 27,
  title: "Advanced Redux Toolkit",
  icon: "workflow",
  tagline: "What large Redux apps need: prepared actions, matchers, listeners, cancelled requests, slices loaded on demand and infinite lists.",
  keywords: ["prepare", "addMatcher", "createListenerMiddleware", "condition", "abort", "combineSlices", "injectEndpoints", "selectFromResult", "infiniteQuery"],
  libs: ["@reduxjs/toolkit", "react-redux"],
  // Optional: right after RTK Query on the map, outside the unlock chain
  order: 15.5,
  optional: true,
};
