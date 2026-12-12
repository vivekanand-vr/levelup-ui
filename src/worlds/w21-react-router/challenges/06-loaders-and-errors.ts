import type { Challenge } from "../../types";

const appJsx = `import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { routes } from "./routes";

export default function App({ initialPath = "/" }) {
  const [router] = useState(() => createMemoryRouter(routes, { initialEntries: [initialPath] }));
  return <RouterProvider router={router} />;
}
`;

const pages = `import { Link, useLoaderData } from "react-router-dom";
import { formatPrice } from "shopverse";

export function ProductList() {
  // The router ran the loader before rendering this component
  const { items } = useLoaderData();
  return (
    <section className="p-4">
      <h1 className="text-xl font-bold">Audio</h1>
      <ul className="list-disc pl-6">
        {items.map((p) => (
          <li key={p.id}>
            <Link to={"/products/" + p.id}>{p.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProductPage() {
  const product = useLoaderData();
  return (
    <article className="space-y-1 p-4">
      <h1 className="text-xl font-bold">{product.name}</h1>
      <p>{formatPrice(product.price)}</p>
      <p className="text-slate-600">{product.description}</p>
      <Link to="/">All audio</Link>
    </article>
  );
}
`;

const errorPage = (body: string) => `import { Link, useRouteError } from "react-router-dom";

export default function ErrorPage() {
${body}
}
`;

const goodError = errorPage(`  // The error thrown by a loader (or a render) of this route
  const error = useRouteError();
  return (
    <div role="alert" className="m-4 space-y-2 rounded-lg bg-red-50 p-4 text-red-700">
      <h1 className="font-bold">Something went wrong</h1>
      <p>{error.message}</p>
      <Link to="/" className="underline">Back to products</Link>
    </div>
  );`);

const routesFile = (body: string) => `import { fetchProducts, fetchProduct } from "shopverse";
import { ProductList, ProductPage } from "./pages";
import ErrorPage from "./ErrorPage";

export const routes = [
${body}
];
`;

const goodRoutes = routesFile(`  {
    path: "/",
    element: <ProductList />,
    loader: () => fetchProducts({ category: "Audio" }),
    errorElement: <ErrorPage />,
  },
  {
    path: "/products/:id",
    element: <ProductPage />,
    loader: ({ params }) => fetchProduct(params.id),
    errorElement: <ErrorPage />,
  },`);

