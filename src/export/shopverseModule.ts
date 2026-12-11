import runtime from "../../public/sandbox/runtime.js?raw";

const START = "function createShopverse() {";
const END = "\n  // ------------------------------------------------------------------- expect";

/** Every name the sandbox's "shopverse" module exports (the fake store API); a test checks this against the runtime. */
export const SHOPVERSE_EXPORTS = [
  "products",
  "categories",
  "customers",
  "orders",
  "reviews",
  "formatPrice",
  "fetchProducts",
  "fetchProduct",
  "searchProducts",
  "fetchReviews",
  "fetchCategories",
  "placeOrder",
  "fetchOrders",
  "addReview",
  "login",
] as const;

/**
 * Source of `lib/shopverse.js` in an exported project: the sandbox's own fake store (the function is cut out of
 * public/sandbox/runtime.js, so the two can never differ) behind the same named exports, with a short delay.
 */
export function shopverseModuleSource(): string {
  const from = runtime.indexOf(START);
  const to = runtime.indexOf(END, from);
  if (from < 0 || to < 0) throw new Error("public/sandbox/runtime.js no longer has createShopverse() between its section markers");
  const body = runtime
    .slice(from, to)
    .split("\n")
    .map((line) => (line.startsWith("  ") ? line.slice(2) : line))
    .join("\n")
    .trimEnd();
  return `// The ShopVerse fake store API: the same module the LevelUp UI sandbox offers as "shopverse".
// It lives in this server process, so orders and reviews you add last until the dev server restarts.

${body}

const { api, control } = createShopverse();
control.setDelay(300); // each call takes about 300 ms, like a slow network

export const { ${SHOPVERSE_EXPORTS.join(", ")} } = api;
export default api;
`;
}
