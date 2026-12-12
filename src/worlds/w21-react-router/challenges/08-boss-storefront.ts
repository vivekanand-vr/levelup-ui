import type { Challenge } from "../../types";

const appJsx = `import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { routes } from "./routes";

export default function App({ initialPath = "/" }) {
  const [router] = useState(() => createMemoryRouter(routes, { initialEntries: [initialPath] }));
  return <RouterProvider router={router} />;
}
`;

const notFound = `import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="space-y-2 p-4">
      <h2 className="text-lg font-bold">Page not found</h2>
      <Link to="/" className="underline">Back to shop</Link>
    </section>
  );
}
`;

const confirmation = `import { useParams } from "react-router-dom";

export default function Confirmation() {
  const { orderId } = useParams();
  return (
    <section className="space-y-1 p-4">
      <h2 className="text-lg font-bold">Thank you for your order</h2>
      <p>Order #{orderId}</p>
    </section>
  );
}
`;

const layout = (body: string, imp: string) => `import { ${imp} } from "react-router-dom";

export default function Layout() {
${body}
}
`;

const goodLayout = layout(
  `  const navigation = useNavigation();
  return (
    <div className="min-h-screen">
      <header className="flex items-center gap-6 border-b p-3">
        <h1 className="text-xl font-bold">ShopVerse</h1>
        <nav>
          <NavLink to="/" end className={({ isActive }) => (isActive ? "font-bold" : "")}>Shop</NavLink>
        </nav>
        {navigation.state === "loading" && <p role="status" className="text-sm text-slate-500">Loading…</p>}
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );`,
  "NavLink, Outlet, useNavigation",
);

const list = (body: string, imp: string) => `import { ${imp} } from "react-router-dom";

export default function ProductList() {
${body}
}
`;

const goodList = list(
  `  const { items, total, q } = useLoaderData();
  return (
    <section className="space-y-3 p-4">
      <h2 className="text-lg font-bold">Products</h2>
      {/* A GET form puts the field in the URL (/?q=…), which re-runs the loader */}
      <Form role="search" className="flex items-center gap-2">
        <label className="flex items-center gap-2">
          Search
          <input name="q" defaultValue={q} className="rounded border px-2 py-1" />
        </label>
        <button type="submit" className="rounded bg-indigo-600 px-3 py-1 text-white">Search</button>
      </Form>
      <p>{total} products</p>
      <ul className="list-disc pl-6">
        {items.map((p) => (
          <li key={p.id}>
            <Link to={"/products/" + p.id}>{p.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );`,
  "Form, Link, useLoaderData",
);

const productPage = (body: string, imp: string) => `import { ${imp} } from "react-router-dom";
import { formatPrice } from "shopverse";

export default function ProductPage() {
${body}
}
`;

const goodProduct = productPage(
  `  const product = useLoaderData();
  const data = useActionData();
  const navigation = useNavigation();
  const ordering = navigation.state === "submitting";
  return (
    <article className="space-y-3 p-4">
      <h2 className="text-lg font-bold">{product.name}</h2>
      <p>{formatPrice(product.price)}</p>
      <Form method="post" className="flex items-center gap-2">
        <label className="flex items-center gap-2">
          Quantity
          <input name="qty" type="number" min="1" defaultValue="1" className="w-20 rounded border px-2 py-1" />
        </label>
        <button type="submit" disabled={ordering} className="rounded bg-indigo-600 px-3 py-1 text-white disabled:opacity-50">
          {ordering ? "Ordering…" : "Buy now"}
        </button>
      </Form>
      {data?.error && <p role="alert" className="text-red-600">{data.error}</p>}
      <Link to="/" className="underline">All products</Link>
    </article>
  );`,
  "Form, Link, useActionData, useLoaderData, useNavigation",
);

const errorPage = (body: string) => `import { Link, useRouteError } from "react-router-dom";

export default function ErrorPage() {
${body}
}
`;

const goodError = errorPage(`  const error = useRouteError();
  return (
    <div role="alert" className="m-4 space-y-2 rounded-lg bg-red-50 p-4 text-red-700">
      <p>{error.message}</p>
      <Link to="/" className="underline">Back to shop</Link>
    </div>
  );`);

const routesFile = (body: string, helpers = "") => `import { redirect } from "react-router-dom";
import { fetchProducts, fetchProduct, placeOrder } from "shopverse";
import Layout from "./Layout";
import ProductList from "./ProductList";
import ProductPage from "./ProductPage";
import Confirmation from "./Confirmation";
import ErrorPage from "./ErrorPage";
import NotFound from "./NotFound";
${helpers}
export const routes = [
${body}
];
`;

