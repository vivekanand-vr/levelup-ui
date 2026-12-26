import type { Challenge } from "../../types";
import { layout } from "../shared";

const ordersPage = `import { fetchOrders, formatPrice } from "shopverse";

export default async function OrdersSlot() {
  const orders = await fetchOrders();
  return (
    <section aria-label="Orders" className="rounded border border-slate-200 p-4">
      <h2 className="font-semibold">Orders</h2>
      <ul>{orders.map((o) => <li key={o.id}>#{o.id}: {formatPrice(o.total)}</li>)}</ul>
    </section>
  );
}
`;
const stockPage = `import { fetchProducts } from "shopverse";

export default async function StockSlot() {
  const { items } = await fetchProducts();
  return (
    <section aria-label="Stock" className="rounded border border-slate-200 p-4">
      <h2 className="font-semibold">Sold out</h2>
      <ul>{items.filter((p) => p.stock === 0).map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </section>
  );
}
`;
const dashLayout = (props: string, slots: string) => `export default function DashboardLayout({ ${props} }) {
  return (
    <div className="space-y-4">
      {children}
${slots}    </div>
  );
}
`;
const stub = (name: string, todo: string) => `// TODO: ${todo}
export default function ${name}() {
  return null;
}
`;
const loading = (name: string, text: string) => `export default function ${name}() {
  return <p className="p-4">${text}</p>;
}
`;
const error = (retry: string) => `"use client";

export default function OrdersError({ error, retry }) {
  return (
    <div role="alert" className="rounded border border-red-200 p-4">
      <p>Orders are not available right now</p>
      ${retry}
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w28-06",
  title: "Dashboard slots",
  difficulty: 3,
  prompt: `<p>The dashboard waits for the orders, then for the stock, and shows nothing if either fails. Split it into two <b>parallel routes</b> that load and fail on their own.</p>
<ul>
<li>Move the orders to <code>@orders/page.jsx</code> and the sold-out products to <code>@stock/page.jsx</code>. Keep each <code>&lt;section&gt;</code> as it is in <code>page.jsx</code>. The page itself keeps only the heading.</li>
<li>In <code>layout.jsx</code>, show both slots under the page.</li>
<li>While they load: <b>Loading orders…</b> and <b>Loading stock…</b>.</li>
<li>If the orders fail: an alert <b>Orders are not available right now</b> and a button <b>Try again</b>. The stock is not affected.</li>
</ul>`,
  hint: [
    "The layout gets a prop for each slot folder, named without the <code>@</code>: <code>function DashboardLayout({ children, orders, stock })</code>.",
    "Each slot page is an async Server Component that fetches only what it shows. <code>loading.jsx</code> in the slot's folder covers only that slot.",
    "<code>error.jsx</code> starts with <code>\"use client\"</code>, and gets <code>retry</code>, which fetches the slot again.",
  ],
  files: {
    "app/dashboard/layout.jsx": dashLayout("children", "      {/* TODO: the slots */}\n"),
    "app/dashboard/page.jsx": `import { fetchOrders, fetchProducts, formatPrice } from "shopverse";

// TODO: move the two sections into slots
export default async function DashboardPage() {
  const orders = await fetchOrders();
  const { items } = await fetchProducts();
  return (
    <>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <section aria-label="Orders" className="rounded border border-slate-200 p-4">
        <h2 className="font-semibold">Orders</h2>
        <ul>{orders.map((o) => <li key={o.id}>#{o.id}: {formatPrice(o.total)}</li>)}</ul>
      </section>
      <section aria-label="Stock" className="rounded border border-slate-200 p-4">
        <h2 className="font-semibold">Sold out</h2>
        <ul>{items.filter((p) => p.stock === 0).map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      </section>
    </>
  );
}
`,
    "app/dashboard/@orders/page.jsx": stub("OrdersSlot", "the orders"),
    "app/dashboard/@orders/loading.jsx": stub("OrdersLoading", "Loading orders…"),
    "app/dashboard/@orders/error.jsx": `"use client";\n\n` + stub("OrdersError", "the message, and Try again"),
    "app/dashboard/@stock/page.jsx": stub("StockSlot", "the sold-out products"),
    "app/dashboard/@stock/loading.jsx": stub("StockLoading", "Loading stock…"),
    "app/page.jsx": `export default function HomePage() {\n  return <h1 className="text-2xl font-bold">Welcome to ShopVerse</h1>;\n}\n`,
    "app/layout.jsx": layout(`
          <Link href="/dashboard" className="text-sm">Dashboard</Link>`),
  },
  entry: "app/dashboard/layout.jsx",
  tests: `
const region = (name) => screen.findByRole("region", { name });
test("shows the heading and both parts", async () => {
  await renderRoute("/dashboard");
  expect(screen.getAllByRole("heading", { name: "Dashboard" })).toHaveLength(1);
  expect(within(await region("Orders")).getByText("#1003: $1,199.00")).toBeInTheDocument();
  expect(within(await region("Stock")).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Pixelite 8", "Pocket Speaker", "Summer Dress"]);
  expect(screen.getAllByRole("region")).toHaveLength(2);
});
test("the heading is there at once, and each part says that it is loading", async () => {
  await renderRoute("/");
  api.setDelay(300);
  await user.click(screen.getByRole("link", { name: "Dashboard" }));
  expect(await screen.findByText("Loading orders…", {}, { timeout: 250 })).toBeInTheDocument();
  expect(screen.getByText("Loading stock…")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
  await region("Orders");
  await region("Stock");
  expect(screen.queryByText(/Loading/)).toBeNull();
});
test("failed orders leave the stock alone, and can be tried again", async () => {
  await renderRoute("/");
  // The orders answer first, so they get the error
  api.failNext("Database is down");
  await user.click(screen.getByRole("link", { name: "Dashboard" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Orders are not available right now");
  expect(await region("Stock")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await region("Orders")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
});`,
  solutions: [
    {
      label: "two slots",
      files: {
        "app/dashboard/layout.jsx": dashLayout(
          "children, orders, stock",
          `      <div className="grid gap-4 md:grid-cols-2">
        {orders}
        {stock}
      </div>
`,
        ),
        "app/dashboard/page.jsx": `export default function DashboardPage() {
  return <h1 className="text-2xl font-bold">Dashboard</h1>;
}
`,
        "app/dashboard/@orders/page.jsx": ordersPage,
        "app/dashboard/@orders/loading.jsx": loading("OrdersLoading", "Loading orders…"),
        "app/dashboard/@orders/error.jsx": error(`<button onClick={() => retry()} className="underline">Try again</button>`),
        "app/dashboard/@stock/page.jsx": stockPage,
        "app/dashboard/@stock/loading.jsx": loading("StockLoading", "Loading stock…"),
      },
      note: "<code>&lt;Suspense&gt;</code> around two async components gives the same loading behaviour. Slots add their own error screens and their own pages per URL, and a layout can choose between them, for example <code>user.isAdmin ? admin : customer</code>. Both slots run either way, so each one must check permissions itself. One difference in a real build: a page that reads no cookies, headers or search parameters is rendered once, while building. A real dashboard reads the session, which makes it run for every request; otherwise call <code>await connection()</code> from <code>next/server</code> first.",
    },
  ],
};
