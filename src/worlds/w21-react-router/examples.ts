import type { Examples } from "../types";

export const examples: Examples = {
  basics: `import { MemoryRouter, Routes, Route, Link } from "react-router-dom";

const Home = () => <h2 className="text-lg font-bold">Home</h2>;
const About = () => <h2 className="text-lg font-bold">About</h2>;

export default function App() {
  return (
    <MemoryRouter>
      <nav className="flex gap-4 border-b p-3">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
      </nav>
      <div className="p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </MemoryRouter>
  );
}`,

  navlink: `import { MemoryRouter, Routes, Route, NavLink } from "react-router-dom";

// className receives { isActive }; "end" = match this exact path only
const link = ({ isActive }) => (isActive ? "font-bold text-indigo-600" : "text-slate-600");

export default function App() {
  return (
    <MemoryRouter initialEntries={["/products/1"]}>
      <nav className="flex gap-4 border-b p-3">
        <NavLink to="/" end className={link}>Home</NavLink>
        <NavLink to="/products" className={link}>Products</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<p className="p-4">Home</p>} />
        <Route path="/products" element={<p className="p-4">Catalogue</p>} />
        <Route path="/products/:id" element={<p className="p-4">One product (Products stays active)</p>} />
      </Routes>
    </MemoryRouter>
  );
}`,

  layout: `import { createMemoryRouter, RouterProvider, Outlet, Link } from "react-router-dom";

function Layout() {
  return (
    <div>
      <header className="flex gap-4 border-b p-3">
        <strong>ShopVerse</strong>
        <Link to="/">Home</Link>
        <Link to="/cart">Cart</Link>
      </header>
      <main className="p-4">
        <Outlet /> {/* the matching child goes here */}
      </main>
    </div>
  );
}

const router = createMemoryRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <p>Home page (index route)</p> },
      { path: "cart", element: <p>Your cart</p> }, // relative: /cart
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}`,

  dataRouter: {
    code: `import { createBrowserRouter, RouterProvider } from "react-router-dom";

// Routes as plain objects. In a real app (with an address bar):
const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/about", element: <About /> },
]);

createRoot(document.getElementById("root")).render(<RouterProvider router={router} />);

// In the sandbox: createMemoryRouter(routes, { initialEntries: ["/about"] })`,
    norun: true,
  },

  params: `import { createMemoryRouter, RouterProvider, Link, useParams } from "react-router-dom";
import { products } from "shopverse";

function Product() {
  const { id } = useParams(); // "3": a string
  const product = products.find((p) => p.id === Number(id));
  if (!product) return <p>Product not found</p>;
  return <p>{product.name}</p>;
}

const router = createMemoryRouter([
  { path: "/", element: <p className="p-4">Pick one: {products.slice(0, 3).map((p) => <Link key={p.id} className="mr-3 underline" to={"/products/" + p.id}>{p.name}</Link>)}</p> },
  { path: "/products/:id", element: <div className="p-4"><Product /> <Link to="/" className="underline">Back</Link></div> },
  { path: "*", element: <p className="p-4">Page not found</p> },
], { initialEntries: ["/"] });

export default function App() {
  return <RouterProvider router={router} />;
}`,

  navigate: `import { MemoryRouter, Routes, Route, useNavigate } from "react-router-dom";

function Form() {
  const navigate = useNavigate();
  function save(e) {
    e.preventDefault();
    // …save, then go somewhere. replace: true = the form is not a Back target
    navigate("/saved", { replace: true });
  }
  return (
    <form onSubmit={save} className="p-4">
      <button className="rounded bg-indigo-600 px-3 py-1 text-white">Save</button>
    </form>
  );
}

export default function App() {
  return (
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<Form />} />
        <Route path="/saved" element={<p className="p-4">Saved!</p>} />
      </Routes>
    </MemoryRouter>
  );
}`,

  searchParams: `import { MemoryRouter, Routes, Route, useSearchParams } from "react-router-dom";
import { products } from "shopverse";

function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const shown = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 5);
  return (
    <div className="space-y-2 p-4">
      <input
        aria-label="Search"
        className="rounded border px-2 py-1"
        value={q}
        onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {})}
      />
      <p className="text-sm text-slate-500">URL: ?{params.toString()}</p>
      <ul className="list-disc pl-6">{shown.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
    </div>
  );
}

export default function App() {
  return (
    <MemoryRouter>
      <Routes><Route path="/" element={<Search />} /></Routes>
    </MemoryRouter>
  );
}`,

  loader: `import { createMemoryRouter, RouterProvider, Link, useLoaderData } from "react-router-dom";
import { fetchProduct, fetchProducts } from "shopverse";

function List() {
  const { items } = useLoaderData(); // already loaded
  return (
    <ul className="list-disc p-4 pl-8">
      {items.map((p) => <li key={p.id}><Link to={"/products/" + p.id} className="underline">{p.name}</Link></li>)}
    </ul>
  );
}

function Detail() {
  const product = useLoaderData();
  return <p className="p-4">{product.name}: {product.description} <Link to="/" className="underline">Back</Link></p>;
}

const router = createMemoryRouter([
  { path: "/", element: <List />, loader: () => fetchProducts({ category: "Phones" }) },
  { path: "/products/:id", element: <Detail />, loader: ({ params }) => fetchProduct(params.id) },
]);

export default function App() {
  return <RouterProvider router={router} />;
}`,

  errors: `import { createMemoryRouter, RouterProvider, Link, useRouteError } from "react-router-dom";
import { fetchProduct } from "shopverse";

function ErrorPage() {
  const error = useRouteError(); // what the loader threw
  return <p role="alert" className="p-4 text-red-600">{error.message}</p>;
}

const router = createMemoryRouter(
  [
    { path: "/", element: <p className="p-4">Home <Link to="/products/99" className="underline">Open product 99</Link></p> },
    {
      path: "/products/:id",
      element: <p className="p-4">Never shown for 99</p>,
      loader: ({ params }) => fetchProduct(params.id),
      errorElement: <ErrorPage />,
    },
  ],
  { initialEntries: ["/"] },
);

export default function App() {
  return <RouterProvider router={router} />;
}`,

  action: `import { createMemoryRouter, RouterProvider, Form, redirect, useParams } from "react-router-dom";
import { placeOrder } from "shopverse";

async function orderAction({ request }) {
  const form = await request.formData();
  const { orderId } = await placeOrder([{ id: Number(form.get("id")), qty: 1 }]); // strings → numbers
  return redirect("/thanks/" + orderId);
}

function Thanks() {
  return <p className="p-4">Thank you! Order #{useParams().orderId}</p>;
}

const router = createMemoryRouter([
  {
    path: "/",
    action: orderAction,
    element: (
      <Form method="post" className="p-4">
        <input type="hidden" name="id" value="8" />
        <button className="rounded bg-indigo-600 px-3 py-1 text-white">Buy AirBuds</button>
      </Form>
    ),
  },
  { path: "/thanks/:orderId", element: <Thanks /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}`,

  navigation: `import { createMemoryRouter, RouterProvider, Outlet, Link, useNavigation } from "react-router-dom";
import { fetchProduct } from "shopverse";

function Layout() {
  const navigation = useNavigation(); // "idle" | "loading" | "submitting"
  return (
    <div className="space-y-2 p-4">
      <nav className="flex gap-4">
        <Link to="/" className="underline">Home</Link>
        <Link to="/slow" className="underline">Slow page</Link>
        {navigation.state !== "idle" && <span role="status" className="text-slate-500">Loading…</span>}
      </nav>
      <Outlet />
    </div>
  );
}

const router = createMemoryRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <p>Home</p> },
      { path: "slow", element: <p>The slow page</p>, loader: () => fetchProduct(1) },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}`,

  typed: {
    code: `import type { RouteObject, LoaderFunctionArgs } from "react-router-dom";
import { useLoaderData, useParams, useRouteError } from "react-router-dom";
import { fetchProduct } from "shopverse";

type Product = Awaited<ReturnType<typeof fetchProduct>>;

const routes: RouteObject[] = [
  {
    path: "/products/:id",
    element: <ProductPage />,
    loader: ({ params }: LoaderFunctionArgs) => fetchProduct(Number(params.id)),
  },
];

function ProductPage() {
  const { id } = useParams<{ id: string }>(); // string | undefined
  const product = useLoaderData() as Product;  // the router cannot know: you say what the loader returns
  const error = useRouteError();               // unknown: narrow it before use
  return <h1>{product.name}</h1>;
}`,
    ts: true,
    norun: true,
  },
};
