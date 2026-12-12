import type { Challenge } from "../../types";
import { layout } from "../shared";

const actions = (body: string) => `"use server";
import { redirect } from "next/navigation";
import { placeOrder } from "shopverse";

export async function buyNow() {
${body}
}
`;
const good = `  const { orderId } = await placeOrder([{ id: 8, qty: 1 }]);
  // redirect() throws a special error that Next.js turns into a navigation: call it last, outside try / catch
  redirect("/orders/" + orderId);`;

export const challenge: Challenge = {
  id: "w19-05",
  title: "Redirect after checkout",
  difficulty: 2,
  prompt: `<p>After a successful order, the shopper should land on the order's confirmation page, <b>/orders/2001</b> (whatever the new id is), which shows <b>Order #2001 confirmed</b>. That page is ready.</p>
<p>In the <code>buyNow</code> action (<code>app/actions.js</code>), place the order, then send the browser to <code>/orders/<i>orderId</i></code> with <code>redirect()</code> from <code>next/navigation</code>.</p>`,
  hint: [
    "<code>const { orderId } = await placeOrder(…);</code> then <code>redirect(\"/orders/\" + orderId);</code>",
    "<code>redirect</code> works by throwing. Inside a <code>try</code>, your <code>catch</code> would swallow it: keep it after the <code>try</code> / <code>catch</code>.",
  ],
  files: {
    "app/actions.js": actions(`  const { orderId } = await placeOrder([{ id: 8, qty: 1 }]);
  // TODO: go to the confirmation page`),
    "app/page.jsx": `import { formatPrice, products } from "shopverse";
import { buyNow } from "./actions";

export default function ProductPage() {
  const p = products.find((x) => x.id === 8);
  return (
    <article className="space-y-3">
      <h1 className="text-2xl font-bold">{p.name}</h1>
      <p className="text-xl">{formatPrice(p.price)}</p>
      <form action={buyNow}>
        <button className="rounded-lg bg-blue-600 px-4 py-2 text-white">Buy now</button>
      </form>
    </article>
  );
}
`,
    "app/orders/[id]/page.jsx": `export const metadata = { title: "Order confirmed" };

export default async function OrderPage({ params }) {
  const { id } = await params;
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold">Order #{id} confirmed</h1>
      <p className="text-slate-600">We'll email you when it ships.</p>
    </section>
  );
}
`,
    "app/layout.jsx": layout,
  },
  entry: "app/actions.js",
  tests: `
test("Buy now places the order and shows its confirmation page", async () => {
  const { router } = await renderRoute("/");
  await user.click(screen.getByRole("button", { name: "Buy now" }));
  const heading = await screen.findByRole("heading", { name: /^Order #\\d+ confirmed$/ });
  const orderId = heading.textContent.match(/\\d+/)[0];
  expect(router.pathname).toBe("/orders/" + orderId);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 8, qty: 1 }]);
});
test("the back button returns to the product", async () => {
  const { router } = await renderRoute("/");
  await user.click(screen.getByRole("button", { name: "Buy now" }));
  await screen.findByRole("heading", { name: /confirmed/ });
  router.back();
  expect(await screen.findByRole("heading", { name: "AirBuds Wireless" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "redirect() last",
      files: { "app/actions.js": actions(good) },
      note: "Redirecting after a successful POST (\"post / redirect / get\") means a reload of the confirmation page cannot place the order twice.",
    },
  ],
  traps: [
    {
      label: "redirect inside try / catch",
      files: {
        "app/actions.js": actions(`  try {
    const { orderId } = await placeOrder([{ id: 8, qty: 1 }]);
    redirect("/orders/" + orderId);
  } catch (e) {
    console.error("Checkout failed", e);
  }`),
      },
    },
    {
      label: "returning the URL instead",
      files: {
        "app/actions.js": actions(`  const { orderId } = await placeOrder([{ id: 8, qty: 1 }]);
  return "/orders/" + orderId;`),
      },
    },
  ],
};
