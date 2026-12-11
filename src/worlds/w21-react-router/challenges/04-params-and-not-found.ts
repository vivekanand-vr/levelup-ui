import type { Challenge } from "../../types";

const appJsx = `import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { routes } from "./routes";

export default function App({ initialPath = "/" }) {
  const [router] = useState(() => createMemoryRouter(routes, { initialEntries: [initialPath] }));
  return <RouterProvider router={router} />;
}
`;

const pages = `import { Link } from "react-router-dom";
import { products } from "shopverse";

export function Home() {
  return (
    <section className="p-4">
      <h1 className="text-xl font-bold">Welcome to ShopVerse</h1>
      <Link to="/products">See the catalogue</Link>
    </section>
  );
}

export function ProductList() {
  return (
    <section className="p-4">
      <h1 className="text-xl font-bold">Catalogue</h1>
      <ul className="list-disc pl-6">
        {products.slice(0, 6).map((p) => (
          <li key={p.id}>
            <Link to={"/products/" + p.id}>{p.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NotFound() {
  return (
    <section className="p-4">
      <h1 className="text-xl font-bold">Page not found</h1>
      <Link to="/">Back to shop</Link>
    </section>
  );
}
`;

const page = (body: string) => `import { useParams, useNavigate } from "react-router-dom";
import { products, formatPrice } from "shopverse";

export default function ProductPage() {
${body}
}
`;

const good = page(`  const { id } = useParams();
  const navigate = useNavigate();
  // URL params are always strings: compare numbers with numbers
  const product = products.find((p) => p.id === Number(id));

  if (!product) return <h1 className="p-4 text-xl font-bold">Product not found</h1>;

  return (
    <article className="space-y-2 p-4">
      <button onClick={() => navigate(-1)} className="rounded border px-2 py-1 text-sm">Back</button>
      <h1 className="text-xl font-bold">{product.name}</h1>
      <p>{formatPrice(product.price)}</p>
    </article>
  );`);

const routesFile = (body: string) => `import { Home, ProductList, NotFound } from "./pages";
import ProductPage from "./ProductPage";

export const routes = [
  { path: "/", element: <Home /> },
  { path: "/products", element: <ProductList /> },
${body}
];
`;

const goodRoutes = routesFile(`  { path: "/products/:id", element: <ProductPage /> },
  { path: "*", element: <NotFound /> },`);

export const challenge: Challenge = {
  id: "w21-04",
  title: "One route, many products",
  difficulty: 2,
  prompt: `<p>The catalogue lists products as links like <code>/products/7</code>, but no route answers them yet, and <code>ProductPage.jsx</code> always shows the first product.</p>
<ul>
<li>In <code>routes.jsx</code>, add a route <code>/products/:id</code> for <code>ProductPage</code>.</li>
<li>In <code>ProductPage</code>, read <code>id</code> with <code>useParams</code> and show the product: its name in an <code>&lt;h1&gt;</code> and its price (<code>formatPrice</code>, e.g. <b>$149.00</b>). If there is no such product, show <code>&lt;h1&gt;Product not found&lt;/h1&gt;</code>.</li>
<li>The <b>Back</b> button goes back one step in the history with <code>useNavigate</code> (<code>navigate(-1)</code>).</li>
<li>Add a catch-all route <code>*</code> that shows the ready-made <code>NotFound</code> page (<b>Page not found</b>, with a <b>Back to shop</b> link) for any other URL.</li>
</ul>`,
  hint: [
    "<code>{ path: \"/products/:id\", element: &lt;ProductPage /&gt; }</code>. <code>:id</code> becomes <code>useParams().id</code>.",
    "Params are strings (<code>\"7\"</code>), the ids in <code>products</code> are numbers. <code>Number(id)</code> before comparing.",
    "<code>const navigate = useNavigate();</code> then <code>onClick={() =&gt; navigate(-1)}</code>. The route <code>path: \"*\"</code> matches anything no other route matched.",
  ],
  files: {
    "routes.jsx": routesFile(`  // TODO: the product page and a catch-all route`),
    "ProductPage.jsx": page(`  // TODO: read :id from the URL (useParams) instead of always using the first product
  const product = products[0];
  return (
    <article className="space-y-2 p-4">
      <button className="rounded border px-2 py-1 text-sm">Back</button>
      <h1 className="text-xl font-bold">{product.name}</h1>
      <p>{formatPrice(product.price)}</p>
    </article>
  );`),
    "pages.jsx": pages,
    "App.jsx": appJsx,
  },
  entry: "App.jsx",
  tests: `
test("the product page shows the product of the URL", () => {
  render(<App initialPath="/products/7" />);
  expect(screen.getByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(screen.getByText("$149.00")).toBeInTheDocument();
});
test("another id, another product", () => {
  render(<App initialPath="/products/12" />);
  expect(screen.getByRole("heading", { name: "Wireless Mouse" })).toBeInTheDocument();
  expect(screen.getByText("$29.00")).toBeInTheDocument();
});
test("an unknown product", () => {
  render(<App initialPath="/products/999" />);
  expect(screen.getByRole("heading", { name: "Product not found" })).toBeInTheDocument();
});
test("any other URL shows the not-found page", async () => {
  render(<App initialPath="/nothing/here" />);
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Back to shop" }));
  expect(screen.getByRole("heading", { name: "Welcome to ShopVerse" })).toBeInTheDocument();
});
test("Back returns to the list", async () => {
  render(<App initialPath="/products" />);
  await user.click(screen.getByRole("link", { name: "Nova X1 Pro" }));
  expect(screen.getByRole("heading", { name: "Nova X1 Pro" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Pixelite 8" }));
  expect(screen.getByRole("heading", { name: "Pixelite 8" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "useParams + navigate(-1)",
      files: { "routes.jsx": goodRoutes, "ProductPage.jsx": good },
      ts: {
        "routes.tsx": goodRoutes,
        "ProductPage.tsx": page(`  // useParams<{ id: string }>(): every param is a string (or undefined)
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const product = products.find((p) => p.id === Number(id));

  if (!product) return <h1 className="p-4 text-xl font-bold">Product not found</h1>;

  return (
    <article className="space-y-2 p-4">
      <button onClick={() => navigate(-1)} className="rounded border px-2 py-1 text-sm">Back</button>
      <h1 className="text-xl font-bold">{product.name}</h1>
      <p>{formatPrice(product.price)}</p>
    </article>
  );`),
      },
      note: "<code>:id</code> in the path is a <b>dynamic segment</b>: <code>useParams()</code> returns <code>{ id: \"7\" }</code>. It is a string, so convert it before comparing with numeric ids. <code>navigate(-1)</code> is the same as the browser's back button.",
    },
  ],
  traps: [
    {
      label: "comparing the string id with a number",
      files: {
        "routes.jsx": goodRoutes,
        "ProductPage.jsx": good.replace("p.id === Number(id)", "p.id === id"),
      },
    },
    {
      label: "no catch-all route",
      files: {
        "routes.jsx": routesFile(`  { path: "/products/:id", element: <ProductPage /> },`),
        "ProductPage.jsx": good,
      },
    },
    {
      label: "Back goes to a fixed URL",
      files: {
        "routes.jsx": goodRoutes,
        "ProductPage.jsx": good.replace("navigate(-1)", 'navigate("/")'),
      },
    },
  ],
  explain:
    "A path segment that starts with <code>:</code> matches any value and puts it in <code>useParams()</code>. A <code>*</code> path matches what nothing else did, so it is the place for a 404 page. <code>useNavigate()</code> is for navigating from code (after a click or a save); for plain navigation use <code>Link</code>.",
};
