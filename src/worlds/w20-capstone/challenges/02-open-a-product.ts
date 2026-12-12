import type { Challenge } from "../../types";
import { broken, ticket } from "../ticket";

export const challenge: Challenge = ticket({
  stage: 2,
  title: "Open a product page",
  difficulty: 3,
  story: "As a shopper, I can open a product to see its details, its stock and similar products.",
  context: `<p>The catalogue links to <code>/products/<i>id</i></code>. Build that route in <code>app/products/[id]/</code>: <code>page.jsx</code> (an <code>async</code> Server Component), <code>loading.jsx</code> and <code>not-found.jsx</code>. <code>AddToCart</code> is a placeholder for now; ticket 4 builds it. Pass it the product's plain data.</p>`,
  criteria: [
    "The page shows the name in an <code>&lt;h1&gt;</code>, the price (<b>$149.00</b>) and the product's description. <code>fetchProduct</code> rejects for an unknown id.",
    "Stock: <b>In stock</b> (10 or more), <b>Only 7 left</b> (under 10, <code>Badge variant=\"outline\"</code>) or <b>Sold out</b> (none, destructive).",
    "<code>&lt;AddToCart id name price stock /&gt;</code> is rendered with the product's data (the placeholder prints <b>Add to cart: coming soon (BassPro Headphones, stock 80)</b>).",
    "<b>More in Audio</b> lists the <i>other</i> products of the category (at most 3) as links, in a <code>&lt;ul aria-label=\"Related products\"&gt;</code>.",
    "The tab title is the product name plus the layout's template (<b>BassPro Headphones | ShopVerse</b>); <code>generateMetadata</code> does it.",
    "An unknown id calls <code>notFound()</code>: the <b>Product not found</b> screen (with a link <b>Back to products</b> to <code>/products</code>), inside the layout, with the title <b>Product not found | ShopVerse</b>.",
    "While a product loads after a click, <code>loading.jsx</code> shows a <code>role=\"status\"</code> with <b>Loading product…</b>.",
  ],
  entry: "app/products/[id]/page.jsx",
  hint: [
    "Wrap <code>fetchProduct</code> in a small helper that catches the rejection and calls <code>notFound()</code>.",
    "<code>fetchProducts({ category: product.category })</code> returns the category's products; filter out the current one.",
    "<code>generateMetadata({ params })</code> receives the same promise as the page.",
  ],
  tests: `
test("the product's details", async () => {
  await renderRoute("/products/7");
  expect(screen.getByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(screen.getByText("$149.00")).toBeInTheDocument();
  expect(screen.getByText("SoundWave basspro headphones from our audio range.")).toBeInTheDocument();
  expect(screen.getByText("In stock")).toBeInTheDocument();
});
test("low stock and sold out", async () => {
  const view = await renderRoute("/products/9");
  expect(screen.getByText("Only 7 left")).toHaveClass("text-foreground");
  view.unmount();
  await renderRoute("/products/3");
  expect(screen.getByText("Sold out")).toHaveClass("bg-destructive");
});
test("AddToCart receives the product's plain data", async () => {
  await renderRoute("/products/7");
  expect(screen.getByText("Add to cart: coming soon (BassPro Headphones, stock 80)")).toBeInTheDocument();
});
test("related products are the others in the category", async () => {
  await renderRoute("/products/7");
  expect(screen.getByText("More in Audio")).toBeInTheDocument();
  const list = within(screen.getByRole("list", { name: "Related products" }));
  expect(list.getAllByRole("link").map((a) => a.textContent)).toEqual(["AirBuds Wireless", "StudioMax Speakers", "Pocket Speaker"]);
  expect(list.getByRole("link", { name: "AirBuds Wireless" })).toHaveAttribute("href", "/products/8");
});
test("the tab title is the product's name", async () => {
  document.title = "";
  await renderRoute("/products/12");
  await waitFor(() => expect(document.title).toBe("Wireless Mouse | ShopVerse"));
});
test("an unknown product shows the not-found screen inside the layout", async () => {
  document.title = "";
  await renderRoute("/products/404");
  expect(screen.getByRole("heading", { name: "Product not found" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Back to products" })).toHaveAttribute("href", "/products");
  expect(screen.getByRole("link", { name: "Products" })).toBeInTheDocument();
  await waitFor(() => expect(document.title).toBe("Product not found | ShopVerse"));
});
test("a loading skeleton shows while the next product loads", async () => {
  await renderRoute("/products");
  api.setDelay(300);
  await user.click(screen.getByRole("link", { name: "View AirBuds Wireless" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Loading product…");
  expect(await screen.findByRole("heading", { name: "AirBuds Wireless" })).toBeInTheDocument();
  expect(screen.queryByText("Loading product…")).toBeNull();
});`,
  note: "Four special files and a metadata function, and the page itself is only data and markup. The server turns \"no such product\" into a proper 404 screen; the loading skeleton comes from the file name alone.",
  traps: [
    {
      label: "an unknown product crashes instead of a 404",
      files: broken(
        2,
        "app/products/[id]/page.jsx",
        `  try {
    return await fetchProduct(id);
  } catch {
    notFound();
  }`,
        `  return await fetchProduct(id);`,
      ),
    },
    {
      label: "the product lists itself as related",
      files: broken(2, "app/products/[id]/page.jsx", "items.filter((p) => p.id !== product.id).slice(0, 3)", "items.slice(0, 3)"),
    },
  ],
  explain: "<p>Ticket 2 of 7. Next: the cart, as a Redux store.</p>",
});
