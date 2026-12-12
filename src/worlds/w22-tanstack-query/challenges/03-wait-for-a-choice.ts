import type { Challenge } from "../../types";
import { appWith } from "../shared";

const browse = (hook: string, list: string) => `import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCategories, fetchProducts } from "shopverse";

function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
}

${hook}

${list}

export default function Browse() {
  const [category, setCategory] = useState("");
  const categories = useCategories();

  if (categories.isPending) return <p className="text-slate-500">Loading categories…</p>;
  return (
    <section className="space-y-3 p-6">
      <label className="block text-sm font-medium">
        Category
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">Choose…</option>
          {categories.data.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <Products category={category} />
    </section>
  );
}
`;

const hook = (extra: string) => `function useProducts(category) {
  return useQuery({
    queryKey: ["products", category],
    queryFn: () => fetchProducts({ category }),${extra}
  });
}`;

const list = (before: string, body: string) => `function Products({ category }) {
${before}  const { data, isPending, isError, error } = useProducts(category);
${body}
  if (isError) return <p role="alert" className="text-red-600">{error.message}</p>;
  return (
    <ul aria-label="Products" className="list-disc pl-5">
      {data.items.map((p) => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}`;

const startList = list(
  "",
  `  if (isPending) return <p className="text-slate-500">Loading products…</p>;`,
);

// Fix 1: enabled; the message is chosen by the category, not by isPending
const goodList = list(
  "",
  `  if (!category) return <p className="text-slate-500">Pick a category</p>;
  if (isPending) return <p className="text-slate-500">Loading products…</p>;`,
);

const app = appWith(`import Browse from "./Browse";`, `      <Browse />`);

export const challenge: Challenge = {
  id: "w22-03",
  title: "Wait for a choice",
  difficulty: 2,
  prompt: `<p><code>Browse.jsx</code> loads the categories, shows them in a select (labelled <b>Category</b>), and lists the products of the chosen one. Nothing is chosen at the start, but the products query runs anyway: it asks the API for <code>{ category: "" }</code>, which is every product.</p>
<ul>
<li>The products query must run <b>only when a category is chosen</b>: use the <code>enabled</code> option. Before a choice, no request is sent to <code>fetchProducts</code>.</li>
<li>Before a choice, show <b>Pick a category</b>, and not <b>Loading products…</b>. Careful: a query that is <i>disabled</i> has no data yet, so <code>isPending</code> is <code>true</code> for it. Either test the category first, or use <code>isLoading</code> (which is <code>isFetching &amp;&amp; isPending</code>).</li>
<li>Choosing a category shows its products, choosing <b>Choose…</b> again shows <b>Pick a category</b>. A failed request shows an <code>alert</code> with the message.</li>
</ul>`,
  hint: [
    "<code>useQuery({ …, enabled: Boolean(category) })</code> (or <code>enabled: category !== \"\"</code>). A hook cannot go inside an <code>if</code>, so a conditional query uses <code>enabled</code>.",
    "With <code>enabled: false</code> and no data, the status is <code>pending</code> but nothing is being fetched. <code>isPending</code> means \"no data\", <code>isFetching</code> means \"a request is running\", and <code>isLoading</code> means both.",
    "In <code>Products</code>, put <code>if (!category) return …</code> before the loading check, after the hook call.",
  ],
  files: { "Browse.jsx": browse(hook(""), startList), "App.jsx": app },
  entry: "App.jsx",
  tests: `
const picker = () => screen.findByRole("combobox", { name: "Category" });
const names = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem").map((li) => li.textContent);
test("loads the categories first, and asks for no products", async () => {
  render(<App />);
  expect(screen.getByText("Loading categories…")).toBeInTheDocument();
  await picker();
  expect(screen.getByText("Pick a category")).toBeInTheDocument();
  expect(screen.queryByText("Loading products…")).toBeNull();
  await sleep(100);
  expect(api.calls("fetchProducts")).toHaveLength(0);
});
test("choosing a category loads its products", async () => {
  render(<App />);
  await user.selectOptions(await picker(), "Audio");
  expect(await screen.findByText("Pocket Speaker")).toBeInTheDocument();
  expect(names()).toHaveLength(4);
  expect(screen.queryByText("Pick a category")).toBeNull();
  await user.selectOptions(screen.getByRole("combobox", { name: "Category" }), "Books");
  expect(await screen.findByText("SQL for Beginners")).toBeInTheDocument();
  expect(names()).toHaveLength(2);
  expect(api.calls("fetchProducts").map((c) => c.args.category)).toEqual(["Audio", "Books"]);
});
test("choosing nothing again goes back to the message", async () => {
  render(<App />);
  await user.selectOptions(await picker(), "Audio");
  await screen.findByText("Pocket Speaker");
  await user.selectOptions(screen.getByRole("combobox", { name: "Category" }), "");
  expect(screen.getByText("Pick a category")).toBeInTheDocument();
  expect(screen.queryByRole("list", { name: "Products" })).toBeNull();
  await sleep(100);
  expect(api.calls("fetchProducts")).toHaveLength(1);
});
test("a failed request shows the error", async () => {
  render(<App />);
  const select = await picker();
  api.failNext("Shelf is empty");
  await user.selectOptions(select, "Books");
  expect(await screen.findByRole("alert")).toHaveTextContent("Shelf is empty");
});`,
  solutions: [
    {
      label: "enabled, and the category decides the message",
      files: { "Browse.jsx": browse(hook(`\n    enabled: Boolean(category), // no category, no request`), goodList) },
      note: "<code>enabled: false</code> does not remove the query: it stays <code>pending</code>, with <code>fetchStatus: \"idle\"</code>. That is why the loading message must not be driven by <code>isPending</code> alone.",
    },
    {
      label: "isLoading instead of isPending",
      files: {
        "Browse.jsx": browse(
          hook(`\n    enabled: category !== "",`),
          list(
            "",
            `  if (!category) return <p className="text-slate-500">Pick a category</p>;
  if (isLoading) return <p className="text-slate-500">Loading products…</p>;`,
          ).replace("isPending, isError", "isLoading, isError"),
        ),
      },
      note: "<code>isLoading</code> is true only while the <i>first</i> request of a query is running (<code>isFetching &amp;&amp; isPending</code>), so a disabled query is not \"loading\". (The category check is still needed here to show the message.)",
    },
  ],
  traps: [
    {
      label: "enabled, but the loading check comes first",
      files: {
        "Browse.jsx": browse(
          hook(`\n    enabled: Boolean(category),`),
          list(
            "",
            `  if (isPending) return <p className="text-slate-500">Loading products…</p>;
  if (!category) return <p className="text-slate-500">Pick a category</p>;`,
          ),
        ),
      },
    },
    {
      label: "enabled, but the category is not in the key",
      files: {
        "Browse.jsx": browse(hook(`\n    enabled: Boolean(category),`), goodList).replace('["products", category]', '["products"]'),
      },
    },
  ],
  explain:
    "<p>Hooks always run, in the same order, so a conditional request cannot be an <code>if</code>: you say <i>when the query may run</i> with <code>enabled</code>. The same option makes <b>dependent queries</b>: <code>enabled: Boolean(user)</code> on a query that needs the user's id waits until the first query has its data.</p>",
};
