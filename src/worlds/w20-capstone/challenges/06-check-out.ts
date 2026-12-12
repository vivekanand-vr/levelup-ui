import type { Challenge } from "../../types";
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
const field = (name) => screen.getByRole("textbox", { name });
const place = () => user.click(screen.getByRole("button", { name: "Place order" }));`;

export const challenge: Challenge = ticket({
  stage: 6,
  title: "Check out with a Server Action",
  difficulty: 4,
  story: "As a shopper, I can place my order with my name and email, and get a confirmation.",
  context: `<p>The cart page renders <code>&lt;CheckoutForm /&gt;</code>. Write the form and the action it calls:</p>
<ul>
<li><code>app/cart/actions.js</code> (<code>"use server"</code>): <code>checkout(prevState, formData)</code> reads <code>name</code>, <code>email</code> and <code>items</code> (the cart as JSON <code>[{ id, qty }]</code>, sent by the form). It <b>validates on the server</b> and returns <code>{ errors: { name, email }, values }</code> for an empty name (<b>Enter your name</b>) or an email that is not like <code>a@b.c</code> (<b>Enter a valid email</b>); <code>{ error: "Your cart is empty", values }</code> for no lines; otherwise it calls <code>placeOrder</code> with <code>{ id, qty }</code> lines (numbers) and returns <code>{ orderId, values }</code>, or <code>{ error: message, values }</code> if the order fails.</li>
<li><code>components/CheckoutForm.jsx</code> (a Client Component): <code>useActionState(checkout, {})</code>; fields <b>Name</b> and <b>Email</b> named <code>name</code> and <code>email</code> with the errors next to them; a hidden <code>items</code> input built from the store; a submit button <b>Place order</b> that reads <b>Placing order…</b> while pending. It renders nothing when the cart is empty. When the action returns an <code>orderId</code>, empty the cart and go to <code>/orders/<i>orderId</i></code> (that page is ready).</li>
</ul>`,
  criteria: [
    "Validation errors show next to their field (<code>aria-invalid</code>, <code>aria-describedby</code>), the typed values stay, and no order is placed.",
    "A failed order shows the message in a <code>role=\"alert\"</code>; the cart and the form are kept.",
    "A successful order empties the cart (the header says <b>Cart, 0 items</b>) and shows <b>Order #2001 confirmed</b> (any id) at <code>/orders/<i>id</i></code>.",
    "The server decides what is ordered: the action trusts only <code>{ id, qty }</code> from the browser.",
  ],
  entry: "app/cart/actions.js",
  hint: [
    "Return errors as data, as in World 19. Keep the typed values in the returned state and use them as <code>defaultValue</code>s.",
    "<code>useFormStatus</code> must be used in a component rendered <i>inside</i> the form.",
    "Clear the cart in an effect that runs when <code>state.orderId</code> appears: the order exists, so the cart's lines have been bought.",
  ],
  tests: `${shop}
import { checkout } from "./app/cart/actions";
const data = (name, email, items = [{ id: 1, qty: 2 }, { id: 12, qty: 1 }]) => {
  const fd = new FormData();
  fd.set("name", name);
  fd.set("email", email);
  fd.set("items", JSON.stringify(items));
  return fd;
};
test("the action validates on the server", async () => {
  const bad = await checkout({}, data("", "mia@example"));
  expect(bad.errors).toEqual({ name: "Enter your name", email: "Enter a valid email" });
  expect(bad.values).toEqual({ name: "", email: "mia@example" });
  expect((await checkout({}, data("Mia", "mia@example.com", []))).error).toBe("Your cart is empty");
  expect(api.calls("placeOrder")).toHaveLength(0);
});
test("the action orders the cart's lines and reports a failure", async () => {
  const ok = await checkout({}, data(" Mia ", "mia@example.com"));
  expect(typeof ok.orderId).toBe("number");
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 2 }, { id: 12, qty: 1 }]);
  api.failNext("Payment declined");
  expect((await checkout({}, data("Mia", "mia@example.com"))).error).toBe("Payment declined");
});
test("the form shows the errors next to the fields and keeps what was typed", async () => {
  await shopFor();
  await user.type(field("Email"), "mia@example");
  await place();
  expect(await screen.findByText("Enter your name")).toHaveAttribute("id", "name-error");
  expect(screen.getByText("Enter a valid email")).toHaveAttribute("id", "email-error");
  expect(field("Name")).toHaveAttribute("aria-invalid", "true");
  expect(field("Email")).toHaveAttribute("aria-describedby", "email-error");
  expect(field("Email")).toHaveValue("mia@example");
  expect(api.calls("placeOrder")).toHaveLength(0);
});
test("a successful order shows the pending state, empties the cart and confirms", async () => {
  const { router } = await shopFor();
  await user.type(field("Name"), "Mia");
  await user.type(field("Email"), "mia@example.com");
  api.setDelay(300);
  await place();
  expect(await screen.findByRole("button", { name: "Placing order…" })).toBeDisabled();
  const heading = await screen.findByRole("heading", { name: /^Order #\\d+ confirmed$/ });
  expect(router.pathname).toBe("/orders/" + heading.textContent.match(/\\d+/)[0]);
  expect(screen.getByRole("link", { name: "Cart, 0 items" })).toBeInTheDocument();
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 2 }, { id: 12, qty: 1 }]);
});
test("a failed order keeps the cart and the form", async () => {
  const { router } = await shopFor();
  await user.type(field("Name"), "Liam");
  await user.type(field("Email"), "liam@example.com");
  api.failNext("Payment declined");
  await place();
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(router.pathname).toBe("/cart");
  expect(field("Name")).toHaveValue("Liam");
  expect(screen.getByRole("link", { name: "Cart, 3 items" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Place order" })).toBeEnabled();
});
test("an empty cart has no checkout form", async () => {
  await renderRoute("/cart");
  expect(screen.queryByRole("button", { name: "Place order" })).toBeNull();
});`,
  note: "Four tickets' worth of ideas meet here: the cart lives in the browser (Redux), the order happens on the server (a Server Action), and the form only displays the action's answer. The browser sends <code>{ id, qty }</code> and the server looks up the prices, because anything the browser sends can be changed.",
  traps: [
    {
      label: "no validation on the server",
      files: broken(6, "app/cart/actions.js", "  if (Object.keys(errors).length) return { errors, values };\n", ""),
    },
    {
      label: "the cart is emptied even when the order fails",
      // clears the cart on any answer from the server, and re-runs on every new answer (the dependency is the whole state)
      files: (() => {
        const files = broken(6, "components/CheckoutForm.jsx", "    if (state.orderId) {", "    if (state.error) dispatch(cartCleared());\n    if (state.orderId) {");
        files["components/CheckoutForm.jsx"] = files["components/CheckoutForm.jsx"].replace("[state.orderId, dispatch, router]", "[state, dispatch, router]");
        return files;
      })(),
    },
  ],
  explain: "<p>Ticket 6 of 7. One more: the finishing touches.</p>",
});
