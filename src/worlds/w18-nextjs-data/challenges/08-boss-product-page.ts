import type { Challenge } from "../../types";
import { layout, productLinks } from "../shared";

const goodPage = `import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fetchProduct, fetchProducts, formatPrice } from "shopverse";
import AddToCart from "@/components/AddToCart";
import Reviews from "@/components/Reviews";

async function load(id) {
  try {
    return await fetchProduct(id);
  } catch {
    notFound();
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    return { title: (await fetchProduct(id)).name };
  } catch {
    return { title: "Product not found" };
  }
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await load(id);
  // The related products need the category; the reviews (below) stream in on their own
  const related = await fetchProducts({ category: product.category });
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <AddToCart productId={product.id} name={product.name} stock={product.stock} />
      <h2 className="font-semibold">Reviews</h2>
      <Suspense fallback={<p role="status">Loading reviews…</p>}>
        <Reviews productId={product.id} />
      </Suspense>
      <h2 className="font-semibold">Also in {product.category}</h2>
      <ul aria-label="Related products">
        {related.items.filter((p) => p.id !== product.id).map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </article>
  );
}
`;

const addToCart = `"use client";
import { useState } from "react";

// A client island: only data (numbers and strings) comes in from the server
export default function AddToCart({ productId, name, stock }) {
  const [qty, setQty] = useState(0);
  if (stock === 0) return <p className="text-red-600">Sold out</p>;
  return (
    <div className="flex items-center gap-3">
      <button onClick={() => setQty(Math.min(stock, qty + 1))} className="rounded-lg bg-blue-600 px-3 py-1.5 text-white" aria-label={"Add " + name + " to cart"}>
        Add to cart
      </button>
      {qty > 0 && <span role="status">{qty} in cart</span>}
    </div>
  );
}
`;

const reviews = `import { fetchReviews } from "shopverse";

export default async function Reviews({ productId }) {
  const reviews = await fetchReviews(productId);
  if (!reviews.length) return <p>No reviews yet.</p>;
  return (
    <ul aria-label="Reviews">
      {reviews.map((r) => <li key={r.id}>{r.author}: {r.text}</li>)}
    </ul>
  );
}
`;

const todo = (what: string) => `// TODO: ${what}\nexport default function Todo() {\n  return null;\n}\n`;

