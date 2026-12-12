import type { Challenge } from "../../types";
import { broken, ticket } from "../ticket";

export const challenge: Challenge = ticket({
  stage: 1,
  title: "Browse the catalogue",
  difficulty: 3,
  story: "As a shopper, I can browse every product and narrow the list to one category.",
  context: `<p>The app shell is ready: the root layout, the header, the home page and the shadcn/ui components in <code>components/ui</code>. Build the catalogue:</p>
<ul>
<li><code>components/ProductCard.jsx</code>: a <code>Card</code> for one product, built from the shadcn components.</li>
<li><code>app/products/page.jsx</code>: a <b>Server Component</b> that loads the products and renders the cards. The category filter lives in the URL, so a filtered list can be shared.</li>
</ul>`,
  criteria: [
    "<code>/products</code> has the heading <b>All products</b>, the tab title <b>Products | ShopVerse</b>, and a <code>&lt;ul aria-label=\"Products\"&gt;</code> with one <code>&lt;li&gt;</code> per product (24).",
    "Each card shows the name (<code>CardTitle</code>), <b>Nova · Phones</b> (brand · category, <code>CardDescription</code>), the price (<b>$699.00</b>) and a link named <b>View <i>name</i></b> to <code>/products/<i>id</i></code> (a <code>Button asChild</code> around a <code>Link</code>).",
    "A product with no stock has a <b>Sold out</b> <code>Badge</code> with <code>variant=\"destructive\"</code>.",
    "A <code>&lt;nav aria-label=\"Categories\"&gt;</code> has a link <b>All</b> (<code>/products</code>) and one per category (<code>/products?category=Audio</code>). The current one has <code>aria-current=\"page\"</code>. The heading becomes the category name.",
    "An unknown category shows <b>No products in this category.</b> instead of the list.",
  ],
  entry: "app/products/page.jsx",
  hint: [
    "<code>searchParams</code> is a promise: <code>const { category } = await searchParams;</code>. <code>fetchProducts({ category })</code> handles <code>undefined</code>.",
    "<code>categories</code> is exported by <code>\"shopverse\"</code>. Build the links with <code>encodeURIComponent</code>.",
    "No state and no effects are needed anywhere in this ticket: all of it is Server Components.",
  ],
  tests: `
import ProductCard from "./components/ProductCard";
const cards = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem");
const cardOf = (name) => cards().find((li) => within(li).queryByText(name));
test("every product is listed, with a heading and a tab title", async () => {
  document.title = "";
  await renderRoute("/products");
  expect(screen.getByRole("heading", { name: "All products" })).toBeInTheDocument();
  expect(cards()).toHaveLength(24);
  await waitFor(() => expect(document.title).toBe("Products | ShopVerse"));
});
test("a card shows the name, brand and category, price, and links to the product", async () => {
  await renderRoute("/products");
  const card = cardOf("Nova X1 Smartphone");
  expect(within(card).getByText("Nova · Phones")).toBeInTheDocument();
  expect(within(card).getByText("$699.00")).toBeInTheDocument();
  expect(within(card).getByRole("link", { name: "View Nova X1 Smartphone" })).toHaveAttribute("href", "/products/1");
  expect(within(card).getByText("Nova X1 Smartphone")).toHaveAttribute("data-slot", "card-title");
});
test("a product with no stock is marked sold out", async () => {
  await renderRoute("/products");
  expect(within(cardOf("Pixelite 8")).getByText("Sold out")).toHaveClass("bg-destructive");
  expect(within(cardOf("Nova X1 Smartphone")).queryByText("Sold out")).toBeNull();
});
test("the category links filter the list through the URL", async () => {
  const { router } = await renderRoute("/products");
  const nav = () => within(screen.getByRole("navigation", { name: "Categories" }));
  expect(nav().getByRole("link", { name: "All" })).toHaveAttribute("aria-current", "page");
  await user.click(nav().getByRole("link", { name: "Audio" }));
  expect(await screen.findByRole("heading", { name: "Audio" })).toBeInTheDocument();
  expect(cards()).toHaveLength(4);
  expect(router.search).toBe("?category=Audio");
  expect(nav().getByRole("link", { name: "Audio" })).toHaveAttribute("aria-current", "page");
  expect(nav().getByRole("link", { name: "All" })).not.toHaveAttribute("aria-current");
});
test("a category in the URL is applied on the first load", async () => {
  await renderRoute("/products?category=Books");
  expect(cards().map((li) => li.textContent)).toHaveLength(2);
  expect(screen.getByRole("heading", { name: "Books" })).toBeInTheDocument();
  expect(api.calls("fetchProducts")).toHaveLength(1);
});
test("an unknown category has a message and no list", async () => {
  await renderRoute("/products?category=Toys");
  expect(screen.getByText("No products in this category.")).toBeInTheDocument();
  expect(screen.queryByRole("list", { name: "Products" })).toBeNull();
});
test("ProductCard works on its own, for any product", () => {
  render(<ProductCard product={{ id: 22, name: "SQL for Beginners", brand: "Digital Shelf", category: "Books", price: 9.99, stock: 999 }} />);
  expect(screen.getByText("Digital Shelf · Books")).toBeInTheDocument();
  expect(screen.getByText("$9.99")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "View SQL for Beginners" })).toHaveAttribute("href", "/products/22");
});`,
  note: "A whole page of data, a filter that can be shared as a link, and not one <code>useState</code>: the server renders the list, <code>Link</code>s change the URL. <code>Button asChild</code> (World 16) turned a link into a button without a nested element.",
  traps: [
    {
      label: "the category is ignored",
      files: broken(1, "app/products/page.jsx", "await fetchProducts({ category })", "await fetchProducts()"),
    },
    {
      label: "no sold-out badge",
      files: broken(1, "components/ProductCard.jsx", `{soldOut && <Badge variant="destructive">Sold out</Badge>}`, ""),
    },
  ],
  explain: "<p>Ticket 1 of 7. The next one adds a page per product.</p>",
});
