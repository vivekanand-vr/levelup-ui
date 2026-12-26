import type { Challenge } from "../../types";
import { apiTester, layout, testerPage } from "../shared";

const listRoute = (body: string) => `import { fetchProducts } from "shopverse";

export async function GET(request) {
${body}
}
`;
const oneRoute = (body: string) => `import { products } from "shopverse";

export async function GET(request, { params }) {
${body}
}
`;
const goodList = listRoute(`  const params = request.nextUrl.searchParams;
  const category = params.get("category") ?? undefined;
  const limit = Number(params.get("limit") ?? 10);
  const { items, total } = await fetchProducts({ category, pageSize: limit });
  return Response.json({ products: items, total });`);

export const challenge: Challenge = {
  id: "w28-01",
  title: "A product API",
  difficulty: 2,
  prompt: `<p>A mobile app needs the products as JSON. Write two route handlers:</p>
<ul>
<li><code>GET /api/products</code> answers <code>{ products, total }</code>. <code>?category=Audio</code> filters, <code>?limit=3</code> limits how many products are sent (default <b>10</b>); <code>total</code> counts all that match.</li>
<li><code>GET /api/products/7</code> answers the product. For an unknown id: status <b>404</b> with <code>{ error: "Product 99 not found" }</code>.</li>
</ul>
<p><code>fetchProducts({ category, pageSize })</code> from <code>"shopverse"</code> returns <code>{ items, total }</code>. The buttons in the preview send requests.</p>`,
  hint: [
    "Read the query with <code>request.nextUrl.searchParams.get(\"category\")</code>. It is <code>null</code> when missing.",
    "<code>return Response.json(data)</code>, or <code>Response.json({ error }, { status: 404 })</code>.",
    "<code>const { id } = await params;</code> The id is a string, and product ids are numbers.",
  ],
  files: {
    "app/api/products/route.js": listRoute(`  // TODO: read category and limit, and answer { products, total }
  return Response.json({});`),
    "app/api/products/[id]/route.js": oneRoute(`  // TODO: the product, or a 404
  return Response.json({});`),
    "components/ApiTester.jsx": apiTester(`  { label: "GET /api/products?limit=2", url: "/api/products?limit=2" },
  { label: "GET /api/products?category=Audio", url: "/api/products?category=Audio" },
  { label: "GET /api/products/7", url: "/api/products/7" },
  { label: "GET /api/products/99", url: "/api/products/99" },`),
    "app/page.jsx": testerPage,
    "app/layout.jsx": layout(),
  },
  entry: "app/api/products/route.js",
  tests: `
const get = async (url) => { const res = await fetchRoute(url); return { status: res.status, body: await res.json() }; };
test("lists the first 10 products and the total", async () => {
  const { status, body } = await get("/api/products");
  expect(status).toBe(200);
  expect(body.total).toBe(24);
  expect(body.products).toHaveLength(10);
  expect(body.products[0].name).toBe("Nova X1 Smartphone");
});
test("filters by category and limits", async () => {
  expect((await get("/api/products?category=Audio")).body.products.map((p) => p.id)).toEqual([7, 8, 9, 10]);
  const { body } = await get("/api/products?category=Audio&limit=3");
  expect(body.products.map((p) => p.id)).toEqual([7, 8, 9]);
  expect(body.total).toBe(4);
});
test("one product by id", async () => {
  const { status, body } = await get("/api/products/7");
  expect(status).toBe(200);
  expect(body.name).toBe("BassPro Headphones");
});
test("an unknown id is a 404 with a message", async () => {
  expect(await get("/api/products/99")).toEqual({ status: 404, body: { error: "Product 99 not found" } });
});`,
  solutions: [
    {
      label: "Response.json",
      files: {
        "app/api/products/route.js": goodList,
        "app/api/products/[id]/route.js": oneRoute(`  const { id } = await params;
  const product = products.find((p) => p.id === Number(id));
  if (!product) return Response.json({ error: "Product " + id + " not found" }, { status: 404 });
  return Response.json(product);`),
      },
      note: "The status code matters: clients check <code>res.ok</code> before they read the body. A public API should also set a maximum for <code>limit</code>, or somebody will ask for a million rows.",
    },
  ],
  traps: [
    {
      label: "an error with status 200",
      files: {
        "app/api/products/route.js": goodList,
        "app/api/products/[id]/route.js": oneRoute(`  const { id } = await params;
  const product = products.find((p) => p.id === Number(id));
  return Response.json(product ?? { error: "Product " + id + " not found" });`),
      },
    },
  ],
};
