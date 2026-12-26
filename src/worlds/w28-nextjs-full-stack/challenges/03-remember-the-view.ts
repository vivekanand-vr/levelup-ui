import type { Challenge } from "../../types";
import { layout } from "../shared";

const actions = (body: string, imports = "") => `"use server";
${imports}
const VIEWS = ["list", "grid"];

export async function saveView(formData) {
${body}
}
`;
const page = (read: string, imports = "") => `import { products } from "shopverse";
${imports}import { saveView } from "./actions";

export const metadata = { title: "Products" };

export default async function ProductsPage() {
${read}
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Products</h1>
      <form action={saveView} className="flex gap-2">
        <button name="view" value="list" aria-pressed={view === "list"} className="rounded border px-3 py-1 aria-pressed:bg-slate-800 aria-pressed:text-white">List</button>
        <button name="view" value="grid" aria-pressed={view === "grid"} className="rounded border px-3 py-1 aria-pressed:bg-slate-800 aria-pressed:text-white">Grid</button>
      </form>
      <ul aria-label="Products" className={view === "grid" ? "grid grid-cols-3 gap-3" : "divide-y divide-slate-200"}>
        {products.slice(0, 6).map((p) => <li key={p.id} className="p-2">{p.name}</li>)}
      </ul>
    </section>
  );
}
`;
const imp = `import { cookies } from "next/headers";\n`;
const save = `  const view = formData.get("view");
  if (!VIEWS.includes(view)) return; // anyone can send anything
  const cookieStore = await cookies();
  cookieStore.set("view", view, { maxAge: 60 * 60 * 24 * 365 });`;

export const challenge: Challenge = {
  id: "w28-03",
  title: "Remember the view",
  difficulty: 2,
  prompt: `<p>Shoppers can see the products as a list or as a grid, and the shop should remember it. Keep the choice in a cookie named <code>view</code>, so the server already sends the right layout.</p>
<ul>
<li>In <code>app/products/actions.js</code>, <code>saveView(formData)</code> stores the field <code>view</code> in the cookie for <b>one year</b>. Values other than <code>list</code> and <code>grid</code> are ignored.</li>
<li>In <code>app/products/page.jsx</code>, read the cookie. Without a cookie, or with a strange value in it, show the <b>list</b>.</li>
</ul>`,
  hint: [
    "<code>import { cookies } from \"next/headers\";</code> It is async: <code>const cookieStore = await cookies();</code>",
    "<code>cookieStore.set(\"view\", view, { maxAge: 60 * 60 * 24 * 365 })</code>. <code>maxAge</code> is in seconds.",
    "<code>cookieStore.get(\"view\")?.value === \"grid\" ? \"grid\" : \"list\"</code> handles every other value.",
  ],
  files: {
    "app/products/actions.js": actions("  // TODO: check the value, and set the cookie"),
    "app/products/page.jsx": page(`  const view = "list"; // TODO: read the cookie`),
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products");\n}\n`,
    "app/layout.jsx": layout(`
          <Link href="/products" className="text-sm">Products</Link>`),
  },
  entry: "app/products/page.jsx",
  tests: `
const button = (name) => screen.getByRole("button", { name });
test("a list by default, also for a strange cookie", async () => {
  const first = await renderRoute("/products");
  expect(button("List")).toHaveAttribute("aria-pressed", "true");
  first.unmount();
  await renderRoute("/products", { cookies: { view: "<script>" } });
  expect(button("List")).toHaveAttribute("aria-pressed", "true");
  expect(button("Grid")).toHaveAttribute("aria-pressed", "false");
});
test("the first HTML already has the remembered view", async () => {
  await renderRoute("/products", { cookies: { view: "grid" } });
  expect(button("Grid")).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("list", { name: "Products" })).toHaveClass("grid");
});
test("choosing a view saves it and updates the page", async () => {
  const { cookies } = await renderRoute("/products");
  await user.click(button("Grid"));
  await waitFor(() => expect(button("Grid")).toHaveAttribute("aria-pressed", "true"));
  expect(cookies.get("view")).toBe("grid");
  await user.click(button("List"));
  await waitFor(() => expect(button("List")).toHaveAttribute("aria-pressed", "true"));
  expect(cookies.get("view")).toBe("list");
});
test("saveView ignores other values", async () => {
  const { cookies } = await renderRoute("/products", { cookies: { view: "grid" } });
  const strange = button("List");
  strange.value = "table";
  await user.click(strange);
  await sleep(100);
  expect(cookies.get("view")).toBe("grid");
});`,
  solutions: [
    {
      label: "a cookie, checked in both places",
      files: {
        "app/products/actions.js": actions(save, imp),
        "app/products/page.jsx": page(`  const view = (await cookies()).get("view")?.value === "grid" ? "grid" : "list";`, imp),
      },
      note: "Setting a cookie in a Server Action makes Next.js render the page again, so no <code>revalidatePath</code> is needed. The form works even before the JavaScript has loaded.",
    },
  ],
  traps: [
    {
      label: "saving whatever arrives",
      files: {
        "app/products/actions.js": actions(`  (await cookies()).set("view", formData.get("view"), { maxAge: 31536000 });`, imp),
        "app/products/page.jsx": page(`  const view = (await cookies()).get("view")?.value === "grid" ? "grid" : "list";`, imp),
      },
    },
  ],
};
