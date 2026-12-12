import type { Challenge } from "../../types";
import { SOLUTION } from "../project";
import { broken, ticket } from "../ticket";

const shop = `
async function shopFor() {
  const view = await renderRoute("/products/1");
  const add = (name) => user.click(screen.getByRole("button", { name: "Add " + name + " to cart" }));
  await add("Nova X1 Smartphone");
  await add("Nova X1 Smartphone");
  view.router.push("/products/12");
  await screen.findByRole("heading", { name: "Wireless Mouse" });
  await add("Wireless Mouse");
  await user.click(screen.getByRole("link", { name: "Cart, 3 items" }));
  await screen.findByRole("heading", { name: "Your cart" });
  return view;
}
const lines = () => within(screen.getByRole("list", { name: "Cart items" })).getAllByRole("listitem");`;

export const challenge: Challenge = ticket({
  stage: 5,
  title: "Review and edit the cart",
  difficulty: 3,
  story: "As a shopper, I can review my cart, change quantities, remove items and see the total.",
  context: `<p>Build the cart page from two files: <code>app/cart/page.jsx</code> (a Server Component: the title <b>Cart | ShopVerse</b>, the heading <b>Your cart</b>, and the two sections it already has a slot for) and <code>components/CartView.jsx</code> (a Client Component reading the store). <code>CheckoutForm</code> is a placeholder for ticket 6: render it next to the cart view.</p>`,
  criteria: [
    "<code>CartView</code> lists the lines in a <code>&lt;ul aria-label=\"Cart items\"&gt;</code>: the name, the line total (<b>$1,398.00</b> for two phones) and the quantity (<code>aria-label=\"Quantity of <i>name</i>\"</code>).",
    "Buttons <b>Decrease <i>name</i></b> and <b>Increase <i>name</i></b> change the quantity; decreasing to 0 removes the line; <b>Increase</b> is disabled at the product's stock. <b>Remove <i>name</i></b> deletes the line.",
    "<b>Total: $1,427.00</b> is the sum of price × quantity.",
    "An empty cart shows <b>Your cart is empty</b> and a link <b>Browse products</b> to <code>/products</code>.",
    "The header count follows every change.",
  ],
  entry: "components/CartView.jsx",
  hint: [
    "<code>quantityChanged({ id, qty })</code> already clamps and removes; the buttons just send <code>qty ± 1</code>.",
    "Build each line from shadcn's <code>Card</code> and <code>Button</code> (<code>size=\"icon\"</code> for the +/- buttons).",
    "The page itself needs no <code>\"use client\"</code>: it only places the two components.",
  ],
  tests: `${shop}
test("the cart lists the lines, their totals and the grand total", async () => {
  document.title = "";
  await shopFor();
  expect(lines()).toHaveLength(2);
  expect(within(lines()[0]).getByText("Nova X1 Smartphone")).toBeInTheDocument();
  expect(within(lines()[0]).getByText("$1,398.00")).toBeInTheDocument();
  expect(within(lines()[1]).getByText("$29.00")).toBeInTheDocument();
  expect(screen.getByLabelText("Quantity of Nova X1 Smartphone")).toHaveTextContent("2");
  expect(screen.getByText("Total: $1,427.00")).toBeInTheDocument();
  await waitFor(() => expect(document.title).toBe("Cart | ShopVerse"));
});
test("plus and minus change the quantity, and the total and the header follow", async () => {
  await shopFor();
  await user.click(screen.getByRole("button", { name: "Increase Wireless Mouse" }));
  expect(screen.getByLabelText("Quantity of Wireless Mouse")).toHaveTextContent("2");
  expect(screen.getByText("Total: $1,456.00")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Cart, 4 items" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Decrease Wireless Mouse" }));
  await user.click(screen.getByRole("button", { name: "Decrease Wireless Mouse" }));
  expect(lines()).toHaveLength(1);
  expect(screen.getByText("Total: $1,398.00")).toBeInTheDocument();
});
test("Remove deletes a line", async () => {
  await shopFor();
  await user.click(screen.getByRole("button", { name: "Remove Nova X1 Smartphone" }));
  expect(lines()).toHaveLength(1);
  expect(screen.getByText("Total: $29.00")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Cart, 1 item" })).toBeInTheDocument();
});
test("Increase stops at the stock", async () => {
  const view = await renderRoute("/products/15");
  for (let i = 0; i < 5; i++) await user.click(screen.getByRole("button", { name: "Add Espresso Machine to cart" }));
  await user.click(screen.getByRole("link", { name: "Cart, 5 items" }));
  await screen.findByRole("heading", { name: "Your cart" });
  await user.click(screen.getByRole("button", { name: "Increase Espresso Machine" }));
  expect(screen.getByRole("button", { name: "Increase Espresso Machine" })).toBeDisabled();
  expect(screen.getByLabelText("Quantity of Espresso Machine")).toHaveTextContent("6");
});
test("an empty cart explains itself and links to the products", async () => {
  await renderRoute("/cart");
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Browse products" })).toHaveAttribute("href", "/products");
  expect(screen.queryByRole("list", { name: "Cart items" })).toBeNull();
});`,
  note: "Cart state is client state, so the lines are a Client Component; the page that frames them stays on the server. The quantity rules live in the slice (ticket 3), so the view only has to send <code>qty ± 1</code>.",
  traps: [
    {
      label: "the total ignores quantities",
      files: {
        ...SOLUTION[5],
        "lib/cartSlice.js": SOLUTION[3]["lib/cartSlice.js"].replace("sum + i.price * i.qty", "sum + i.price"),
      },
    },
    {
      label: "Increase has no limit",
      files: broken(5, "components/CartView.jsx", "disabled={item.qty >= item.stock}\n", ""),
    },
  ],
  explain: "<p>Ticket 5 of 7. Next: checking out.</p>",
});
