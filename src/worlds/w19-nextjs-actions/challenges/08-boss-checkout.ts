import type { Challenge } from "../../types";
import { layout } from "../shared";
import { cartDb } from "./07-remove-with-a-bound-action";

const goodActions = `"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { placeOrder } from "shopverse";
import { clearCart, getCart, removeFromCart } from "@/lib/cart";

const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export async function removeItem(id) {
  await removeFromCart(id);
  revalidatePath("/cart");
}

export async function checkout(prevState, formData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();

  // 1. Validate on the server; return the errors (and the values, to refill the form)
  const errors = {};
  if (!name) errors.name = "Enter your name";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email";
  if (Object.keys(errors).length) return { errors, values: { name, email } };

  // 2. Place the order; a failure is returned as a message, and the cart is kept
  const items = await getCart();
  let orderId;
  try {
    ({ orderId } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty }))));
  } catch (e) {
    return { error: e.message, values: { name, email } };
  }

  // 3. Success: empty the cart, refresh what showed it, and go to the confirmation (outside the try)
  await clearCart();
  revalidatePath("/cart");
  redirect("/orders/" + orderId);
}
`;

const goodForm = `"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { checkout } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50">
      {pending ? "Placing order…" : "Place order"}
    </button>
  );
}

function Field({ name, label, type = "text", state }) {
  const error = state.errors?.[name];
  return (
    <div className="text-sm">
      <label className="block">
        {label}
        <input
          name={name}
          type={type}
          defaultValue={state.values?.[name] ?? ""}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? name + "-error" : undefined}
          className="block w-full rounded border border-slate-300 px-2 py-1 aria-invalid:border-red-500"
        />
      </label>
      {/* outside the label, so it is not part of the field's name; aria-describedby links it */}
      {error && <span id={name + "-error"} className="text-red-600">{error}</span>}
    </div>
  );
}

export default function CheckoutForm() {
  const [state, formAction] = useActionState(checkout, {});
  return (
    <form action={formAction} noValidate className="space-y-3">
      <Field name="name" label="Name" state={state} />
      <Field name="email" label="Email" type="email" state={state} />
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <SubmitButton />
    </form>
  );
}
`;

const cartPage = `import { formatPrice } from "shopverse";
import { getCart } from "@/lib/cart";
import { removeItem } from "./actions";
import CheckoutForm from "./CheckoutForm";

export const metadata = { title: "Cart" };

export default async function CartPage() {
  const items = await getCart();
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  if (items.length === 0) return <p>Your cart is empty</p>;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold">Cart</h1>
        <ul aria-label="Cart" className="divide-y divide-slate-200">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between py-2">
              <span>{item.name} × {item.qty}</span>
              <form action={removeItem.bind(null, item.id)}>
                <button aria-label={"Remove " + item.name} className="text-sm text-red-600">Remove</button>
              </form>
            </li>
          ))}
        </ul>
        <p className="font-semibold">Total: {formatPrice(total)}</p>
      </section>
      <CheckoutForm />
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w19-08",
  title: "BOSS: Checkout",
  difficulty: 4,
  prompt: `<p>The cart page at <code>/cart</code> is ready; checkout is not. Write the <code>checkout</code> Server Action in <code>app/cart/actions.js</code> and the <code>CheckoutForm</code> in <code>app/cart/CheckoutForm.jsx</code>:</p>
<ul>
<li><b>Form</b> (a Client Component with <code>useActionState(checkout, {})</code>): fields <b>Name</b> and <b>Email</b> (inputs named <code>name</code> and <code>email</code>) and a submit button <b>Place order</b> that reads <b>Placing order…</b> and is disabled while pending (<code>useFormStatus</code>, in a child component).</li>
<li><b>Validation, in the action</b>: an empty name → <b>Enter your name</b>; an email not like <code>a@b.c</code> → <b>Enter a valid email</b>. Return them as <code>{ errors: { name, email } }</code>; the form shows each one next to its field (<code>aria-invalid</code>, <code>aria-describedby</code>) and keeps what was typed. No order is placed.</li>
<li><b>Ordering</b>: <code>placeOrder</code> with the cart's lines as <code>{ id, qty }</code>. If it fails, return <code>{ error: message }</code> (shown in a <code>role="alert"</code>; the cart is kept). If it succeeds: <code>clearCart()</code>, <code>revalidatePath("/cart")</code> and <code>redirect</code> to <code>/orders/<i>orderId</i></code>, which shows <b>Order #2001 confirmed</b>.</li>
</ul>`,
  hint: [
    "Keep the typed values in the returned state and use them as each input's <code>defaultValue</code>: React resets a form after its action runs.",
    "Put <code>placeOrder</code> in a <code>try</code> / <code>catch</code>, but call <code>redirect</code> after it: it throws on purpose.",
    "<code>useFormStatus</code> only sees a form from a component rendered <i>inside</i> it.",
  ],
  files: {
    "app/cart/actions.js": `"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { placeOrder } from "shopverse";
