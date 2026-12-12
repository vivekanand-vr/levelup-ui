import type { Challenge } from "../../types";
import { layout, productLinks } from "../shared";

const page = (picker: string) => `import { fetchProduct, formatPrice } from "shopverse";
import QuantityPicker from "@/components/QuantityPicker";

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await fetchProduct(id);
  return (
    <article className="space-y-3">
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <p>{formatPrice(product.price)} each</p>
      ${picker}
    </article>
  );
}
`;

const picker = (head: string, signature: string, total: string) => `"use client";
import { useState } from "react";
${head}
export default function QuantityPicker(${signature}) {
  const [qty, setQty] = useState(1);
  return (
    <div className="flex items-center gap-3">
      <button aria-label="Fewer" onClick={() => setQty(Math.max(1, qty - 1))} className="h-8 w-8 rounded border border-slate-300">-</button>
      <span aria-label="Quantity">{qty}</span>
      <button aria-label="More" onClick={() => setQty(qty + 1)} className="h-8 w-8 rounded border border-slate-300">+</button>
      <span className="font-semibold">Total: {${total}}</span>
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w18-03",
  title: "Props across the boundary",
  difficulty: 2,
  prompt: `<p>The product page (a Server Component) renders a <code>QuantityPicker</code> (a Client Component) and passes it <code>formatPrice</code>, a <b>function</b>, to format the total. The preview fails: props going from server to client are sent over the network, so they must be <b>serialisable</b> data (strings, numbers, arrays, plain objects…), never functions.</p>
<p>Fix it: pass only the price (a number) as <code>price</code>, and let <code>QuantityPicker</code> import <code>formatPrice</code> itself. It shows <b>Total: $1,398.00</b> for two Nova X1 Smartphones.</p>`,
  hint: [
    "On the page: <code>&lt;QuantityPicker price={product.price} /&gt;</code>",
    "In the client component: <code>import { formatPrice } from \"shopverse\";</code> and <code>formatPrice(price * qty)</code>.",
  ],
  files: {
    "app/products/[id]/page.jsx": page("<QuantityPicker price={product.price} format={formatPrice} />"),
    "components/QuantityPicker.jsx": picker("", "{ price, format }", "format(price * qty)"),
    "app/products/page.jsx": productLinks,
    "app/layout.jsx": layout,
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products/1");\n}\n`,
  },
  entry: "app/products/[id]/page.jsx",
  tests: `
test("the page renders with the picker", async () => {
  await renderRoute("/products/1");
  expect(screen.getByRole("heading", { name: "Nova X1 Smartphone" })).toBeInTheDocument();
  expect(screen.getByText("Total: $699.00")).toBeInTheDocument();
});
test("the total follows the quantity", async () => {
  await renderRoute("/products/1");
  await user.click(screen.getByRole("button", { name: "More" }));
  expect(screen.getByLabelText("Quantity")).toHaveTextContent("2");
  expect(screen.getByText("Total: $1,398.00")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Fewer" }));
  await user.click(screen.getByRole("button", { name: "Fewer" }));
  expect(screen.getByText("Total: $699.00")).toBeInTheDocument();
});
test("it works for every product", async () => {
  await renderRoute("/products/22");
  await user.click(screen.getByRole("button", { name: "More" }));
  expect(screen.getByText("Total: $19.98")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "data across, code imported",
      files: {
        "app/products/[id]/page.jsx": page("<QuantityPicker price={product.price} />"),
        "components/QuantityPicker.jsx": picker(`import { formatPrice } from "shopverse";\n`, "{ price }", "formatPrice(price * qty)"),
      },
      note: "Think of the boundary as a network request: the server sends the client a description of what to render plus its props as JSON. Data crosses it; behaviour is imported by the client from its own code. (Server Actions, in World 19, are the one kind of function that can cross.)",
    },
  ],
  traps: [
    {
      label: "passing a function to format the price",
      files: {
        "app/products/[id]/page.jsx": page("<QuantityPicker price={product.price} format={(n) => \"$\" + n.toFixed(2)} />"),
      },
    },
    {
      label: "a total computed once, on the server",
      files: {
        "app/products/[id]/page.jsx": page("<QuantityPicker price={product.price} total={formatPrice(product.price)} />"),
        "components/QuantityPicker.jsx": picker("", "{ price, total }", "total"),
      },
    },
  ],
};
