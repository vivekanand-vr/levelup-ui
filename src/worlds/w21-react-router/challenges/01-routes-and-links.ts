import type { Challenge } from "../../types";

const pages = `export function Home() {
  return (
    <section>
      <h1>Welcome to ShopVerse</h1>
      <p>Browse the catalogue and find something you like.</p>
    </section>
  );
}

export function About() {
  return (
    <section>
      <h1>About ShopVerse</h1>
      <p>We sell phones, laptops, audio gear and more.</p>
    </section>
  );
}
`;

const app = (body: string) => `import { MemoryRouter, Routes, Route, Link } from "react-router-dom";
import { Home, About } from "./pages";

export default function App() {
  // The sandbox has no address bar, so the router keeps the URL in memory
  return (
    <MemoryRouter>
${body}
    </MemoryRouter>
  );
}
`;

const good = app(`      <nav className="flex gap-4 border-b p-3">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Routes>`);

export const challenge: Challenge = {
  id: "w21-01",
  title: "Two pages, one app",
  difficulty: 1,
  prompt: `<p>The pages <code>Home</code> and <code>About</code> exist in <code>pages.jsx</code>, but <code>App.jsx</code> always shows <code>Home</code>. Turn it into a small router app, inside the <code>&lt;MemoryRouter&gt;</code> that is already there:</p>
<ul>
<li>A <code>&lt;nav&gt;</code> with two links: <b>Home</b> (to <code>/</code>) and <b>About</b> (to <code>/about</code>). Use <code>Link</code>, so that clicking does not reload the page.</li>
<li>A <code>&lt;Routes&gt;</code> that shows <code>Home</code> at <code>/</code> and <code>About</code> at <code>/about</code>, and only that page.</li>
</ul>
<p>The app starts at <code>/</code>, with the heading <b>Welcome to ShopVerse</b>. After a click on <b>About</b> the heading is <b>About ShopVerse</b>.</p>`,
  hint: [
    "<code>&lt;Link to=\"/about\"&gt;About&lt;/Link&gt;</code> renders an <code>&lt;a&gt;</code>, but handles the click inside the app.",
    "<code>&lt;Routes&gt;</code> picks the <b>one</b> <code>&lt;Route&gt;</code> that matches the current URL: <code>&lt;Route path=\"/about\" element={&lt;About /&gt;} /&gt;</code>.",
  ],
  files: {
    "App.jsx": app(`      <nav className="flex gap-4 border-b p-3">
        {/* TODO: links to / and /about */}
      </nav>
      {/* TODO: a Routes element with one Route per page */}
      <Home />`),
    "pages.jsx": pages,
  },
  entry: "App.jsx",
  tests: `
test("starts on the home page, with links to both pages", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Welcome to ShopVerse" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "About ShopVerse" })).toBeNull();
  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
});
test("a click on a link changes the page", async () => {
  render(<App />);
  await user.click(screen.getByRole("link", { name: "About" }));
  expect(screen.getByRole("heading", { name: "About ShopVerse" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Welcome to ShopVerse" })).toBeNull();
  await user.click(screen.getByRole("link", { name: "Home" }));
  expect(screen.getByRole("heading", { name: "Welcome to ShopVerse" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "About ShopVerse" })).toBeNull();
});`,
  solutions: [
    {
      label: "Link + Routes + Route",
      files: { "App.jsx": good },
      note: "<code>Routes</code> compares the URL with each <code>Route</code>'s <code>path</code> and renders the <code>element</code> of the match. <code>Link</code> changes the URL through the router instead of asking the browser for a new page.",
    },
  ],
  traps: [
    {
      label: "plain anchors",
      files: {
        "App.jsx": app(`      <nav>
        <a href="/">Home</a>
        <a href="/about">About</a>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Routes>`),
      },
    },
    {
      label: "both pages without Routes",
      files: {
        "App.jsx": app(`      <nav>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
      </nav>
      <Home />
      <About />`),
      },
    },
  ],
  explain:
    "A plain <code>&lt;a href&gt;</code> asks the browser for a whole new page: the app restarts and loses its state. <code>Link</code> only tells the router to change the URL, and the router re-renders the matching route.",
};
