import type { Challenge } from "../../types";

const appJsx = `import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { routes } from "./routes";

// A data router: the routes are plain objects. initialPath is where the in-memory address bar starts.
export default function App({ initialPath = "/" }) {
  const [router] = useState(() => createMemoryRouter(routes, { initialEntries: [initialPath] }));
  return <RouterProvider router={router} />;
}
`;

const pages = `export const Home = () => <h2 className="text-lg font-bold">Welcome</h2>;
export const Products = () => <h2 className="text-lg font-bold">Catalogue</h2>;
export const About = () => <h2 className="text-lg font-bold">About us</h2>;
`;

const layout = (main: string, imp: string) => `import { Link${imp} } from "react-router-dom";

// The frame shared by every page
export default function Layout() {
  return (
    <div className="min-h-screen">
      <header className="flex items-center gap-6 border-b p-3">
        <h1 className="text-xl font-bold">ShopVerse</h1>
        <nav className="flex gap-4">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <main className="p-4">
${main}
      </main>
      <footer className="border-t p-3 text-sm text-slate-500">© ShopVerse 2026</footer>
    </div>
  );
}
`;

const routesFile = (body: string) => `import Layout from "./Layout";
import { Home, Products, About } from "./pages";

export const routes = [
${body}
];
`;

const goodRoutes = routesFile(`  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "products", element: <Products /> },
      { path: "about", element: <About /> },
    ],
  },`);

export const challenge: Challenge = {
  id: "w21-03",
  title: "A layout with an Outlet",
  difficulty: 2,
  prompt: `<p>Every page of the shop should sit inside the same frame (<code>Layout.jsx</code>: a header with the <b>ShopVerse</b> title and the menu, and a footer), and only the middle should change. Right now <code>routes.jsx</code> has three unrelated routes and the layout has no place for a page.</p>
<ul>
<li>Make the three pages <b>children</b> of the <code>/</code> route that renders <code>Layout</code>. Their paths are relative to the parent: <code>products</code> and <code>about</code>.</li>
<li><code>Home</code> (<code>&lt;h2&gt;Welcome&lt;/h2&gt;</code>) is the <b>index route</b>: it shows at exactly <code>/</code>, inside the layout.</li>
<li>In <code>Layout.jsx</code>, render <code>&lt;Outlet /&gt;</code> inside the <code>&lt;main&gt;</code>: that is where the matching child goes.</li>
</ul>
<p>The tests look for the <code>&lt;h1&gt;ShopVerse&lt;/h1&gt;</code>, one footer, and the headings <b>Welcome</b>, <b>Catalogue</b> and <b>About us</b> inside the <code>main</code> region. <code>routes.jsx</code> must keep exporting <code>routes</code>.</p>`,
  hint: [
    "<code>{ path: \"/\", element: &lt;Layout /&gt;, children: [ … ] }</code>",
    "A route with <code>index: true</code> has no path: it is the child shown when the URL is exactly the parent's.",
    "<code>import { Outlet } from \"react-router-dom\"</code> and put <code>&lt;Outlet /&gt;</code> where the page belongs.",
  ],
  files: {
    "routes.jsx": routesFile(`  { path: "/", element: <Layout /> },
  { path: "/products", element: <Products /> },
  { path: "/about", element: <About /> },`),
    "Layout.jsx": layout(`        {/* TODO: where the matching page goes */}`, ""),
    "pages.jsx": pages,
    "App.jsx": appJsx,
  },
  entry: "App.jsx",
  tests: `
const inMain = (name) => within(screen.getByRole("main")).getByRole("heading", { name });
test("the index route shows the home page inside the layout", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1, name: "ShopVerse" })).toBeInTheDocument();
  expect(inMain("Welcome")).toBeInTheDocument();
});
test("the layout stays while the page changes", async () => {
  render(<App />);
  await user.click(screen.getByRole("link", { name: "Products" }));
  expect(inMain("Catalogue")).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Welcome" })).toBeNull();
  await user.click(screen.getByRole("link", { name: "About" }));
  expect(inMain("About us")).toBeInTheDocument();
  expect(screen.getAllByRole("heading", { level: 1, name: "ShopVerse" })).toHaveLength(1);
  expect(screen.getAllByText("© ShopVerse 2026")).toHaveLength(1);
  await user.click(screen.getByRole("link", { name: "Home" }));
  expect(inMain("Welcome")).toBeInTheDocument();
});
test("a page can be the first thing shown, still inside the layout", () => {
  render(<App initialPath="/about" />);
  expect(screen.getByRole("heading", { level: 1, name: "ShopVerse" })).toBeInTheDocument();
  expect(inMain("About us")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "children + index + Outlet",
      files: { "routes.jsx": goodRoutes, "Layout.jsx": layout(`        <Outlet />`, ", Outlet") },
      note: "The parent route renders <code>Layout</code>; the router puts the matching child's element where <code>&lt;Outlet /&gt;</code> is. Switching between children re-renders only the outlet, so the header and footer stay mounted.",
    },
  ],
  traps: [
    {
      label: "no index route",
      files: {
        "routes.jsx": routesFile(`  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "products", element: <Products /> },
      { path: "about", element: <About /> },
    ],
  },`),
        "Layout.jsx": layout(`        <Outlet />`, ", Outlet"),
      },
    },
    {
      label: "nested routes, but no Outlet",
      files: { "routes.jsx": goodRoutes },
    },
  ],
  explain:
    "A <b>layout route</b> is a route with an <code>element</code> and <code>children</code>. Child paths are relative to the parent's. An <b>index route</b> is the child that renders for the parent's exact URL. A layout without an <code>&lt;Outlet /&gt;</code> hides all its children.",
};