export const challenge: Challenge = {
  id: "w21-06",
  title: "Load first, render after",
  difficulty: 3,
  prompt: `<p>The components in <code>pages.jsx</code> read their data with <code>useLoaderData()</code>, but the routes have no loaders, so they crash. Fix <code>routes.jsx</code> and <code>ErrorPage.jsx</code>:</p>
<ul>
<li>The route <code>/</code> gets a <code>loader</code> that returns <code>fetchProducts({ category: "Audio" })</code>; the page lists the 4 audio products.</li>
<li>The route <code>/products/:id</code> gets a <code>loader</code> that returns <code>fetchProduct(params.id)</code>. For an unknown id the API rejects with <b>Product 99 not found</b>.</li>
<li>Both routes get an <code>errorElement</code> that shows <code>ErrorPage</code>. In <code>ErrorPage.jsx</code> use <code>useRouteError()</code> and show the error's <code>message</code> inside an element with <code>role="alert"</code>, with a link <b>Back to products</b> to <code>/</code>.</li>
</ul>
<p>Loaders may return a promise: the router waits for it and only then renders the route. There is no <code>useEffect</code> and no loading flag in the components. Keep exporting <code>routes</code>.</p>`,
  hint: [
    "<code>{ path: \"/\", element: …, loader: () =&gt; fetchProducts({ category: \"Audio\" }) }</code>",
    "A loader receives <code>{ params, request }</code>: <code>loader: ({ params }) =&gt; fetchProduct(params.id)</code>.",
    "<code>errorElement: &lt;ErrorPage /&gt;</code> on the route, and <code>const error = useRouteError();</code> in the page. A rejected loader promise is an error of that route.",
  ],
  files: {
    "routes.jsx": routesFile(`  // TODO: a loader and an errorElement on each route
  { path: "/", element: <ProductList /> },
  { path: "/products/:id", element: <ProductPage /> },`),
    "ErrorPage.jsx": errorPage(`  // TODO: show the error's message, with role="alert" and a link back to /
  return <p>Oops</p>;`),
    "pages.jsx": pages,
    "App.jsx": appJsx,
  },
  entry: "App.jsx",
  tests: `
test("the list route loads the audio products", async () => {
  render(<App />);
  expect(await screen.findByRole("heading", { name: "Audio" })).toBeInTheDocument();
  expect(screen.getAllByRole("link")).toHaveLength(4);
  expect(screen.getByRole("link", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(api.calls("fetchProducts")).toHaveLength(1);
});
test("a link opens the product, loaded by its route", async () => {
  render(<App />);
  await user.click(await screen.findByRole("link", { name: "StudioMax Speakers" }));
  expect(await screen.findByRole("heading", { name: "StudioMax Speakers" })).toBeInTheDocument();
  expect(screen.getByText("$329.00")).toBeInTheDocument();
  expect(api.calls("fetchProduct")).toHaveLength(1);
  expect(String(api.calls("fetchProduct")[0].args[0])).toBe("9");
});
test("a product that does not exist shows the error, with a way back", async () => {
  render(<App initialPath="/products/99" />);
  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("Product 99 not found");
  await user.click(screen.getByRole("link", { name: "Back to products" }));
  expect(await screen.findByRole("heading", { name: "Audio" })).toBeInTheDocument();
});
test("the list route has its own error element", async () => {
  api.failNext("Server is down");
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Server is down");
  await user.click(screen.getByRole("link", { name: "Back to products" }));
  expect(await screen.findByRole("heading", { name: "Audio" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "loader + errorElement + useRouteError",
      files: { "routes.jsx": goodRoutes, "ErrorPage.jsx": goodError },
      ts: {
        "routes.tsx": goodRoutes.replace(
          'import { fetchProducts, fetchProduct } from "shopverse";',
          'import type { RouteObject } from "react-router-dom";\nimport { fetchProducts, fetchProduct } from "shopverse";',
        )
          .replace("export const routes = [", "export const routes: RouteObject[] = [")
          ,
        "ErrorPage.tsx": errorPage(`  // useRouteError() returns unknown: check what it is before using it
  const error = useRouteError();
  const message = error instanceof Error ? error.message : "Unknown error";
  return (
    <div role="alert" className="m-4 space-y-2 rounded-lg bg-red-50 p-4 text-red-700">
      <h1 className="font-bold">Something went wrong</h1>
      <p>{message}</p>
      <Link to="/" className="underline">Back to products</Link>
    </div>
  );`),
      },
      note: "A <code>loader</code> runs when the router navigates to the route, <b>before</b> rendering it, so the component gets its data from <code>useLoaderData()</code> and never sees a loading state. If the loader throws or rejects, the router renders the route's <code>errorElement</code> instead, and <code>useRouteError()</code> returns what was thrown.",
    },
  ],
  traps: [
    {
      label: "generic error text",
      files: {
        "routes.jsx": goodRoutes,
        "ErrorPage.jsx": errorPage(`  useRouteError();
  return (
    <div role="alert">
      <p>Something went wrong</p>
      <Link to="/">Back to products</Link>
    </div>
  );`),
      },
    },
    {
      label: "errorElement only on the product route",
      files: {
        "routes.jsx": goodRoutes.replace(
          `    loader: () => fetchProducts({ category: "Audio" }),
    errorElement: <ErrorPage />,`,
          `    loader: () => fetchProducts({ category: "Audio" }),`,
        ),
        "ErrorPage.jsx": goodError,
      },
    },
    {
      label: "no loaders",
      files: { "ErrorPage.jsx": goodError },
    },
  ],
  explain:
    "Without a data router (<code>createBrowserRouter</code> / <code>createMemoryRouter</code> + <code>RouterProvider</code>) there are no loaders. The pattern: the URL decides what to fetch, the router fetches it, and the component renders what it was given. Errors have a place too: the nearest <code>errorElement</code> above the failing route, so the rest of the app keeps working.",
};
