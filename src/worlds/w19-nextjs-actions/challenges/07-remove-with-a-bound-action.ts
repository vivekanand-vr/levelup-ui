import type { Challenge } from "../../types";
import { layout } from "../shared";

export const cartDb = `// A pretend database table, kept on the "server" (module state). Tests call resetCart().
let items = [];

export function resetCart() {
  items = [
    { id: 1, name: "Nova X1 Smartphone", price: 699, qty: 1 },
    { id: 8, name: "AirBuds Wireless", price: 99, qty: 2 },
    { id: 12, name: "Wireless Mouse", price: 29, qty: 1 },
  ];
}
resetCart();

export async function getCart() {
  return items.map((i) => ({ ...i }));
}

export async function removeFromCart(id) {
  items = items.filter((i) => i.id !== id);
}

export async function clearCart() {
  items = [];
}
`;

const actions = (body: string) => `"use server";
import { revalidatePath } from "next/cache";
import { removeFromCart } from "@/lib/cart";

${body}
`;
const goodAction = `// Called with the bound id first (then the form data, unused here)
export async function removeItem(id) {
  await removeFromCart(id);
  revalidatePath("/");
}`;

const page = (control: string) => `import { formatPrice } from "shopverse";
import { getCart } from "@/lib/cart";
import { removeItem } from "./actions";

export default async function CartPage() {
  const items = await getCart();
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">Cart ({items.length} lines)</h1>
      <ul aria-label="Cart" className="divide-y divide-slate-200">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-2">
            <span>{item.name} × {item.qty} · {formatPrice(item.price * item.qty)}</span>
            ${control}
          </li>
        ))}
      </ul>
    </section>
  );
}
`;
const goodControl = `<form action={removeItem.bind(null, item.id)}>
              <button aria-label={"Remove " + item.name} className="text-sm text-red-600">Remove</button>
            </form>`;

export const challenge: Challenge = {
  id: "w19-07",
  title: "Remove with a bound action",
  difficulty: 2,
  prompt: `<p>The cart page (a Server Component) has a <b>Remove</b> button per line, wired with <code>onClick</code>. The preview fails: event handlers are browser code, and a Server Component cannot hand a function to the browser.</p>
<p>Use a form per line instead, whose action is the <code>removeItem</code> Server Action with the line's id <b>bound</b> to it: <code>removeItem.bind(null, item.id)</code>. Each button keeps the name <b>Remove <i>product name</i></b>. The action (<code>app/actions.js</code>) removes the line and revalidates the page; the heading reads <b>Cart (2 lines)</b> afterwards.</p>`,
  hint: [
    "<code>&lt;form action={removeItem.bind(null, item.id)}&gt;&lt;button …&gt;Remove&lt;/button&gt;&lt;/form&gt;</code>",
    "<code>bind</code> creates a new function with the first argument fixed. Next.js sends the bound value along with the form, so the action receives <code>(id, formData)</code>.",
  ],
  files: {
    "app/page.jsx": page(`<button onClick={() => removeItem(item.id)} aria-label={"Remove " + item.name} className="text-sm text-red-600">
              Remove
            </button>`),
    "app/actions.js": actions(goodAction),
    "lib/cart.js": cartDb,
    "app/layout.jsx": layout,
  },
  entry: "app/page.jsx",
  tests: `
import { getCart, resetCart } from "./lib/cart";
const lines = () => within(screen.getByRole("list", { name: "Cart" })).queryAllByRole("listitem").map((li) => li.textContent);
test("the cart shows its lines", async () => {
  resetCart();
  await renderRoute("/");
  expect(screen.getByRole("heading", { name: "Cart (3 lines)" })).toBeInTheDocument();
  expect(lines()[1]).toBe("AirBuds Wireless × 2 · $198.00Remove");
});
test("Remove deletes that line", async () => {
  resetCart();
  await renderRoute("/");
  await user.click(screen.getByRole("button", { name: "Remove AirBuds Wireless" }));
  expect(await screen.findByRole("heading", { name: "Cart (2 lines)" })).toBeInTheDocument();
  expect(lines().map((l) => l.split(" ×")[0])).toEqual(["Nova X1 Smartphone", "Wireless Mouse"]);
  expect((await getCart()).map((i) => i.id)).toEqual([1, 12]);
});
test("removing every line", async () => {
  resetCart();
  await renderRoute("/");
  for (const name of ["Nova X1 Smartphone", "Wireless Mouse", "AirBuds Wireless"]) {
    await user.click(screen.getByRole("button", { name: "Remove " + name }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Remove " + name })).toBeNull());
  }
  expect(screen.getByRole("heading", { name: "Cart (0 lines)" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "bind",
      files: { "app/page.jsx": page(goodControl) },
      note: "The page stays a Server Component with zero client code; each button is a tiny form. It even works before JavaScript loads, and the id never appears as an editable field.",
    },
    {
      label: "a hidden input",
      files: {
        "app/page.jsx": page(`<form action={removeItem}>
              <input type="hidden" name="id" value={item.id} />
              <button aria-label={"Remove " + item.name} className="text-sm text-red-600">Remove</button>
            </form>`),
        "app/actions.js": actions(`export async function removeItem(formData) {
  await removeFromCart(Number(formData.get("id"))); // form values are strings
  revalidatePath("/");
}`),
      },
      note: "The classic way: the id travels as a form field. Remember that <code>FormData</code> values are strings.",
    },
  ],
  traps: [
    {
      label: "a hidden input read as a string",
      files: {
        "app/page.jsx": page(`<form action={removeItem}>
              <input type="hidden" name="id" value={item.id} />
              <button aria-label={"Remove " + item.name} className="text-sm text-red-600">Remove</button>
            </form>`),
        "app/actions.js": actions(`export async function removeItem(formData) {
  await removeFromCart(formData.get("id"));
  revalidatePath("/");
}`),
      },
    },
  ],
};
