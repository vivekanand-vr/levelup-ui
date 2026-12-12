import type { Challenge } from "../../types";
import { appWith } from "../shared";

const browser = (hook: string) => `import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "shopverse";

const CATEGORIES = ["Phones", "Audio", "Books"];

${hook}

export default function ProductBrowser() {
  const [category, setCategory] = useState("Phones");
  const { data, isPending } = useProducts(category);

  return (
    <section className="space-y-3 p-6">
      <div role="group" aria-label="Category" className="flex gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            aria-pressed={c === category}
            onClick={() => setCategory(c)}
            className={"rounded-full border px-3 py-1 text-sm " + (c === category ? "bg-blue-600 text-white" : "border-slate-300")}
          >
            {c}
          </button>
        ))}
      </div>
      {isPending ? (
        <p className="text-slate-500">Loading products…</p>
      ) : (
        <ul aria-label="Products" className="list-disc pl-5">
          {data.items.map((p) => <li key={p.id}>{p.name}</li>)}
        </ul>
      )}
    </section>
  );
}
`;

const hook = (key: string, extra = "") => `function useProducts(category) {
  return useQuery({
    queryKey: ${key},
    queryFn: () => fetchProducts({ category }),${extra}
  });
}`;

const app = appWith(`import ProductBrowser from "./ProductBrowser";`, `      <ProductBrowser />`);

export const challenge: Challenge = {
  id: "w22-02",
  title: "Keys and staleTime",
  difficulty: 2,
  prompt: `<p><code>ProductBrowser.jsx</code> has three category buttons and a list. Two things are wrong with its <code>useProducts(category)</code> hook:</p>
<ol>
<li><b>Choosing another category shows the same list.</b> The query key is the constant <code>["products"]</code>, so every category shares one cache entry. A key must contain everything the query function depends on: put the category in it.</li>
<li><b>Going back to a category loads it again.</b> After the keys are right, Phones, then Audio, then Phones again still sends a third request. Cached data is "stale" by default (<code>staleTime: 0</code>) and a stale entry is refetched when it is used again. Mark the products as <b>fresh for one minute</b> with <code>staleTime</code>.</li>
</ol>
<p>Then Phones → Audio → Phones shows the Phones list at once (no <b>Loading products…</b>) and asks the API only <b>twice</b>.</p>`,
  hint: [
    "<code>queryKey: [\"products\", category]</code>. The key plays the role of the dependency array of a <code>useEffect</code>: when it changes, the query is another one.",
    "<code>staleTime</code> is in milliseconds: <code>staleTime: 60 * 1000</code>. It goes next to <code>queryKey</code> and <code>queryFn</code>.",
    "<code>gcTime</code> is a different setting: it says how long <i>unused</i> data stays in the cache. Data can be in the cache and still be stale.",
  ],
  files: { "ProductBrowser.jsx": browser(hook(`["products"]`)), "App.jsx": app },
  entry: "App.jsx",
  tests: `
const names = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem").map((li) => li.textContent);
const choose = (name) => user.click(screen.getByRole("button", { name }));
test("starts with the Phones", async () => {
  render(<App />);
  expect(screen.getByText("Loading products…")).toBeInTheDocument();
  await screen.findByText("Pixelite 8");
  expect(names()).toEqual(["Nova X1 Smartphone", "Nova X1 Pro", "Pixelite 8"]);
  expect(screen.getByRole("button", { name: "Phones" })).toHaveAttribute("aria-pressed", "true");
});
test("another category shows its own products", async () => {
  render(<App />);
  await screen.findByText("Pixelite 8");
  await choose("Audio");
  expect(await screen.findByText("Pocket Speaker")).toBeInTheDocument();
  expect(names()).toHaveLength(4);
  expect(screen.queryByText("Pixelite 8")).toBeNull();
  await choose("Books");
  expect(await screen.findByText("SQL for Beginners")).toBeInTheDocument();
  expect(names()).toEqual(["SQL for Beginners", "The Art of Cooking"]);
  expect(api.calls("fetchProducts").map((c) => c.args.category)).toEqual(["Phones", "Audio", "Books"]);
});
test("going back shows the cached list at once, without a new request", async () => {
  render(<App />);
  await screen.findByText("Pixelite 8");
  await choose("Audio");
  await screen.findByText("Pocket Speaker");
  await choose("Phones");
  expect(screen.queryByText("Loading products…")).toBeNull();
  expect(names()).toHaveLength(3);
  await sleep(150);
  expect(api.calls("fetchProducts").map((c) => c.args.category)).toEqual(["Phones", "Audio"]);
});`,
  solutions: [
    {
      label: "the category in the key, one minute of freshness",
      files: { "ProductBrowser.jsx": browser(hook(`["products", category]`, `\n    staleTime: 60 * 1000, // fresh for a minute: no refetch while it is used again`)) },
      note: "The query key is hashed by value, so <code>[\"products\", \"Audio\"]</code> is the same entry wherever it appears. A key can also hold an object: <code>[\"products\", { category, sort }]</code> (the order of the object's properties does not matter).",
    },
    {
      label: "an object in the key",
      files: { "ProductBrowser.jsx": browser(hook(`["products", { category }]`, `\n    staleTime: 60 * 1000,`)) },
    },
  ],
  traps: [
    {
      label: "constant key, however fresh",
      files: { "ProductBrowser.jsx": browser(hook(`["products"]`, `\n    staleTime: 60 * 1000,`)) },
    },
    {
      label: "gcTime instead of staleTime",
      files: { "ProductBrowser.jsx": browser(hook(`["products", category]`, `\n    gcTime: Infinity, // keeps the data, but it is still stale`)) },
    },
    {
      label: "no staleTime: every visit refetches",
      files: { "ProductBrowser.jsx": browser(hook(`["products", category]`)) },
    },
  ],
  explain:
    "<p>Two settings, two questions. <b><code>staleTime</code></b>: how long is the data <i>fresh</i>? A fresh entry is served without any request. <b><code>gcTime</code></b> (5 minutes by default): how long is an <i>unused</i> entry kept before it is thrown away? With the default <code>staleTime: 0</code>, cached data is shown immediately <i>and</i> refetched in the background: you get instant screens, but also more requests than you may want.</p><p>Compare with RTK Query (World 15): its cache keeps unused data for 60 s and has no staleness at all, unless you ask for <code>refetchOnMountOrArgChange</code>.</p>",
};
