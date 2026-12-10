import type { Challenge } from "../../types";
import { badge, button, card, dialog, globalsCss, input, label, select, utils } from "../ui";

const buyDialogImports = `import { useState } from "react";
import { formatPrice, placeOrder } from "shopverse";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
`;

const good = `${buyDialogImports}
// Lives inside DialogContent, which unmounts when the dialog closes: every opening starts with a fresh form
function OrderForm({ product }) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | placing | placed | failed
  const [result, setResult] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return setError("Enter your name");
    setError(null);
    setStatus("placing");
    try {
      const order = await placeOrder([{ id: product.id, qty: Number(qty) }]);
      setResult(order.orderId);
      setStatus("placed");
    } catch (err) {
      setResult(err.message);
      setStatus("failed");
    }
  }

  if (status === "placed") {
    return (
      <div className="grid gap-4">
        <p role="status">Order #{result} placed</p>
        <DialogClose asChild>
          <Button>Done</Button>
        </DialogClose>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="buyer">Your name</Label>
        <Input
          id="buyer"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "buyer-error" : undefined}
        />
        {error && <p id="buyer-error" className="text-sm text-destructive">{error}</p>}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="qty">Quantity</Label>
        <Select value={qty} onValueChange={setQty}>
          <SelectTrigger id="qty" className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["1", "2", "3", "4", "5"].map((n) => (
              <SelectItem key={n} value={n}>{n}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {status === "failed" && <p role="alert" className="text-sm text-destructive">{result}</p>}
      <Button type="submit" disabled={status === "placing"}>
        {status === "placing" ? "Placing order…" : "Place order"}
      </Button>
    </form>
  );
}

export default function BuyDialog({ product }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full" disabled={product.stock === 0} aria-label={"Buy " + product.name}>
          Buy now
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Buy {product.name}</DialogTitle>
          <DialogDescription>{formatPrice(product.price)} each</DialogDescription>
        </DialogHeader>
        <OrderForm product={product} />
      </DialogContent>
    </Dialog>
  );
}
`;

