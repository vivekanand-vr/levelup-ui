import type { Challenge } from "../../types";
import { appWith } from "../shared";

const pager = (imports: string, options: string, nextDisabled: string) => `import { useState } from "react";
import { useQuery${imports} } from "@tanstack/react-query";
import { fetchProducts } from "shopverse";

const PAGE_SIZE = 6;

export default function ProductPager() {
  const [page, setPage] = useState(1);
  const { data, isPending, isPlaceholderData } = useQuery({
    queryKey: ["products", { page }],
    queryFn: () => fetchProducts({ page, pageSize: PAGE_SIZE }),${options}
  });

  if (isPending) return <p className="text-slate-500">Loading products…</p>;
  const pages = Math.ceil(data.total / PAGE_SIZE);

  return (
    <section className="space-y-3 p-6">
      <ul aria-label="Products" className={"list-disc pl-5 " + (isPlaceholderData ? "opacity-60" : "")}>
        {data.items.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
      <p>Page {page} of {pages}</p>
      <div className="flex gap-2">
        <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">
          Previous
        </button>
        <button disabled={${nextDisabled}} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">
          Next
        </button>
      </div>
    </section>
  );
}
`;

const app = appWith(`import ProductPager from "./ProductPager";`, `      <ProductPager />`);

const good = pager(
  ", keepPreviousData",
  `
    placeholderData: keepPreviousData, // while the next page loads, show the last one`,
  "page >= pages || isPlaceholderData",
);

export const challenge: Challenge = {
  id: "w22-04",
  title: "Paging without flicker",
  difficulty: 2,
  prompt: `<p><code>ProductPager.jsx</code> shows the products six at a time, with <b>Previous</b> and <b>Next</b> buttons and the text <b>Page 1 of 4</b>. Every click on <b>Next</b> replaces the whole list (and the buttons) with <b>Loading products…</b> until the next page arrives.</p>
<ul>
<li>Keep showing the <b>previous page</b> while the next one loads: <code>placeholderData: keepPreviousData</code> (import <code>keepPreviousData</code> from <code>@tanstack/react-query</code>). The page indicator already follows the clicked page (<b>Page 2 of 4</b> right away).</li>
<li>While the placeholder is shown, <code>isPlaceholderData</code> is <code>true</code>. Disable <b>Next</b> then, so nobody can skip past a page they have not seen. (<b>Next</b> is also disabled on the last page.)</li>
</ul>
<p>Pages already loaded come from the cache: <b>Previous</b> shows the earlier page at once.</p>`,
  hint: [
    "<code>import { keepPreviousData, useQuery } from \"@tanstack/react-query\"</code>, then <code>placeholderData: keepPreviousData</code> in the options.",
    "<code>isPlaceholderData</code> is already read from the hook. Use it in the <code>disabled</code> condition of <b>Next</b>.",
    "Without the placeholder, a new key means a new query with no data, so <code>isPending</code> is true again: that is the flicker.",
  ],
  files: { "ProductPager.jsx": pager("", "", "page >= pages"), "App.jsx": app },
  entry: "App.jsx",
  tests: `
const names = () => within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem").map((li) => li.textContent);
test("page 1", async () => {
  render(<App />);
  await screen.findByText("Nova X1 Smartphone");
  expect(names()).toHaveLength(6);
  expect(screen.getByText("Page 1 of 4")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  expect(api.calls("fetchProducts")[0].args).toEqual({ page: 1, pageSize: 6 });
});
test("the old page stays while the next one loads", async () => {
  render(<App />);
  await screen.findByText("Nova X1 Smartphone");
  api.setDelay(300);
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText("Page 2 of 4")).toBeInTheDocument();
  expect(screen.queryByText("Loading products…")).toBeNull();
  expect(screen.getByText("Nova X1 Smartphone")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  expect(await screen.findByText("BassPro Headphones")).toBeInTheDocument();
  expect(screen.queryByText("Nova X1 Smartphone")).toBeNull();
  expect(screen.getByRole("button", { name: "Next" })).not.toBeDisabled();
  expect(names()).toHaveLength(6);
});
test("the last page has no Next", async () => {
  render(<App />);
  await screen.findByText("Nova X1 Smartphone");
  for (const n of [2, 3, 4]) {
    await waitFor(() => expect(screen.getByRole("button", { name: "Next" })).not.toBeDisabled());
    await user.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByText("Page " + n + " of 4");
  }
  expect(await screen.findByText("Yoga Mat")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
});
test("going back uses the cache", async () => {
  render(<App />);
  await screen.findByText("Nova X1 Smartphone");
  await user.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByText("BassPro Headphones");
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect(screen.getByText("Nova X1 Smartphone")).toBeInTheDocument();
  expect(screen.getByText("Page 1 of 4")).toBeInTheDocument();
  await sleep(100);
});`,
  solutions: [{ label: "keepPreviousData and isPlaceholderData", files: { "ProductPager.jsx": good }, note: "With <code>keepPreviousData</code> the hook keeps returning the last successful data while the new key loads, flagged by <code>isPlaceholderData</code>. The same trick suits a search box: the results stay on screen while the next ones load." }],
  traps: [
    {
      label: "placeholder, but Next still clickable while loading",
      files: { "ProductPager.jsx": pager(", keepPreviousData", `\n    placeholderData: keepPreviousData,`, "page >= pages") },
    },
    {
      label: "disabled while loading, but the list still flickers",
      files: { "ProductPager.jsx": pager("", "", "page >= pages || isPlaceholderData") },
    },
  ],
  explain:
    "<p>The key includes the page, so every page is its own cache entry: that gives you instant <b>Previous</b> for free. <code>keepPreviousData</code> only covers the moment between two keys. In real apps you would also prefetch the next page (<code>queryClient.prefetchQuery</code>) so that <b>Next</b> is instant too.</p>",
};