const listLoader = `// The loader of the list: the search text comes from the URL's query string
async function listLoader({ request }) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  const { items, total } = await fetchProducts({ search: q });
  return { items, total, q };
}`;

const productAction = `// The action of the product page: the product comes from the URL, the quantity from the form
async function orderAction({ request, params }) {
  const form = await request.formData();
  try {
    const { orderId } = await placeOrder([{ id: Number(params.id), qty: Number(form.get("qty")) }]);
    return redirect("/orders/" + orderId);
  } catch (e) {
    return { error: e.message };
  }
}`;

const goodRoutes = routesFile(
  `  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <ProductList />, loader: listLoader },
      {
        path: "products/:id",
        element: <ProductPage />,
        loader: ({ params }) => fetchProduct(params.id),
        action: orderAction,
        // The error replaces only this page: the layout around it stays
        errorElement: <ErrorPage />,
      },
      { path: "orders/:orderId", element: <Confirmation /> },
      { path: "*", element: <NotFound /> },
    ],
  },`,
  `\n${listLoader}\n\n${productAction}\n`,
);

const tsRoutes = goodRoutes
  .replace('import { redirect } from "react-router-dom";', 'import { redirect, type LoaderFunctionArgs, type ActionFunctionArgs, type RouteObject } from "react-router-dom";')
  .replace("export const routes = [", "export const routes: RouteObject[] = [")
  .replace("async function listLoader({ request })", "async function listLoader({ request }: LoaderFunctionArgs)")
  .replace("async function orderAction({ request, params })", "async function orderAction({ request, params }: ActionFunctionArgs)")
  .replace("return { error: e.message };", 'return { error: e instanceof Error ? e.message : "Order failed" };');

