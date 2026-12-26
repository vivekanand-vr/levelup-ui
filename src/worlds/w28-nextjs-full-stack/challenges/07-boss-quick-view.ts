import type { Challenge } from "../../types";
import { layout } from "../shared";

const modal = (body: string) => `"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function Modal({ label, children }) {
${body}
}
`;
const goodModal = (key = `if (e.key === "Escape") router.back();`) => modal(`  const router = useRouter();
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current.focus();
    const onKeyDown = (e) => {
      ${key}
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return (
    <div className="fixed inset-0 grid place-items-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-label={label} className="w-full max-w-md rounded-xl bg-white p-6">
        <button ref={closeRef} onClick={() => router.back()} className="float-right">Close</button>
        {children}
      </div>
    </div>
  );`);

export const challenge: Challenge = {
  id: "w28-07",
  title: "Boss: quick view",
  difficulty: 4,
  prompt: `<p>Clicking a product on the home page should open it in a <b>modal</b> over the grid, and change the URL to <code>/products/7</code>. Opening that URL directly, or refreshing, shows the full page, which exists already.</p>
<ul>
<li><code>app/layout.jsx</code>: render the <code>modal</code> slot next to the page.</li>
<li><code>app/@modal/default.jsx</code>: no modal (<code>null</code>).</li>
<li><code>app/@modal/(.)products/[id]/page.jsx</code>: the product's <code>ProductDetails</code> inside a <code>Modal</code>, with the product's name as its label. An unknown id is a <code>notFound()</code>.</li>
<li><code>components/Modal.jsx</code>: a <code>role="dialog"</code> with <code>aria-modal="true"</code> and <code>aria-label</code>. <b>Close</b> and the <b>Escape</b> key go back to where the shopper was. When it opens, <b>Close</b> has the focus.</li>
</ul>`,
  hint: [
    "The layout receives the slot as a prop: <code>function RootLayout({ children, modal })</code>, and renders <code>{modal}</code> after <code>&lt;main&gt;</code>.",
    "The intercepting page is an ordinary async Server Component: <code>const { id } = await params;</code>, find the product, return <code>&lt;Modal label={product.name}&gt;&lt;ProductDetails product={product} /&gt;&lt;/Modal&gt;</code>.",
    "Closing is <code>router.back()</code>: the URL returns to <code>/</code>, and the slot has nothing to show there.",
    "Escape: in an effect, <code>document.addEventListener(\"keydown\", …)</code>, and remove the listener in the cleanup.",
  ],
  files: {
    "app/layout.jsx": layout(),
    "app/@modal/default.jsx": `// Shown when the URL has no modal\nexport default function NoModal() {\n  return null;\n}\n`,
    "app/@modal/(.)products/[id]/page.jsx": `// TODO: the product in a modal
export default async function QuickView({ params }) {
  return null;
}
`,
    "components/Modal.jsx": modal(`  // TODO: a dialog that closes with the button and with Escape
  return <div>{children}</div>;`),
    "components/ProductDetails.jsx": `import { formatPrice } from "shopverse";

export default function ProductDetails({ product }) {
  return (
    <article className="space-y-1">
      <h1 className="text-xl font-bold">{product.name}</h1>
      <p>{product.description}</p>
      <p className="font-semibold">{formatPrice(product.price)}</p>
    </article>
  );
}
`,
    "app/products/[id]/page.jsx": `import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "shopverse";
import ProductDetails from "@/components/ProductDetails";

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = products.find((p) => p.id === Number(id));
  if (!product) notFound();
  return (
    <>
      <ProductDetails product={product} />
      <Link href="/" className="text-blue-600 underline">All products</Link>
    </>
  );
}
`,
    "app/page.jsx": `import Link from "next/link";
import { products } from "shopverse";

export default function HomePage() {
  return (
    <ul aria-label="Products" className="grid grid-cols-3 gap-3">
      {products.slice(0, 9).map((p) => (
        <li key={p.id}>
          <Link href={"/products/" + p.id} className="block rounded border border-slate-200 p-4">{p.name}</Link>
        </li>
      ))}
    </ul>
  );
}
`,
  },
  entry: "components/Modal.jsx",
  tests: `
const open = async (name) => {
  await user.click(screen.getByRole("link", { name }));
  return screen.findByRole("dialog", { name });
};
const gone = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
test("a click opens the product over the grid, with its own URL", async () => {
  const { router } = await renderRoute("/");
  expect(screen.queryByRole("dialog")).toBeNull();
  const dialog = await open("BassPro Headphones");
  expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(within(dialog).getByText("$149.00")).toBeInTheDocument();
  expect(screen.getByRole("list", { name: "Products" })).toBeInTheDocument();
  expect(router.pathname).toBe("/products/7");
});
test("Close goes back to the grid, and another product can be opened", async () => {
  const { router } = await renderRoute("/");
  await open("BassPro Headphones");
  await waitFor(() => expect(screen.getByRole("button", { name: "Close" })).toHaveFocus());
  await user.click(screen.getByRole("button", { name: "Close" }));
  await gone();
  expect(router.pathname).toBe("/");
  expect(within(await open("AeroBook 14")).getByText("$1,199.00")).toBeInTheDocument();
});
test("Escape closes it too; other keys do not", async () => {
  const { router } = await renderRoute("/");
  await open("Nova X1 Pro");
  await user.keyboard("a");
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  await user.keyboard("{Escape}");
  await gone();
  expect(router.pathname).toBe("/");
});
test("opened directly, the URL shows the full page", async () => {
  await renderRoute("/products/7");
  expect(screen.getByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "All products" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByRole("list", { name: "Products" })).toBeNull();
});`,
  solutions: [
    {
      label: "a slot and an intercepting route",
      files: {
        "app/layout.jsx": layout("", "modal"),
        "app/@modal/(.)products/[id]/page.jsx": `import { notFound } from "next/navigation";
import { products } from "shopverse";
import Modal from "@/components/Modal";
import ProductDetails from "@/components/ProductDetails";

export default async function QuickView({ params }) {
  const { id } = await params;
  const product = products.find((p) => p.id === Number(id));
  if (!product) notFound();
  return (
    <Modal label={product.name}>
      <ProductDetails product={product} />
    </Modal>
  );
}
`,
        "components/Modal.jsx": goodModal(),
      },
      note: "<code>ProductDetails</code> stays a Server Component although it is shown inside a Client Component, because it is passed as <code>children</code>. In production, use a native <code>&lt;dialog&gt;</code> with <code>showModal()</code>, or Radix (World 16): they also keep the Tab key inside the modal and give the focus back afterwards.",
    },
  ],
  traps: [
    {
      label: "any key closes it",
      files: {
        "app/layout.jsx": layout("", "modal"),
        "app/@modal/(.)products/[id]/page.jsx": `import { products } from "shopverse";
import Modal from "@/components/Modal";
import ProductDetails from "@/components/ProductDetails";
export default async function QuickView({ params }) {
  const { id } = await params;
  const product = products.find((p) => p.id === Number(id));
  return <Modal label={product.name}><ProductDetails product={product} /></Modal>;
}
`,
        "components/Modal.jsx": goodModal("router.back();"),
      },
    },
  ],
};
