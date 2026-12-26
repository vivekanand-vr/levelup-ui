import type { Challenge } from "../../types";
import { apiTester, layout, testerPage } from "../shared";

const route = (schema: string, body: string) => `import { addReview, products } from "shopverse";
import { z } from "zod";

const reviewSchema = z.object({
${schema}
});

export async function POST(request) {
${body}
}
`;
const schema = `  productId: z.number().int(),
  author: z.string().trim().min(1, { error: "Enter your name" }),
  rating: z.number().int().min(1, { error: "Choose 1 to 5 stars" }).max(5, { error: "Choose 1 to 5 stars" }),
  text: z.string().trim().min(10, { error: "Write at least 10 characters" }),`;
const good = `  const body = await request.json().catch(() => null);
  const result = reviewSchema.safeParse(body);
  if (!result.success) {
    return Response.json({ errors: z.flattenError(result.error).fieldErrors }, { status: 400 });
  }
  const { productId, ...review } = result.data;
  if (!products.some((p) => p.id === productId)) {
    return Response.json({ error: "Product " + productId + " not found" }, { status: 404 });
  }
  return Response.json(await addReview(productId, review), { status: 201 });`;

export const challenge: Challenge = {
  id: "w28-02",
  title: "Post a review",
  difficulty: 3,
  prompt: `<p>Write <code>POST /api/reviews</code>. The body is JSON: <code>{ productId, author, rating, text }</code>.</p>
<ul>
<li>Validate it with Zod: <code>productId</code> is a whole number; <code>author</code> is not empty after trimming (<b>Enter your name</b>); <code>rating</code> is a whole number from 1 to 5 (<b>Choose 1 to 5 stars</b>); <code>text</code> has at least 10 characters after trimming (<b>Write at least 10 characters</b>).</li>
<li>Wrong data: status <b>400</b> and <code>{ errors }</code>, with an array of messages per field. A body that is not JSON is a 400 too, never a 500.</li>
<li>An unknown product: status <b>404</b> and <code>{ error: "Product 99 not found" }</code>.</li>
<li>Otherwise save it with <code>addReview(productId, { author, rating, text })</code> and answer <b>201</b> with the saved review.</li>
</ul>`,
  hint: [
    "<code>await request.json()</code> throws when the body is not JSON. <code>.catch(() =&gt; null)</code> turns that into a value the schema rejects.",
    "<code>z.flattenError(result.error).fieldErrors</code> has the shape <code>{ field: [\"message\"] }</code>.",
    "Pass <code>result.data</code> on, not the body: it is trimmed and has no extra keys.",
  ],
  files: {
    "app/api/reviews/route.js": route("  // TODO: the rules", `  // TODO: validate, check the product, save, answer 201
  const { productId, ...review } = await request.json();
  return Response.json(await addReview(productId, review));`),
    "components/ApiTester.jsx": apiTester(`  { label: "a good review", url: "/api/reviews", method: "POST", body: JSON.stringify({ productId: 7, author: "Mia", rating: 5, text: "Great bass, soft pads." }) },
  { label: "a bad review", url: "/api/reviews", method: "POST", body: JSON.stringify({ productId: 7, author: " ", rating: 9, text: "Ok" }) },
  { label: "not JSON", url: "/api/reviews", method: "POST", body: "hello" },`),
    "app/page.jsx": testerPage,
    "app/layout.jsx": layout(),
  },
  entry: "app/api/reviews/route.js",
  tests: `
const good = { productId: 7, author: "Mia", rating: 5, text: "Great bass, soft pads." };
async function post(body) {
  const res = await fetchRoute("/api/reviews", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });
  return { status: res.status, body: await res.json() };
}
test("saves a valid review and answers 201", async () => {
  const { status, body } = await post({ ...good, author: "  Mia ", isVerified: true });
  expect(status).toBe(201);
  expect(body).toEqual({ ...good, id: body.id });
  expect(api.calls("addReview")[0].args).toEqual([7, { author: "Mia", rating: 5, text: good.text }]);
});
test("explains what is wrong, per field, and saves nothing", async () => {
  expect(await post({ ...good, author: " ", rating: 9, text: "  Ok        " })).toEqual({
    status: 400,
    body: { errors: { author: ["Enter your name"], rating: ["Choose 1 to 5 stars"], text: ["Write at least 10 characters"] } },
  });
  expect((await post({ ...good, rating: "5" })).status).toBe(400);
  expect(api.calls("addReview")).toHaveLength(0);
});
test("a body that is not JSON is a 400", async () => {
  expect((await post("hello")).status).toBe(400);
  expect((await post("null")).status).toBe(400);
});
test("an unknown product is a 404", async () => {
  expect(await post({ ...good, productId: 99 })).toEqual({ status: 404, body: { error: "Product 99 not found" } });
});`,
  solutions: [
    {
      label: "Zod and flattenError",
      files: { "app/api/reviews/route.js": route(schema, good) },
      note: "<code>isVerified: true</code> in the request never reaches the database, because the schema drops keys it does not know. Saving the raw body would let a client set any column: a mass assignment bug.",
    },
  ],
  traps: [
    {
      label: "not catching invalid JSON",
      files: { "app/api/reviews/route.js": route(schema, good.replace(".catch(() => null)", "")) },
    },
    {
      label: "saving the body instead of the checked data",
      files: { "app/api/reviews/route.js": route(schema, good.replace("} = result.data;", "} = body;")) },
    },
  ],
};
