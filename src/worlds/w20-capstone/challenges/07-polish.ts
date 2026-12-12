import type { Challenge } from "../../types";
import { SOLUTION } from "../project";
import { broken, ticket } from "../ticket";

export const challenge: Challenge = ticket({
  stage: 7,
  title: "BOSS: Polish for launch",
  difficulty: 4,
  story: "As a shopper, I can keep my cart and my theme between visits, and get a clear message when something fails.",
  context: `<p>Three small tickets before launch. The header already has a <code>ThemeToggle</code> placeholder.</p>
<ol>
<li><b>Theme.</b> <code>components/ThemeToggle.jsx</code>: a ghost icon <code>Button</code> named <b>Switch to dark mode</b> (<b>Switch to light mode</b> when dark; <code>Moon</code> / <code>Sun</code> icons from lucide-react) that toggles the <code>dark</code> class on <code>&lt;html&gt;</code> and saves <code>"light"</code> or <code>"dark"</code> in <code>localStorage</code> under <code>"theme"</code>.</li>
<li><b>Saved cart.</b> In <code>components/StoreProvider.jsx</code>, save the cart's items as JSON in <code>localStorage</code> under <code>"shopverse-cart"</code> after every change, and restore them when the app starts. In <code>lib/cartSlice.js</code> add a <code>cartHydrated(items)</code> action that replaces the items. A damaged saved value is ignored.</li>
<li><b>Errors.</b> <code>app/products/error.jsx</code>: a <code>role="alert"</code> box with the heading <b>Something went wrong</b>, the error's message and a <b>Try again</b> button that calls <code>reset()</code>.</li>
</ol>
<p><b>Server rendering rule:</b> <code>localStorage</code> does not exist on the server, so read it in an effect after mounting, never while rendering. Otherwise the server's HTML and the browser's first render would differ.</p>`,
  criteria: [
    "The theme toggle switches the <code>dark</code> class and its own label, saves the choice, and applies a saved choice when the app loads.",
    "Every cart change is saved; a saved cart is restored (the header shows <b>Cart, 2 items</b>, and the cart page lists the lines); <code>{oops</code> as a saved value starts an empty cart without errors.",
    "When the catalogue fails to load, the error screen shows the message, and <b>Try again</b> loads it.",
  ],
  entry: "components/StoreProvider.jsx",
  hint: [
    "Both the theme and the cart are read in <code>useEffect</code>: the first render matches the server (light, empty cart), then the saved values are applied.",
    "<code>store.subscribe(listener)</code> runs after every action and returns the function that stops it: return that from the effect.",
    "<code>error.jsx</code> is the third kind of special file from World 17: a Client Component receiving <code>{ error, reset }</code>.",
  ],
  tests: `
const html = () => document.documentElement;
function fresh() {
  localStorage.clear();
  html().classList.remove("dark");
}
const saved = { id: 1, name: "Nova X1 Smartphone", price: 699, stock: 42, qty: 2 };
test("the theme toggle switches the dark class and remembers the choice", async () => {
  fresh();
  await renderRoute("/");
  await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  expect(html()).toHaveClass("dark");
  expect(localStorage.getItem("theme")).toBe("dark");
  await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
  expect(html()).not.toHaveClass("dark");
  expect(localStorage.getItem("theme")).toBe("light");
  fresh();
});
test("a saved theme is applied when the app loads", async () => {
  fresh();
  localStorage.setItem("theme", "dark");
  await renderRoute("/");
  await waitFor(() => expect(html()).toHaveClass("dark"));
  expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
  fresh();
});
test("every cart change is saved", async () => {
  fresh();
  await renderRoute("/products/12");
  await user.click(screen.getByRole("button", { name: "Add Wireless Mouse to cart" }));
  expect(JSON.parse(localStorage.getItem("shopverse-cart"))).toEqual([{ id: 12, name: "Wireless Mouse", price: 29, stock: 210, qty: 1 }]);
  await user.click(screen.getByRole("button", { name: "Add Wireless Mouse to cart" }));
  expect(JSON.parse(localStorage.getItem("shopverse-cart"))[0].qty).toBe(2);
  fresh();
});
test("a saved cart is restored when the app loads", async () => {
  fresh();
  localStorage.setItem("shopverse-cart", JSON.stringify([saved]));
  await renderRoute("/cart");
  expect(await screen.findByRole("link", { name: "Cart, 2 items" })).toBeInTheDocument();
  expect(await screen.findByText("Total: $1,398.00")).toBeInTheDocument();
  fresh();
});
test("a damaged saved cart is ignored", async () => {
  fresh();
  localStorage.setItem("shopverse-cart", "{oops");
  await renderRoute("/");
  expect(screen.getByRole("link", { name: "Cart, 0 items" })).toBeInTheDocument();
  fresh();
});
test("a failing catalogue shows the error screen, and Try again recovers", async () => {
  fresh();
  api.failNext("Network error");
  await renderRoute("/products");
  expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
  expect(screen.getByRole("alert")).toHaveTextContent("Network error");
  expect(screen.getByRole("link", { name: "Products" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("heading", { name: "All products" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
});`,
  note: "Nothing here changes what the app does when it first renders, which is the point: the server and the browser agree on the first paint (light theme, empty cart), then the browser fills in what only it knows. That rule is the difference between an app that works and one that warns about hydration mismatches.",
  traps: [
    {
      label: "the cart is saved but never restored",
      files: {
        ...SOLUTION[7],
        "components/StoreProvider.jsx": SOLUTION[7]["components/StoreProvider.jsx"].replace(
          "      if (Array.isArray(saved) && saved.length) store.dispatch(cartHydrated(saved));\n",
          "",
        ),
      },
    },
    {
      label: "the theme is not saved",
      files: broken(7, "components/ThemeToggle.jsx", '        localStorage.setItem("theme", next);\n', ""),
    },
  ],
  explain: "<p>Ticket 7 of 7. The storefront is complete: Next.js routes and Server Components, shadcn/ui components, a Redux cart in the browser and a Server Action checkout.</p>",
});
