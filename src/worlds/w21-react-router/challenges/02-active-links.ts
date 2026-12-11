import type { Challenge } from "../../types";

const app = `import { MemoryRouter, Routes, Route } from "react-router-dom";
import Nav from "./Nav";

const Page = ({ title }) => <h1 className="p-4 text-xl font-bold">{title}</h1>;

// initialPath is where the in-memory "address bar" starts
export default function App({ initialPath = "/" }) {
  return (
    <MemoryRouter initialEntries={[initialPath]}>
      <Nav />
      <Routes>
        <Route path="/" element={<Page title="Home" />} />
        <Route path="/products" element={<Page title="Catalogue" />} />
        <Route path="/products/7" element={<Page title="Product 7" />} />
        <Route path="/orders" element={<Page title="Your orders" />} />
        <Route path="/orders/new" element={<Page title="Place an order" />} />
      </Routes>
    </MemoryRouter>
  );
}
`;

const nav = (body: string, imp = "NavLink") => `import { ${imp} } from "react-router-dom";

export default function Nav() {
  return (
    <nav className="flex gap-4 border-b p-3">
${body}
    </nav>
  );
}
`;

const cls = `({ isActive }) => (isActive ? "font-bold" : "")`;
const mk = (end: (to: string) => string) => nav(`      <NavLink to="/"${end("/")} className={${cls}}>Home</NavLink>
      <NavLink to="/products"${end("/products")} className={${cls}}>Products</NavLink>
      <NavLink to="/orders"${end("/orders")} className={${cls}}>Orders</NavLink>
      <NavLink to="/orders/new"${end("/orders/new")} className={${cls}}>New order</NavLink>`);

export const challenge: Challenge = {
  id: "w21-02",
  title: "Which link is active?",
  difficulty: 1,
  prompt: `<p>The menu in <code>Nav.jsx</code> uses plain <code>Link</code>s, so nothing shows where you are. Turn them into <code>NavLink</code>s: the link of the current page gets the class <code>font-bold</code> (and, automatically, <code>aria-current="page"</code>); the other links get no <code>font-bold</code>.</p>
<p>The links are <b>Home</b> (<code>/</code>), <b>Products</b> (<code>/products</code>), <b>Orders</b> (<code>/orders</code>) and <b>New order</b> (<code>/orders/new</code>). Two rules:</p>
<ul>
<li><b>Home</b> and <b>Orders</b> must not look active on pages <i>below</i> them: on <code>/orders/new</code> only <b>New order</b> is active, and on <code>/products/7</code> <b>Home</b> is not.</li>
<li><b>Products</b> should stay active on <code>/products/7</code>: it is the section the page belongs to.</li>
</ul>`,
  hint: [
    "<code>&lt;NavLink to=\"/orders\" className={({ isActive }) =&gt; isActive ? \"font-bold\" : \"\"}&gt;</code>",
    "By default a NavLink is active when the URL <i>starts with</i> its path (<code>/orders</code> matches <code>/orders/new</code>). The <code>end</code> prop makes it match the exact path only.",
    "Use <code>end</code> on Orders (and on Home and New order, which are leaves), but not on Products.",
  ],
  files: {
    "Nav.jsx": nav(`      <Link to="/">Home</Link>
      <Link to="/products">Products</Link>
      <Link to="/orders">Orders</Link>
      <Link to="/orders/new">New order</Link>`, "Link"),
    "App.jsx": app,
  },
  entry: "App.jsx",
  tests: `
const active = (name) => {
  const link = screen.getByRole("link", { name });
  expect(link).toHaveAttribute("aria-current", "page");
  expect(link).toHaveClass("font-bold");
};
const inactive = (name) => {
  const link = screen.getByRole("link", { name });
  expect(link).not.toHaveAttribute("aria-current");
  expect(link).not.toHaveClass("font-bold");
};
test("on / only Home is active", () => {
  render(<App />);
  active("Home");
  inactive("Products");
  inactive("Orders");
  inactive("New order");
});
test("Products stays active on a product page, Home does not", () => {
  render(<App initialPath="/products/7" />);
  expect(screen.getByRole("heading", { name: "Product 7" })).toBeInTheDocument();
  active("Products");
  inactive("Home");
});
test("Orders is not active on /orders/new", () => {
  render(<App initialPath="/orders/new" />);
  active("New order");
  inactive("Orders");
  inactive("Home");
});
test("the active link follows the clicks", async () => {
  render(<App />);
  await user.click(screen.getByRole("link", { name: "Orders" }));
  expect(screen.getByRole("heading", { name: "Your orders" })).toBeInTheDocument();
  active("Orders");
  inactive("Home");
  await user.click(screen.getByRole("link", { name: "New order" }));
  active("New order");
  inactive("Orders");
});`,
  solutions: [
    {
      label: "NavLink with end",
      files: { "Nav.jsx": mk((to) => (to === "/products" ? "" : " end")) },
      note: "<code>end</code> means \"match only this exact path\". Without it, a NavLink is also active for every path below its own, which is what you want for a section (Products) and not for Home.",
    },
  ],
  traps: [
    { label: "NavLink without end", files: { "Nav.jsx": mk(() => "") } },
    { label: "end everywhere", files: { "Nav.jsx": mk(() => " end") } },
    {
      label: "a static class",
      files: {
        "Nav.jsx": nav(`      <NavLink to="/" className="font-bold">Home</NavLink>
      <NavLink to="/products" className="font-bold">Products</NavLink>
      <NavLink to="/orders" className="font-bold">Orders</NavLink>
      <NavLink to="/orders/new" className="font-bold">New order</NavLink>`),
      },
    },
  ],
  explain:
    "<code>NavLink</code> is a <code>Link</code> that knows whether it points at the current location. Its <code>className</code> (and <code>style</code>) can be a function of <code>{ isActive, isPending }</code>. Use <code>end</code> on a link whose page has sub-pages that have their own link, like Orders and New order here.",
};
