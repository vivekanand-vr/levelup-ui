/**
 * Type declarations for the fake store API (the "shopverse" module). They describe public/sandbox/runtime.js;
 * src/test/typecheck/shopverseTypes.test.ts fails when the two drift apart.
 */
export const SHOPVERSE_DTS = `declare module "shopverse" {
  export interface Product {
    id: number;
    name: string;
    category: string;
    brand: string;
    price: number;
    rating: number;
    reviewCount: number;
    stock: number;
    color: string;
    description: string;
  }
  export interface Customer {
    id: number;
    name: string;
    email: string;
    city: string;
    tier: string | null;
  }
  export interface Order {
    id: number;
    customerId: number;
    date: string;
    status: string;
    total: number;
  }
  export interface Review {
    id: number;
    productId: number;
    author: string;
    rating: number;
    text: string;
  }
  export interface FetchProductsOptions {
    category?: string;
    search?: string;
    sort?: "price-asc" | "price-desc" | "rating";
    page?: number;
    pageSize?: number;
  }
  export interface ProductPage {
    items: Product[];
    total: number;
    page: number;
    pageSize: number;
  }
  export interface OrderLine {
    id: number;
    qty?: number;
  }
  export interface NewReview {
    author?: string;
    rating?: number;
    text?: string;
  }

  export const products: Product[];
  export const categories: string[];
  export const customers: Customer[];
  export const orders: Order[];
  export const reviews: Review[];

  export function formatPrice(n: number): string;
  export function fetchProducts(options?: FetchProductsOptions): Promise<ProductPage>;
  export function fetchProduct(id: number | string): Promise<Product>;
  export function searchProducts(query: string): Promise<Product[]>;
  export function fetchReviews(productId: number | string): Promise<Review[]>;
  export function fetchCategories(): Promise<string[]>;
  export function placeOrder(items: OrderLine[]): Promise<{ orderId: number; total: number }>;
  export function fetchOrders(): Promise<Order[]>;
  export function addReview(productId: number | string, review?: NewReview): Promise<Review>;
  export function login(email: string, password: string): Promise<{ id: number; name: string; email: string }>;
}
`;
