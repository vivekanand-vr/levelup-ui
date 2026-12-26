import type { Examples } from "../types";

const code = (source: string, file: string) => ({ code: source, file, norun: true });

export const examples: Examples = {
  route: code(`// app/api/products/[id]/route.js  →  GET /api/products/7, DELETE /api/products/7
import { db } from "@/lib/db";

export async function GET(request, { params }) {
  const { id } = await params;
  const product = await db.product.find(id);
  if (!product) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(product);
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  await requireAdmin();
  await db.product.delete(id);
  return new Response(null, { status: 204 });
}`, "app/api/products/[id]/route.js"),
  validate: code(`import { z } from "zod";

const orderSchema = z.object({
  productId: z.number().int(),
  qty: z.number().int().min(1).max(10),
});

export async function POST(request) {
  const body = await request.json().catch(() => null);   // the body may not even be JSON
  const result = orderSchema.safeParse(body);
  if (!result.success) {
    return Response.json({ errors: z.flattenError(result.error).fieldErrors }, { status: 400 });
  }
  const order = await createOrder(result.data);           // only checked data gets here
  return Response.json(order, { status: 201 });
}`, "app/api/orders/route.js"),
  cookies: code(`// app/actions.js
"use server";
import { cookies } from "next/headers";

export async function setCurrency(formData) {
  const cookieStore = await cookies();
  cookieStore.set("currency", String(formData.get("currency")), { maxAge: 60 * 60 * 24 * 365 });
}

// app/products/page.jsx
export default async function ProductsPage() {
  const currency = (await cookies()).get("currency")?.value ?? "USD";
  // …
}`, "app/actions.js"),
  proxy: code(`// proxy.js, next to the app folder
import { NextResponse } from "next/server";

export function proxy(request) {
  if (!request.cookies.has("session")) {
    const url = new URL("/login", request.url);
    url.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();   // go on to the page
}

// Which paths it runs for. Without this: every request, images and scripts included
export const config = { matcher: ["/account/:path*"] };`, "proxy.js"),
  cache: code(`// lib/products.js
import { cacheLife, cacheTag } from "next/cache";

export async function getProduct(id) {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "product-" + id);
  return db.product.find(id);
}

// app/admin/actions.js
"use server";
import { updateTag } from "next/cache";

export async function changePrice(id, price) {
  await requireAdmin();
  await db.product.update(id, { price });
  updateTag("product-" + id);   // the next getProduct(id) reads the database again
}`, "lib/products.js"),
  slots: code(`app/dashboard/
  layout.jsx            ← gets { children, orders, stock }
  page.jsx              ← children
  @orders/
    page.jsx
    loading.jsx         ← only this part shows "Loading…"
    error.jsx           ← only this part fails
  @stock/
    page.jsx

export default function DashboardLayout({ children, orders, stock }) {
  return (
    <>
      {children}
      <div className="grid grid-cols-2 gap-4">{orders}{stock}</div>
    </>
  );
}`, "app/dashboard/layout.jsx"),
  intercept: code(`app/
  layout.jsx                        ← renders {children} and {modal}
  page.jsx                          ← the product grid
  products/[id]/page.jsx            ← the full page: opened directly, shared or refreshed
  @modal/
    default.jsx                     ← returns null: no modal
    (.)products/[id]/page.jsx       ← the same URL, opened from inside the app`, "app"),
};
