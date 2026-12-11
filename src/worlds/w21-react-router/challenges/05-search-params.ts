import type { Challenge } from "../../types";

const appJsx = `import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { routes } from "./routes";

export default function App({ initialPath = "/" }) {
  const [router] = useState(() => createMemoryRouter(routes, { initialEntries: [initialPath] }));
  return <RouterProvider router={router} />;
}
`;

const routes = `import Products from "./Products";

export const routes = [{ path: "/", element: <Products /> }];
`;

const page = (head: string, body: string) => `import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { products } from "shopverse";

export default function Products() {
${head}

  let shown = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
${body}

  return (
    <section className="space-y-3 p-4">
      <h1 className="text-xl font-bold">Products</h1>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          Search
          <input value={q} onChange={(e) => setQ(e.target.value)} className="rounded border px-2 py-1" />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={cheapest} onChange={(e) => setCheapest(e.target.checked)} />
          Cheapest first
        </label>
      </div>
      <p>Showing {shown.length} of {products.length} products</p>
      <ul className="list-disc pl-6">
        {shown.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </section>
  );
}
`;

const starter = page(
  `  // TODO: keep the search text and the sort order in the URL (?q=…&sort=price), not in state
  const [q, setQ] = useState("");
  const [cheapest, setCheapest] = useState(false);`,
  `  if (cheapest) shown = [...shown].sort((a, b) => a.price - b.price);`,
);

const good = (update: string) =>
  page(
    `  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const cheapest = params.get("sort") === "price";

${update}
  const setQ = (value) => update("q", value);
  const setCheapest = (on) => update("sort", on ? "price" : "");`,
    `  if (cheapest) shown = [...shown].sort((a, b) => a.price - b.price);`,
  ).replace('import { useState } from "react";\n', "");

const goodUpdate = `  // Copy the current params, change one, keep the others
  function update(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  }`;

const tsUpdate = `  function update(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  }`;

export const challenge: Challenge = {
  id: "w21-05",
  title: "State in the URL",
  difficulty: 3,
  prompt: `<p>The <code>Products</code> page keeps its search text and its sort order in <code>useState</code>: reload the page, or send the link to someone, and they are lost. Move both into the URL's query string with <code>useSearchParams</code>:</p>
<ul>
<li>The <b>Search</b> text box shows <code>?q=</code>, and typing changes it. Clearing the box <b>removes</b> <code>q</code> from the URL.</li>
<li>The <b>Cheapest first</b> checkbox is checked when the URL has <code>sort=price</code>, and toggling it adds or removes that parameter.</li>
<li>Changing one parameter must <b>keep the other</b>: <code>?q=speaker&amp;sort=price</code> after both were set.</li>
<li>The page works from the URL alone: opening <code>/?q=nova</code> shows the filled box and the matching products (the filtering and sorting code is already there).</li>
</ul>
<p>Keep exporting <code>routes</code> from <code>routes.jsx</code>; the tests build their own router from it and read its location.</p>`,
  hint: [
    "<code>const [params, setParams] = useSearchParams();</code>, then <code>params.get(\"q\") ?? \"\"</code> is the text.",
    "<code>setParams({ q: value })</code> <b>replaces</b> all the parameters, so <code>sort</code> would be lost.",
    "Copy first: <code>const next = new URLSearchParams(params); next.set(\"q\", value); setParams(next)</code>. Use <code>next.delete(name)</code> for an empty value.",
  ],
  files: { "Products.jsx": starter, "routes.jsx": routes, "App.jsx": appJsx },
  entry: "App.jsx",
  tests: `
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { routes } from "./routes";

function setup(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return { router, params: () => new URLSearchParams(router.state.location.search) };
}
const names = () => screen.getAllByRole("listitem").map((li) => li.textContent);

test("everything is shown without parameters", () => {
  setup("/");
  expect(screen.getByRole("textbox", { name: "Search" })).toHaveValue("");
  expect(screen.getByRole("checkbox", { name: "Cheapest first" })).not.toBeChecked();
  expect(screen.getByText("Showing 24 of 24 products")).toBeInTheDocument();
});
test("the page is built from the URL", () => {
  setup("/?q=nova");
  expect(screen.getByRole("textbox", { name: "Search" })).toHaveValue("nova");
  expect(names()).toEqual(["Nova X1 Smartphone", "Nova X1 Pro"]);
  expect(screen.getByText("Showing 2 of 24 products")).toBeInTheDocument();
});
test("sort=price in the URL checks the box and sorts", () => {
  setup("/?q=speaker&sort=price");
  expect(screen.getByRole("checkbox", { name: "Cheapest first" })).toBeChecked();
  expect(names()).toEqual(["Pocket Speaker", "StudioMax Speakers"]);
});
test("typing writes q to the URL, clearing removes it", async () => {
  const { params } = setup("/");
  const box = screen.getByRole("textbox", { name: "Search" });
  await user.type(box, "speaker");
  await waitFor(() => expect(params().get("q")).toBe("speaker"));
  expect(box).toHaveValue("speaker");
  expect(names()).toHaveLength(2);
  await user.clear(box);
  await waitFor(() => expect(params().get("q")).toBeNull());
  expect(screen.getByText("Showing 24 of 24 products")).toBeInTheDocument();
});
test("changing one parameter keeps the other", async () => {
  const { params } = setup("/?q=speaker");
  await user.click(screen.getByRole("checkbox", { name: "Cheapest first" }));
  await waitFor(() => expect(params().get("sort")).toBe("price"));
  expect(params().get("q")).toBe("speaker");
  expect(names()).toEqual(["Pocket Speaker", "StudioMax Speakers"]);
  await user.type(screen.getByRole("textbox", { name: "Search" }), "s");
  await waitFor(() => expect(params().get("q")).toBe("speakers"));
  expect(params().get("sort")).toBe("price");
  await user.click(screen.getByRole("checkbox", { name: "Cheapest first" }));
  await waitFor(() => expect(params().get("sort")).toBeNull());
  expect(params().get("q")).toBe("speakers");
});`,
  solutions: [
    {
      label: "useSearchParams with a copy",
      files: { "Products.jsx": good(goodUpdate) },
      ts: {
        "Products.tsx": good(tsUpdate)
          .replace("const setQ = (value) =>", "const setQ = (value: string) =>")
          .replace("const setCheapest = (on) =>", "const setCheapest = (on: boolean) =>"),
      },
      note: "<code>useSearchParams</code> works like <code>useState</code> for the query string: you get the current <code>URLSearchParams</code> and a setter. The setter <b>replaces</b> the whole query, so start from a copy. <code>replace: true</code> keeps each keystroke from adding a history entry.",
    },
  ],
  traps: [
    {
      label: "setParams with a fresh object (drops the other parameter)",
      files: {
        "Products.jsx": good(`  function update(name, value) {
    setParams(value ? { [name]: value } : {}, { replace: true });
  }`),
      },
    },
    {
      label: "still in state",
      files: { "Products.jsx": starter },
    },
  ],
  explain:
    "The URL is state that survives reloads and can be shared, so a filter, a sort order or a page number usually belongs there. The page stays a function of the URL: change the URL and the page follows.",
};
