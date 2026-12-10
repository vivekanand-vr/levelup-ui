/** Reference for the fake ShopVerse store API (implemented in public/sandbox/runtime.js, imported as "shopverse"). */
export const API_ROWS: ReadonlyArray<readonly [signature: string, description: string]> = [
  ["products", "Array of 24 products: { id, name, category, brand, price, rating, reviewCount, stock, color, description }"],
  ["categories", "Array of category names"],
  ["customers, orders, reviews", "Small arrays of sample data"],
  ["formatPrice(n)", 'Formats a number as money: formatPrice(1199) → "$1,199.00"'],
  [
    "fetchProducts({ category, search, sort, page, pageSize })",
    'Promise of { items, total, page, pageSize }. sort: "price-asc", "price-desc" or "rating"',
  ],
  ["fetchProduct(id)", "Promise of one product. Rejects if the id doesn't exist"],
  ["searchProducts(query)", "Promise of the products whose name contains query (empty query → [])"],
  ["fetchReviews(productId)", "Promise of the reviews for a product"],
  ["fetchCategories()", "Promise of the category names"],
  ["placeOrder(items)", "items: [{ id, qty }]. Promise of { orderId, total }. Rejects if empty"],
  ["fetchOrders()", "Promise of the signed-in customer's orders, newest first, including those placed with placeOrder"],
  ["addReview(productId, { author, rating, text })", "Promise of the saved review; fetchReviews includes it from then on. Rejects without text"],
  ["login(email, password)", 'Promise of { id, name, email }. The password is always "secret", e.g. aarav@example.com'],
];

export const API_USAGE = `import { products, fetchProducts, formatPrice } from "shopverse";

const { items } = await fetchProducts({ category: "Audio", sort: "price-asc" });`;
