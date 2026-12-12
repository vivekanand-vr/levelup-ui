import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { SHOPVERSE_DTS } from "@/typecheck/shopverseTypes";

const require = createRequire(import.meta.url);
const ts = require("typescript5");
const RT = require("../../../public/sandbox/runtime.js");

// What the declaration file says: exported names, and each interface's members
const source = ts.createSourceFile("shopverse.d.ts", SHOPVERSE_DTS, ts.ScriptTarget.ES2022, true);
const moduleBody = source.statements[0].body;
const exported: string[] = [];
const interfaces: Record<string, string[]> = {};
for (const node of moduleBody.statements) {
  if (ts.isInterfaceDeclaration(node)) interfaces[node.name.text] = node.members.map((m: { name: { text: string } }) => m.name.text);
  else if (ts.isFunctionDeclaration(node)) exported.push(node.name.text);
  else if (ts.isVariableStatement(node)) for (const d of node.declarationList.declarations) exported.push(d.name.text);
}

// What the runtime does
const shop = RT.createShopverse();
shop.control.setDelay(0);
const api = shop.api;
const keys = (o: object) => Object.keys(o).sort();

describe("the shopverse types match public/sandbox/runtime.js", () => {
  it("declares exactly the names the runtime exports", () => {
    expect([...exported].sort()).toEqual(keys(api));
  });

  it("describes the data: every interface has the fields of the runtime's objects", () => {
    expect([...interfaces.Product].sort()).toEqual(keys(api.products[0]));
    expect([...interfaces.Customer].sort()).toEqual(keys(api.customers[0]));
    expect([...interfaces.Order].sort()).toEqual(keys(api.orders[0]));
    expect([...interfaces.Review].sort()).toEqual(keys(api.reviews[0]));
  });

  it("describes what the functions return", async () => {
    expect(keys(await api.fetchProducts())).toEqual([...interfaces.ProductPage].sort());
    expect(keys(await api.fetchProduct(1))).toEqual([...interfaces.Product].sort());
    expect(keys((await api.searchProducts("nova"))[0])).toEqual([...interfaces.Product].sort());
    expect(keys((await api.fetchReviews(1))[0])).toEqual([...interfaces.Review].sort());
    expect(keys((await api.fetchOrders())[0])).toEqual([...interfaces.Order].sort());
    expect(keys(await api.placeOrder([{ id: 1, qty: 1 }]))).toEqual(["orderId", "total"]);
    expect(keys(await api.login("aarav@example.com", "secret"))).toEqual(["email", "id", "name"]);
    expect(keys(await api.addReview(1, { author: "Mia", rating: 5, text: "Nice" }))).toEqual([...interfaces.Review].sort());
  });

  it("describes the options of fetchProducts and addReview", () => {
    expect([...interfaces.FetchProductsOptions].sort()).toEqual(["category", "page", "pageSize", "search", "sort"]);
    expect([...interfaces.NewReview].sort()).toEqual(["author", "rating", "text"]);
    expect([...interfaces.OrderLine].sort()).toEqual(["id", "qty"]);
  });
});
