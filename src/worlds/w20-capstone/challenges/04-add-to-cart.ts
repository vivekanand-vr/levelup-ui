import type { Challenge } from "../../types";
import { SOLUTION } from "../project";
import { broken, ticket } from "../ticket";

export const challenge: Challenge = ticket({
  stage: 4,
  title: "Add to cart",
  difficulty: 3,
  story: "As a shopper, I can add a product to my cart and always see how many items it holds.",
  context: `<p>The product page (a Server Component) renders <code>&lt;AddToCart id name price stock /&gt;</code>, and the header renders <code>&lt;CartLink /&gt;</code>. Both are placeholders. Replace them with two <b>client islands</b> that talk to the store from ticket 3:</p>
<ul>
<li><code>components/AddToCart.jsx</code>: a <code>Button</code> named <b>Add <i>name</i> to cart</b> that dispatches <code>itemAdded({ id, name, price, stock })</code>.</li>
<li><code>components/CartLink.jsx</code>: the header's <code>Link</code> to <code>/cart</code>.</li>
</ul>`,
  criteria: [
    "The header link is named <b>Cart, 0 items</b> (<b>Cart, 1 item</b> in the singular, <b>Cart, 7 items</b>…) and shows the count in a <code>Badge</code>. The count is the total <i>quantity</i>.",
    "After adding, a <code>role=\"status\"</code> next to the button says <b>2 in cart</b> (the product's own quantity).",
    "The cart cannot hold more than the stock: at the limit the button reads <b>Max in cart</b> and is disabled.",
    "A product with no stock has a disabled <b>Sold out</b> button instead.",
    "The cart survives navigation: the header keeps its count, and coming back to a product shows what is already in the cart.",
  ],
  entry: "components/AddToCart.jsx",
  hint: [
    "<code>\"use client\"</code> on both files, since they use hooks. The page and the header stay Server Components.",
    "<code>useSelector((state) =&gt; selectQtyInCart(state, id))</code> reads the quantity of one product; the header uses <code>selectCartCount</code>.",
    "The disabled button is derived: <code>inCart &gt;= stock</code>. No extra state.",
  ],
  tests: `
const add = (name) => screen.getByRole("button", { name: "Add " + name + " to cart" });
const header = () => within(screen.getByRole("banner"));
test("the header counts the items in the cart", async () => {
  await renderRoute("/products/1");
  expect(header().getByRole("link", { name: "Cart, 0 items" })).toHaveAttribute("href", "/cart");
  await user.click(add("Nova X1 Smartphone"));
  expect(header().getByRole("link", { name: "Cart, 1 item" })).toBeInTheDocument();
  await user.click(add("Nova X1 Smartphone"));
  expect(header().getByRole("link", { name: "Cart, 2 items" })).toBeInTheDocument();
  expect(within(screen.getByRole("link", { name: "Cart, 2 items" })).getByText("2")).toHaveAttribute("data-slot", "badge");
});
test("the page shows how many of this product are in the cart", async () => {
  await renderRoute("/products/1");
  expect(screen.queryByRole("status")).toBeNull();
  await user.click(add("Nova X1 Smartphone"));
  await user.click(add("Nova X1 Smartphone"));
  expect(screen.getByRole("status")).toHaveTextContent("2 in cart");
});
test("the cart cannot hold more than the stock", async () => {
  await renderRoute("/products/9");
  for (let i = 0; i < 7; i++) await user.click(add("StudioMax Speakers"));
  expect(screen.getByRole("button", { name: "Add StudioMax Speakers to cart" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Add StudioMax Speakers to cart" })).toHaveTextContent("Max in cart");
  expect(screen.getByRole("status")).toHaveTextContent("7 in cart");
  expect(header().getByRole("link", { name: "Cart, 7 items" })).toBeInTheDocument();
});
test("a product with no stock cannot be added", async () => {
  await renderRoute("/products/3");
  expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  expect(screen.queryByRole("button", { name: /^Add / })).toBeNull();
});
test("the cart survives navigation, and each product knows its own quantity", async () => {
  const { router } = await renderRoute("/products/1");
  await user.click(add("Nova X1 Smartphone"));
  router.push("/products/12");
  await screen.findByRole("heading", { name: "Wireless Mouse" });
  expect(screen.queryByRole("status")).toBeNull();
  await user.click(add("Wireless Mouse"));
  expect(header().getByRole("link", { name: "Cart, 2 items" })).toBeInTheDocument();
  router.back();
  await screen.findByRole("heading", { name: "Nova X1 Smartphone" });
  expect(screen.getByRole("status")).toHaveTextContent("1 in cart");
});`,
  note: "The islands pattern, with Redux behind it: a server-rendered page and header, and two small client components that subscribe to just the part of the store they show. Only <code>AddToCart</code> and <code>CartLink</code> (and what they import) are sent to the browser.",
  traps: [
    {
      label: "the header counts lines, not items",
      files: {
        ...SOLUTION[4],
        "components/CartLink.jsx": SOLUTION[4]["components/CartLink.jsx"]
          .replace("import { selectCartCount } from", "import { selectCartItems } from")
          .replace("useSelector(selectCartCount)", "useSelector(selectCartItems).length"),
      },
    },
    {
      label: "no limit at the stock",
      files: broken(4, "components/AddToCart.jsx", "disabled={atLimit} ", ""),
    },
  ],
  explain: "<p>Ticket 4 of 7. Next: the cart page.</p>",
});