export const challenge: Challenge = {
  id: "w16-09",
  title: "BOSS: Buy now",
  difficulty: 4,
  prompt: `<p>The product cards are done; their <b>Buy now</b> button is not. Build <code>BuyDialog({ product })</code> in <code>BuyDialog.jsx</code> with the shadcn components in <code>components/ui</code>:</p>
<ul>
<li><b>Trigger</b>: a full-width <b>Buy now</b> button named <b>Buy <i>name</i></b>, disabled when the product is sold out.</li>
<li><b>Dialog</b>: titled <b>Buy <i>name</i></b>, described by the price (<b>$699.00 each</b>), with a form: <b>Your name</b> (an <code>Input</code>, <code>id="buyer"</code>), <b>Quantity</b> (a <code>Select</code> with 1 to 5, default 1, trigger <code>id="qty"</code>) and a <b>Place order</b> submit button.</li>
<li><b>Validation</b>: an empty name shows <b>Enter your name</b> (<code>id="buyer-error"</code>, linked with <code>aria-describedby</code>), sets <code>aria-invalid</code>, and places no order.</li>
<li><b>Ordering</b>: call <code>placeOrder([{ id, qty }])</code> from <code>"shopverse"</code> (<code>qty</code> as a number). While it runs the button reads <b>Placing order…</b> and is disabled. Success replaces the form with <b>Order #2001 placed</b> (<code>role="status"</code>) and a <b>Done</b> button that closes the dialog; failure shows the error in a <code>role="alert"</code> and keeps the form.</li>
<li>Opening the dialog again starts with a fresh form.</li>
</ul>`,
  hint: [
    "Put the form in its own component inside <code>DialogContent</code>: Radix unmounts the content when the dialog closes, so its state resets for free.",
    "Radix's Select gives you a string: <code>Number(qty)</code> before calling <code>placeOrder</code>.",
    "<code>&lt;DialogClose asChild&gt;&lt;Button&gt;Done&lt;/Button&gt;&lt;/DialogClose&gt;</code> closes the dialog without any state of your own.",
  ],
  files: {
    "BuyDialog.jsx": `${buyDialogImports}
export default function BuyDialog({ product }) {
  // TODO: a dialog with the order form (see the instructions)
  return (
    <Button className="w-full" aria-label={"Buy " + product.name}>
      Buy now
    </Button>
  );
}
`,
    "ProductCard.jsx": `import { formatPrice } from "shopverse";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import BuyDialog from "./BuyDialog";

export default function ProductCard({ product }) {
  return (
    <Card className="w-72">
      <CardHeader>
        <CardTitle>{product.name}</CardTitle>
        <CardDescription>{product.brand} · {product.category}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <span className="text-xl font-semibold">{formatPrice(product.price)}</span>
        {product.stock === 0 && <Badge variant="destructive">Sold out</Badge>}
      </CardContent>
      <CardFooter>
        <BuyDialog product={product} />
      </CardFooter>
    </Card>
  );
}
`,
    "App.jsx": `import "./globals.css";
import { products } from "shopverse";
import ProductCard from "./ProductCard";

export default function App() {
  return (
    <main className="flex flex-wrap gap-4 p-6">
      {products
        .filter((p) => [1, 3, 9].includes(p.id))
        .map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
    </main>
  );
}
`,
    "components/ui/button.jsx": button,
    "components/ui/card.jsx": card,
    "components/ui/badge.jsx": badge,
    "components/ui/dialog.jsx": dialog,
    "components/ui/input.jsx": input,
    "components/ui/label.jsx": label,
    "components/ui/select.jsx": select,
    "lib/utils.js": utils,
    "globals.css": globalsCss,
  },
  entry: "App.jsx",
  tests: `
const open = (name) => user.click(screen.getByRole("button", { name: "Buy " + name }));
const nameField = () => screen.getByRole("textbox", { name: "Your name" });
const place = () => user.click(screen.getByRole("button", { name: "Place order" }));
test("Buy now opens the order dialog", async () => {
  render(<App />);
  await open("Nova X1 Smartphone");
  const dialog = screen.getByRole("dialog", { name: "Buy Nova X1 Smartphone" });
  expect(within(dialog).getByText("$699.00 each")).toBeInTheDocument();
  expect(nameField()).toBeInTheDocument();
  expect(screen.getByRole("combobox", { name: "Quantity" })).toHaveTextContent("1");
});
test("a sold-out product cannot be bought", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: "Buy Pixelite 8" })).toBeDisabled();
});
test("the name is required", async () => {
  render(<App />);
  await open("Nova X1 Smartphone");
  await place();
  expect(screen.getByText("Enter your name")).toHaveAttribute("id", "buyer-error");
  expect(nameField()).toHaveAttribute("aria-invalid", "true");
  expect(nameField()).toHaveAttribute("aria-describedby", "buyer-error");
  expect(api.calls("placeOrder")).toHaveLength(0);
});
test("placing an order, then Done", async () => {
  render(<App />);
  await open("StudioMax Speakers");
  await user.type(nameField(), "Priya");
  await user.click(screen.getByRole("combobox", { name: "Quantity" }));
  await user.click(await screen.findByRole("option", { name: "3" }));
  api.setDelay(300);
  await place();
  expect(screen.getByRole("button", { name: "Placing order…" })).toBeDisabled();
  expect(await screen.findByRole("status")).toHaveTextContent(/^Order #\\d+ placed$/);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 9, qty: 3 }]);
  await user.click(screen.getByRole("button", { name: "Done" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("a failed order keeps the form and shows the error", async () => {
  render(<App />);
  await open("Nova X1 Smartphone");
  await user.type(nameField(), "Liam");
  api.failNext("Payment declined");
  await place();
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByRole("button", { name: "Place order" })).toBeEnabled();
  expect(nameField()).toHaveValue("Liam");
});
test("opening it again starts fresh", async () => {
  render(<App />);
  await open("Nova X1 Smartphone");
  await user.type(nameField(), "Emma");
  await place();
  await screen.findByRole("status");
  await user.click(screen.getByRole("button", { name: "Done" }));
  await open("Nova X1 Smartphone");
  expect(nameField()).toHaveValue("");
  expect(screen.queryByRole("status")).toBeNull();
});`,
  solutions: [
    {
      label: "a dialog with its own form component",
      files: { "BuyDialog.jsx": good },
      note: "Three shadcn pieces, each doing its job: <code>Dialog</code> owns focus and closing, <code>Select</code> owns the quantity picker's keyboard and roles, and your <code>OrderForm</code> owns the data. Unmounting on close gives you the reset for free.",
    },
  ],
  traps: [
    {
      label: "the quantity sent as a string",
      files: { "BuyDialog.jsx": good.replace("qty: Number(qty)", "qty") },
    },
    {
      label: "the form state above the dialog: it never resets",
      files: {
        "BuyDialog.jsx": good
          .replace("function OrderForm({ product }) {", "function OrderForm({ product, state }) {")
          .replace(`  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | placing | placed | failed
  const [result, setResult] = useState(null);`, `  const { name, setName, qty, setQty, error, setError, status, setStatus, result, setResult } = state;`)
          .replace(`export default function BuyDialog({ product }) {
  return (`, `export default function BuyDialog({ product }) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const state = { name, setName, qty, setQty, error, setError, status, setStatus, result, setResult };
  return (`)
          .replace("<OrderForm product={product} />", "<OrderForm product={product} state={state} />"),
      },
    },
  ],
};
