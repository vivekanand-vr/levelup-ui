import type { Challenge } from "../../types";
import { layout } from "../shared";

const actions = (body: string) => `"use server";
import { revalidatePath } from "next/cache";
import { placeOrder } from "shopverse";

export async function buyAgain(formData) {
  const id = Number(formData.get("id"));
${body}
}
`;
const good = `  await placeOrder([{ id, qty: 1 }]);
  revalidatePath("/"); // the order list on this page changed`;

const page = `import { fetchOrders, formatPrice, products } from "shopverse";
import { buyAgain } from "./actions";

export default async function AccountPage() {
  const orders = await fetchOrders();
  const favourites = products.filter((p) => [8, 13].includes(p.id));
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="space-y-2">
        <h2 className="font-semibold">Buy again</h2>
        {favourites.map((p) => (
          <form key={p.id} action={buyAgain} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            <input type="hidden" name="id" value={p.id} />
            <span>{p.name} · {formatPrice(p.price)}</span>
            <button className="rounded-lg bg-blue-600 px-3 py-1 text-sm text-white">Buy {p.name}</button>
          </form>
        ))}
      </section>
      <section>
        <h2 className="font-semibold">Your orders ({orders.length})</h2>
        <ul aria-label="Orders" className="text-sm">
          {orders.map((o) => <li key={o.id}>#{o.id} · {o.status} · {formatPrice(o.total)}</li>)}
        </ul>
      </section>
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w19-04",
  title: "Revalidate after a change",
  difficulty: 2,
  prompt: `<p>The <b>Buy again</b> buttons place an order through the <code>buyAgain</code> action, but <b>Your orders</b> still shows the old list until you reload: the page was rendered before the order existed.</p>
<p>In <code>app/actions.js</code>, after the order is placed, call <code>revalidatePath("/")</code> from <code>next/cache</code>. Next.js then renders the page's Server Components again, and the new order shows up at the top of the list.</p>`,
  hint: [
    "Wait for the order first: <code>await placeOrder(…)</code>, then <code>revalidatePath(\"/\")</code>.",
    "<code>revalidatePath</code> marks a path's data as stale. Because the action ran from that page, the new version is sent back with the action's response.",
  ],
  files: {
    "app/actions.js": actions(`  await placeOrder([{ id, qty: 1 }]);
  // TODO: the order list on the page is now out of date`),
    "app/page.jsx": page,
    "app/layout.jsx": layout,
  },
  entry: "app/actions.js",
  tests: `
const orders = () => within(screen.getByRole("list", { name: "Orders" })).getAllByRole("listitem").map((li) => li.textContent);
test("the account page lists the orders", async () => {
  await renderRoute("/");
  expect(screen.getByText("Your orders (2)")).toBeInTheDocument();
  expect(orders()[0]).toMatch(/^#1003 · processing/);
});
test("buying again shows the new order", async () => {
  await renderRoute("/");
  await user.click(screen.getByRole("button", { name: "Buy AirBuds Wireless" }));
  expect(await screen.findByText("Your orders (3)")).toBeInTheDocument();
  expect(orders()[0]).toMatch(/^#\\d+ · processing · \\$99\\.00$/);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 8, qty: 1 }]);
});
test("each button orders its own product", async () => {
  await renderRoute("/");
  await user.click(screen.getByRole("button", { name: "Buy 65W Fast Charger" }));
  expect(await screen.findByText("Your orders (3)")).toBeInTheDocument();
  expect(orders()[0]).toMatch(/\\$39\\.00$/);
});`,
  solutions: [
    {
      label: "await, then revalidate",
      files: { "app/actions.js": actions(good) },
      note: "Server data is cached by the page that rendered it. A mutation must say which pages it made stale: <code>revalidatePath</code> for a page, or <code>revalidateTag</code> for every page that fetched data with that tag.",
    },
  ],
};