export const challenge: Challenge = {
  id: "w18-08",
  title: "BOSS: The product page, the Next.js way",
  difficulty: 4,
  prompt: `<p>Build the full product page at <code>/products/[id]</code> from three files:</p>
<ul>
<li><code>app/products/[id]/page.jsx</code> (Server Component): load the product with <code>fetchProduct</code> and show its name (<code>&lt;h1&gt;</code>) and price. An unknown id calls <code>notFound()</code> (the title is then <b>Product not found</b>); otherwise the title is the product's name. Below: <code>&lt;AddToCart&gt;</code>, a <b>Reviews</b> section that <b>streams</b> (a <code>&lt;Suspense&gt;</code> with a <code>role="status"</code> <b>Loading reviews…</b> fallback), and <b>Also in <i>category</i></b>: the other products of its category in a <code>&lt;ul aria-label="Related products"&gt;</code>, from <code>fetchProducts({ category })</code>.</li>
<li><code>components/Reviews.jsx</code> (Server Component): <code>fetchReviews(productId)</code>, a <code>&lt;ul aria-label="Reviews"&gt;</code> of <b>author: text</b>, or <b>No reviews yet.</b></li>
<li><code>components/AddToCart.jsx</code> (Client Component) with props <code>productId</code>, <code>name</code> and <code>stock</code> (plain data only): a button <b>Add <i>name</i> to cart</b> that counts up to the stock, showing <b>2 in cart</b> in a <code>role="status"</code>; <b>Sold out</b> when the stock is 0.</li>
</ul>`,
  hint: [
    "Keep the client part tiny: only <code>AddToCart</code> needs <code>\"use client\"</code>.",
    "To turn a failed <code>fetchProduct</code> into a 404: <code>try { return await fetchProduct(id); } catch { notFound(); }</code>",
    "The related products need the product's category, so that request comes after the product; the reviews do not wait for anything.",
  ],
  files: {
    "app/products/[id]/page.jsx": todo("the product page (see the instructions)"),
    "components/Reviews.jsx": todo("the reviews (a Server Component)"),
    "components/AddToCart.jsx": todo("the Add to cart island (a Client Component)"),
    "app/products/page.jsx": productLinks,
    "app/layout.jsx": layout,
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products");\n}\n`,
  },
  entry: "app/products/[id]/page.jsx",
  tests: `
const related = () => within(screen.getByRole("list", { name: "Related products" })).getAllByRole("listitem").map((li) => li.textContent);
test("the product, its reviews and related products", async () => {
  document.title = "";
  await renderRoute("/products/7");
  expect(screen.getByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(screen.getByText("$149.00")).toBeInTheDocument();
  expect(within(screen.getByRole("list", { name: "Reviews" })).getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getByText("Also in Audio")).toBeInTheDocument();
  expect(related()).toEqual(["AirBuds Wireless", "StudioMax Speakers", "Pocket Speaker"]);
  await waitFor(() => expect(document.title).toBe("BassPro Headphones | ShopVerse"));
});
test("the reviews stream in after the product", async () => {
  await renderRoute("/products");
  api.setDelay(300);
  await user.click(screen.getByRole("link", { name: "Nova X1 Smartphone" }));
  expect(await screen.findByRole("heading", { name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Loading reviews…");
  expect(await screen.findByText("Aarav: Best phone I have owned.")).toBeInTheDocument();
});
test("Add to cart counts up to the stock", async () => {
  await renderRoute("/products/17");
  const add = screen.getByRole("button", { name: "Add Standing Desk to cart" });
  await user.click(add);
  await user.click(add);
  expect(screen.getByRole("status")).toHaveTextContent("2 in cart");
  await user.click(add);
  await user.click(add);
  expect(screen.getByRole("status")).toHaveTextContent("3 in cart");
});
test("sold out and no reviews", async () => {
  await renderRoute("/products/3");
  expect(screen.getByText("Sold out")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /to cart/ })).toBeNull();
  expect(screen.getByText("No reviews yet.")).toBeInTheDocument();
});
test("an unknown product", async () => {
  document.title = "";
  await renderRoute("/products/404");
  expect(screen.getByText("This page could not be found.")).toBeInTheDocument();
  await waitFor(() => expect(document.title).toBe("Product not found | ShopVerse"));
});`,
  solutions: [
    {
      label: "server page, streamed reviews, client island",
      files: {
        "app/products/[id]/page.jsx": goodPage,
        "components/Reviews.jsx": reviews,
        "components/AddToCart.jsx": addToCart,
      },
      note: "One client component, one Suspense boundary, and the rest is async Server Components reading data where it lives. The fetches that depend on each other run in order; the one that does not (the reviews) runs at the same time, behind its own boundary.",
    },
  ],
  traps: [
    {
      label: "a function across the boundary",
      files: {
        "app/products/[id]/page.jsx": goodPage.replace("<AddToCart productId={product.id} name={product.name} stock={product.stock} />", "<AddToCart productId={product.id} name={product.name} stock={product.stock} onAdd={() => console.log(\"added\")} />"),
        "components/Reviews.jsx": reviews,
        "components/AddToCart.jsx": addToCart,
      },
    },
    {
      label: "the reviews block the page",
      files: {
        "app/products/[id]/page.jsx": goodPage.replace(
            `      <Suspense fallback={<p role="status">Loading reviews…</p>}>
        <Reviews productId={product.id} />
      </Suspense>`,
            `      <Reviews productId={product.id} />`,
          ),
        "components/Reviews.jsx": reviews,
        "components/AddToCart.jsx": addToCart,
      },
    },
  ],
};