export const challenge: Challenge = {
  id: "w21-08",
  title: "Boss: the storefront",
  difficulty: 4,
  prompt: `<p>Build a small storefront with a data router. The files exist with comments; <code>NotFound.jsx</code> and <code>Confirmation.jsx</code> are ready, the rest is yours. Keep exporting <code>routes</code> from <code>routes.jsx</code>.</p>
<h4>Routes (<code>routes.jsx</code>)</h4>
<ul>
<li><code>/</code> renders <code>Layout</code>, with these children: the <b>index</b> (<code>ProductList</code>), <code>products/:id</code> (<code>ProductPage</code>), <code>orders/:orderId</code> (<code>Confirmation</code>) and a catch-all <code>*</code> (<code>NotFound</code>).</li>
<li>The index has a <code>loader</code> that reads <code>q</code> from the URL (<code>new URL(request.url).searchParams</code>) and returns <code>{ items, total, q }</code> from <code>fetchProducts({ search: q })</code>.</li>
<li><code>products/:id</code> has a <code>loader</code> (<code>fetchProduct(params.id)</code>), an <code>errorElement</code> and an <code>action</code>: it places an order for that product with the form's <b>Quantity</b> (as a number) and <code>redirect</code>s to <code>/orders/&lt;orderId&gt;</code>. If <code>placeOrder</code> fails, return <code>{ error: message }</code>.</li>
</ul>
<h4>Components</h4>
<ul>
<li><b><code>Layout</code></b>: an <code>&lt;h1&gt;ShopVerse&lt;/h1&gt;</code>, a <code>NavLink</code> <b>Shop</b> to <code>/</code> (active only on exactly <code>/</code>: class <code>font-bold</code>, and <code>aria-current</code>), the page in an <code>&lt;Outlet /&gt;</code> inside <code>&lt;main&gt;</code>, and <code>&lt;p role="status"&gt;Loading…&lt;/p&gt;</code> <b>only</b> while <code>useNavigation().state</code> is <code>"loading"</code>.</li>
<li><b><code>ProductList</code></b>: <code>&lt;h2&gt;Products&lt;/h2&gt;</code>; a search <code>&lt;Form role="search"&gt;</code> (method GET) with a text field <b>Search</b> named <code>q</code> (its default value is the current <code>q</code>) and a button <b>Search</b>; the text <b>N products</b> (the loader's <code>total</code>); one link per product, named after it, to <code>/products/&lt;id&gt;</code>.</li>
<li><b><code>ProductPage</code></b>: the product's name in an <code>&lt;h2&gt;</code> and its price (<code>formatPrice</code>); a <code>&lt;Form method="post"&gt;</code> with a number field <b>Quantity</b> (named <code>qty</code>, starts at 1) and a button <b>Buy now</b>, which is disabled and reads <b>Ordering…</b> while the order is submitted; the action's <code>error</code> in a <code>role="alert"</code>.</li>
<li><b><code>ErrorPage</code></b>: the route error's <code>message</code> in a <code>role="alert"</code>, and a link <b>Back to shop</b> to <code>/</code>. An unknown product (<code>/products/99</code>) must show it <b>inside</b> the layout: the <code>&lt;h1&gt;</code> stays.</li>
</ul>`,
  hint: [
    "Start with the skeleton: a layout route with <code>children</code>, an <code>index: true</code> child and a <code>*</code> child. Then add one loader or action at a time and check the preview.",
    "A <code>&lt;Form&gt;</code> without <code>method</code> is a GET: it navigates to the same route with <code>?q=…</code>, which re-runs the index loader. <code>method=\"post\"</code> calls the route's <code>action</code>.",
    "Where you put the <code>errorElement</code> decides what is replaced. On the <code>products/:id</code> route only that page is replaced; on the layout route, everything would be.",
    "<code>useNavigation().state</code> is <code>\"loading\"</code> for the Link and GET-form navigations, and <code>\"submitting\"</code> while a POST action runs. The action gets <code>{ request, params }</code>.",
  ],
  files: {
    "routes.jsx": `import { redirect } from "react-router-dom";
import { fetchProducts, fetchProduct, placeOrder } from "shopverse";
import Layout from "./Layout";
import ProductList from "./ProductList";
import ProductPage from "./ProductPage";
import Confirmation from "./Confirmation";
import ErrorPage from "./ErrorPage";
import NotFound from "./NotFound";

// TODO: listLoader, orderAction

export const routes = [
  // TODO: "/" with Layout and its children: index, products/:id, orders/:orderId, *
  { path: "/", element: <Layout /> },
];
`,
    "Layout.jsx": layout(
      `  // TODO: h1, the Shop NavLink, the "Loading…" status while navigating, and the Outlet
  return <p>TODO</p>;`,
      "NavLink, Outlet, useNavigation",
    ),
    "ProductList.jsx": list(
      `  // TODO: useLoaderData(): the search form (GET), the count and the links
  return <p>TODO</p>;`,
      "Form, Link, useLoaderData",
    ),
    "ProductPage.jsx": productPage(
      `  // TODO: useLoaderData(): name, price and the order form (POST), with its pending and error states
  return <p>TODO</p>;`,
      "Form, Link, useActionData, useLoaderData, useNavigation",
    ),
    "ErrorPage.jsx": errorPage(`  // TODO: useRouteError(): the message in a role="alert", with a link back to /
  return <p>Oops</p>;`),
    "Confirmation.jsx": confirmation,
    "NotFound.jsx": notFound,
    "App.jsx": appJsx,
  },
  entry: "App.jsx",
  tests: `
const header = () => screen.getByRole("heading", { level: 1, name: "ShopVerse" });
const mainHeading = async (name) => within(await screen.findByRole("main")).findByRole("heading", { name });

test("the index route lists every product, inside the layout", async () => {
  render(<App />);
  expect(await mainHeading("Products")).toBeInTheDocument();
  expect(header()).toBeInTheDocument();
  expect(screen.getByText("24 products")).toBeInTheDocument();
  expect(within(screen.getByRole("main")).getAllByRole("link")).toHaveLength(24);
  expect(screen.getByRole("link", { name: "Nova X1 Pro" })).toHaveAttribute("href", "/products/2");
  expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("aria-current", "page");
});
test("the search text of the URL filters the list through the loader", async () => {
  render(<App initialPath="/?q=nova" />);
  await mainHeading("Products");
  expect(screen.getByRole("textbox", { name: "Search" })).toHaveValue("nova");
  expect(screen.getByText("2 products")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Nova X1 Pro" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Pixelite 8" })).toBeNull();
});
test("submitting the search form filters again", async () => {
  render(<App />);
  await mainHeading("Products");
  await user.type(screen.getByRole("textbox", { name: "Search" }), "speaker");
  await user.click(screen.getByRole("button", { name: "Search" }));
  expect(await screen.findByText("2 products")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Pocket Speaker" })).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Search" })).toHaveValue("speaker");
  const last = api.calls("fetchProducts").at(-1);
  expect(last.args.search).toBe("speaker");
});
test("a product page: loader, Shop link no longer active, status while loading", async () => {
  render(<App />);
  await mainHeading("Products");
  api.setDelay(300);
  await user.click(screen.getByRole("link", { name: "BassPro Headphones" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Loading…");
  expect(await mainHeading("BassPro Headphones")).toBeInTheDocument();
  expect(screen.getByText("$149.00")).toBeInTheDocument();
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByRole("link", { name: "Shop" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("link", { name: "Shop" })).not.toHaveClass("font-bold");
  expect(header()).toBeInTheDocument();
});
test("an unknown product shows its error inside the layout", async () => {
  render(<App initialPath="/products/99" />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Product 99 not found");
  expect(header()).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Back to shop" }));
  expect(await mainHeading("Products")).toBeInTheDocument();
});
test("buying redirects to the confirmation", async () => {
  render(<App initialPath="/products/7" />);
  await mainHeading("BassPro Headphones");
  const qty = screen.getByRole("spinbutton", { name: "Quantity" });
  expect(qty).toHaveValue(1);
  await user.clear(qty);
  await user.type(qty, "3");
  api.setDelay(300);
  await user.click(screen.getByRole("button", { name: "Buy now" }));
  expect(await screen.findByRole("button", { name: "Ordering…" })).toBeDisabled();
  expect(await mainHeading("Thank you for your order")).toBeInTheDocument();
  expect(screen.getByText(/Order #\\d+/)).toBeInTheDocument();
  expect(header()).toBeInTheDocument();
  expect(api.calls("placeOrder")).toHaveLength(1);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 7, qty: 3 }]);
});
test("a failed order stays on the product page with the message", async () => {
  render(<App initialPath="/products/4" />);
  await mainHeading("AeroBook 14");
  api.failNext("Payment declined");
  await user.click(screen.getByRole("button", { name: "Buy now" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByRole("heading", { name: "AeroBook 14" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Buy now" })).not.toBeDisabled();
});
test("unknown URLs get the not-found page inside the layout", async () => {
  render(<App initialPath="/no/such/page" />);
  expect(await mainHeading("Page not found")).toBeInTheDocument();
  expect(header()).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Back to shop" }));
  expect(await mainHeading("Products")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "layout route, loaders, action",
      files: {
        "routes.jsx": goodRoutes,
        "Layout.jsx": goodLayout,
        "ProductList.jsx": goodList,
        "ProductPage.jsx": goodProduct,
        "ErrorPage.jsx": goodError,
      },
      ts: {
        "routes.tsx": tsRoutes,
        "Layout.tsx": goodLayout,
        "ProductList.tsx": goodList,
        "ProductPage.tsx": goodProduct,
        "ErrorPage.tsx": errorPage(`  const error = useRouteError();
  const message = error instanceof Error ? error.message : "Something went wrong";
  return (
    <div role="alert" className="m-4 space-y-2 rounded-lg bg-red-50 p-4 text-red-700">
      <p>{message}</p>
      <Link to="/" className="underline">Back to shop</Link>
    </div>
  );`),
      },
      note: "Everything the page needs is decided by the URL: the loader of the index reads <code>?q=</code>, the product loader reads <code>:id</code>, and the action reads <code>:id</code> plus the form. The components only render what the router gives them, and <code>useNavigation()</code> is the one place that knows something is in flight.",
    },
  ],
  traps: [
    {
      label: "the loader ignores the URL's search text",
      files: {
        "routes.jsx": goodRoutes.replace("fetchProducts({ search: q })", "fetchProducts()"),
        "Layout.jsx": goodLayout,
        "ProductList.jsx": goodList,
        "ProductPage.jsx": goodProduct,
        "ErrorPage.jsx": goodError,
      },
    },
    {
      label: "errorElement on the layout route (the whole page is replaced)",
      files: {
        "routes.jsx": goodRoutes
          .replace("        errorElement: <ErrorPage />,\n", "")
          .replace("    element: <Layout />,\n", "    element: <Layout />,\n    errorElement: <ErrorPage />,\n"),
        "Layout.jsx": goodLayout,
        "ProductList.jsx": goodList,
        "ProductPage.jsx": goodProduct,
        "ErrorPage.jsx": goodError,
      },
    },
    {
      label: "the action does not redirect",
      files: {
        "routes.jsx": goodRoutes.replace('return redirect("/orders/" + orderId);', "return { error: null, orderId };"),
        "Layout.jsx": goodLayout,
        "ProductList.jsx": goodList,
        "ProductPage.jsx": goodProduct,
        "ErrorPage.jsx": goodError,
      },
    },
  ],
  explain:
    "This is the data-router loop: a navigation (a link, a GET form or a redirect) matches routes, runs their loaders, then renders; a POST form runs an action first and the loaders again afterwards. <code>errorElement</code> placement and the relative paths of children are the details that usually go wrong.",
};
