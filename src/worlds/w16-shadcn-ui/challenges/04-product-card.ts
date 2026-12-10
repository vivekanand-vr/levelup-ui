import type { Challenge } from "../../types";
import { badge, button, card, globalsCss, utils } from "../ui";

const productCard = (body: string) => `import { formatPrice } from "shopverse";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProductCard({ product, onAdd }) {
${body}
}
`;

const good = productCard(`  const soldOut = product.stock === 0;
  const low = product.stock > 0 && product.stock < 10;

  return (
    <Card className="w-72">
      <CardHeader>
        <CardTitle>{product.name}</CardTitle>
        <CardDescription>{product.brand} · {product.category}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <span className="text-xl font-semibold">{formatPrice(product.price)}</span>
        {soldOut && <Badge variant="destructive">Sold out</Badge>}
        {low && <Badge variant="outline">Only {product.stock} left</Badge>}
      </CardContent>
      <CardFooter>
        <Button className="w-full" disabled={soldOut} aria-label={"Add " + product.name + " to cart"} onClick={() => onAdd(product.id)}>
          Add to cart
        </Button>
      </CardFooter>
    </Card>
  );`);

export const challenge: Challenge = {
  id: "w16-04",
  title: "Compose a product card",
  difficulty: 1,
  prompt: `<p>shadcn components are small building blocks. Compose <code>ProductCard({ product, onAdd })</code> in <code>ProductCard.jsx</code> from <code>Card</code>, <code>CardHeader</code>, <code>CardTitle</code>, <code>CardDescription</code>, <code>CardContent</code>, <code>CardFooter</code>, <code>Badge</code> and <code>Button</code>:</p>
<ul>
<li>Title: the product name. Description: <b>brand · category</b> (<b>Nova · Phones</b>).</li>
<li>Content: the price (<b>$699.00</b>) and a badge: <b>Sold out</b> (<code>variant="destructive"</code>) when the stock is 0, <b>Only 4 left</b> (<code>variant="outline"</code>) when it is below 10, none otherwise.</li>
<li>Footer: a full-width <b>Add to cart</b> button named <b>Add <i>name</i> to cart</b> that calls <code>onAdd(product.id)</code>, disabled when sold out.</li>
</ul>`,
  hint: [
    "Nest them like the HTML they stand for: <code>&lt;Card&gt;&lt;CardHeader&gt;&lt;CardTitle&gt;…&lt;/CardTitle&gt;…&lt;/CardHeader&gt;&lt;CardContent&gt;…&lt;/CardContent&gt;&lt;CardFooter&gt;…&lt;/CardFooter&gt;&lt;/Card&gt;</code>",
    "<code>{product.stock === 0 &amp;&amp; &lt;Badge variant=\"destructive\"&gt;Sold out&lt;/Badge&gt;}</code>",
    "<code>&lt;Button className=\"w-full\" disabled={…} aria-label={\"Add \" + product.name + \" to cart\"}&gt;</code>",
  ],
  files: {
    "ProductCard.jsx": productCard(`  // TODO: compose the card from the shadcn components
  return <div>{product.name}</div>;`),
    "App.jsx": `import "./globals.css";
import { useState } from "react";
import { products } from "shopverse";
import ProductCard from "./ProductCard";

export default function App() {
  const [cart, setCart] = useState([]);
  const shown = products.filter((p) => [1, 3, 9].includes(p.id));
  return (
    <main className="space-y-4 p-6">
      <p className="font-semibold">Cart: {cart.length}</p>
      <div className="flex flex-wrap gap-4">
        {shown.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={(id) => setCart((c) => [...c, id])} />
        ))}
      </div>
    </main>
  );
}
`,
    "components/ui/card.jsx": card,
    "components/ui/badge.jsx": badge,
    "components/ui/button.jsx": button,
    "lib/utils.js": utils,
    "globals.css": globalsCss,
  },
  entry: "App.jsx",
  tests: `
import ProductCard from "./ProductCard";
const make = (over) => ({ id: 21, name: "Summer Dress", brand: "Bloom", category: "Fashion", price: 49, stock: 30, ...over });
test("title, description and price", () => {
  render(<ProductCard product={make()} onAdd={fn()} />);
  expect(screen.getByText("Summer Dress")).toHaveAttribute("data-slot", "card-title");
  expect(screen.getByText("Bloom · Fashion")).toHaveAttribute("data-slot", "card-description");
  expect(screen.getByText("$49.00")).toBeInTheDocument();
  expect(screen.queryByText(/Sold out|left/)).toBeNull();
});
test("Add to cart calls onAdd with the id", async () => {
  const onAdd = fn();
  render(<ProductCard product={make({ id: 7, name: "BassPro Headphones" })} onAdd={onAdd} />);
  await user.click(screen.getByRole("button", { name: "Add BassPro Headphones to cart" }));
  expect(onAdd).toHaveBeenCalledWith(7);
});
test("low stock shows an outline badge", () => {
  render(<ProductCard product={make({ stock: 4 })} onAdd={fn()} />);
  const badge = screen.getByText("Only 4 left");
  expect(badge).toHaveAttribute("data-slot", "badge");
  expect(badge).toHaveClass("text-foreground");
});
test("sold out shows a destructive badge and disables the button", () => {
  render(<ProductCard product={make({ stock: 0 })} onAdd={fn()} />);
  expect(screen.getByText("Sold out")).toHaveClass("bg-destructive");
  expect(screen.getByRole("button", { name: "Add Summer Dress to cart" })).toBeDisabled();
});
test("the shop", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add Nova X1 Smartphone to cart" }));
  expect(screen.getByText("Cart: 1")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add Pixelite 8 to cart" })).toBeDisabled();
  expect(screen.getByText("Only 7 left")).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "composed card",
      files: { "ProductCard.jsx": good },
      note: "Nothing here is a black box: each part is a <code>div</code> with classes in <code>components/ui/card.jsx</code>, which you are free to change. That is the main difference between shadcn and a component library.",
    },
  ],
  traps: [
    {
      label: "the button is never disabled",
      files: { "ProductCard.jsx": good.replace(" disabled={soldOut}", "") },
    },
    {
      label: "every low-stock product says 4",
      files: { "ProductCard.jsx": good.replace("Only {product.stock} left", "Only 4 left") },
    },
  ],
};