import { clearCart, getCart, removeFromCart } from "@/lib/cart";

export async function removeItem(id) {
  await removeFromCart(id);
  revalidatePath("/cart");
}

export async function checkout(prevState, formData) {
  // TODO: validate, place the order, then clear the cart, revalidate and redirect
  return {};
}
`,
    "app/cart/CheckoutForm.jsx": `"use client";

// TODO: the checkout form (useActionState, errors next to the fields, a pending submit button)
export default function CheckoutForm() {
  return <form />;
}
`,
    "app/cart/page.jsx": cartPage,
    "app/orders/[id]/page.jsx": `export default async function OrderPage({ params }) {
  const { id } = await params;
  return <h1 className="text-2xl font-bold">Order #{id} confirmed</h1>;
}
`,
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/cart");\n}\n`,
    "lib/cart.js": cartDb,
    "app/layout.jsx": layout,
  },
  entry: "app/cart/actions.js",
  tests: `
import { getCart, resetCart } from "./lib/cart";
const field = (name) => screen.getByRole("textbox", { name });
const place = () => user.click(screen.getByRole("button", { name: "Place order" }));
test("missing details are explained next to their fields, and nothing is ordered", async () => {
  resetCart();
  await renderRoute("/cart");
  await user.type(field("Email"), "mia@example");
  await place();
  expect(await screen.findByText("Enter your name")).toHaveAttribute("id", "name-error");
  expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
  expect(field("Name")).toHaveAttribute("aria-invalid", "true");
  expect(field("Email")).toHaveAttribute("aria-describedby", "email-error");
  expect(field("Email")).toHaveValue("mia@example");
  expect(api.calls("placeOrder")).toHaveLength(0);
});
test("a valid checkout orders the cart and shows the confirmation", async () => {
  resetCart();
  const { router } = await renderRoute("/cart");
  await user.type(field("Name"), "Mia");
  await user.type(field("Email"), "mia@example.com");
  api.setDelay(300);
  await place();
  expect(await screen.findByRole("button", { name: "Placing order…" })).toBeDisabled();
  const heading = await screen.findByRole("heading", { name: /^Order #\\d+ confirmed$/ });
  expect(router.pathname).toBe("/orders/" + heading.textContent.match(/\\d+/)[0]);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 1, qty: 1 }, { id: 8, qty: 2 }, { id: 12, qty: 1 }]);
  expect(await getCart()).toEqual([]);
});
test("a failed payment keeps the cart and says why", async () => {
  resetCart();
  const { router } = await renderRoute("/cart");
  await user.type(field("Name"), "Liam");
  await user.type(field("Email"), "liam@example.com");
  api.failNext("Payment declined");
  await place();
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(router.pathname).toBe("/cart");
  expect(field("Name")).toHaveValue("Liam");
  expect(await getCart()).toHaveLength(3);
});
test("removing a line still works", async () => {
  resetCart();
  await renderRoute("/cart");
  await user.click(screen.getByRole("button", { name: "Remove Nova X1 Smartphone" }));
  expect(await screen.findByText("Total: $227.00")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "validate, order, redirect",
      files: { "app/cart/actions.js": goodActions, "app/cart/CheckoutForm.jsx": goodForm },
      note: "The whole flow lives in one server function that a form calls directly: validation the browser cannot skip, the order, the cache update and the navigation. The client code is only about showing state: errors, values and pending.",
    },
  ],
  traps: [
    {
      label: "redirect inside the try",
      files: {
        "app/cart/actions.js": goodActions.replace(
          `  let orderId;
  try {
    ({ orderId } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty }))));
  } catch (e) {
    return { error: e.message, values: { name, email } };
  }

  // 3. Success: empty the cart, refresh what showed it, and go to the confirmation (outside the try)
  await clearCart();
  revalidatePath("/cart");
  redirect("/orders/" + orderId);`,
          `  try {
    const { orderId } = await placeOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
    await clearCart();
    revalidatePath("/cart");
    redirect("/orders/" + orderId);
  } catch (e) {
    return { error: e.message, values: { name, email } };
  }`,
        ),
        "app/cart/CheckoutForm.jsx": goodForm,
      },
    },
    {
      label: "the cart is cleared before payment",
      files: {
        "app/cart/actions.js": goodActions.replace(
          `  const items = await getCart();
  let orderId;`,
          `  const items = await getCart();
  await clearCart();
  let orderId;`,
        ),
        "app/cart/CheckoutForm.jsx": goodForm,
      },
    },
  ],
};
