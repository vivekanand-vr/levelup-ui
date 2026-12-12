import type { Challenge } from "../../types";
import { button, dialog, globalsCss, utils } from "../ui";

const quickView = (body: string) => `import { useState } from "react";
import { formatPrice } from "shopverse";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function QuickView({ product, onAdd }) {
${body}
}
`;

const good = quickView(`  // Controlled: we decide when the dialog closes (after adding to the cart)
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={"Quick view of " + product.name}>
          Quick view
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>{product.description}</DialogDescription>
        </DialogHeader>
        <p className="text-2xl font-semibold">{formatPrice(product.price)}</p>
        <DialogFooter>
          <Button
            onClick={() => {
              onAdd(product.id);
              setOpen(false);
            }}
          >
            Add to cart
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );`);

export const challenge: Challenge = {
  id: "w16-07",
  title: "A quick-view dialog",
  difficulty: 3,
  prompt: `<p>Build <code>QuickView({ product, onAdd })</code> in <code>QuickView.jsx</code> from the shadcn <code>Dialog</code> (already in <code>components/ui/dialog.jsx</code>):</p>
<ul>
<li>A small outline <code>Button</code> with the text <b>Quick view</b> and the accessible name <b>Quick view of <i>product name</i></b> opens the dialog. Use <code>DialogTrigger asChild</code> so there is one button, not a button inside a button.</li>
<li>The dialog's <code>DialogTitle</code> is the product name and its <code>DialogDescription</code> the product's <code>description</code>; it also shows the price (<b>$699.00</b>).</li>
<li>An <b>Add to cart</b> button calls <code>onAdd(product.id)</code> <b>and closes the dialog</b>.</li>
</ul>
<p>Radix already handles <b>Escape</b>, the close button, focus trapping and giving focus back to the trigger.</p>`,
  hint: [
    "The structure: <code>&lt;Dialog&gt;&lt;DialogTrigger asChild&gt;&lt;Button …&gt;Quick view&lt;/Button&gt;&lt;/DialogTrigger&gt;&lt;DialogContent&gt;…&lt;/DialogContent&gt;&lt;/Dialog&gt;</code>",
    "The dialog's accessible name comes from <code>DialogTitle</code>: a plain <code>&lt;h2&gt;</code> is not connected to it.",
    "To close it from your own button, control it: <code>const [open, setOpen] = useState(false)</code> and <code>&lt;Dialog open={open} onOpenChange={setOpen}&gt;</code>.",
  ],
  files: {
    "QuickView.jsx": quickView(`  // TODO: a Dialog opened by a "Quick view" button, with title, description, price and "Add to cart"
  return (
    <Button variant="outline" size="sm">
      Quick view
    </Button>
  );`),
    "App.jsx": `import "./globals.css";
import { useState } from "react";
import { formatPrice, products } from "shopverse";
import QuickView from "./QuickView";

export default function App() {
  const [cart, setCart] = useState([]);
  return (
    <main className="space-y-4 p-6">
      <p className="font-semibold">Cart: {cart.length}</p>
      <ul className="space-y-2">
        {products.slice(0, 3).map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-lg border p-3">
            <span>{p.name} · {formatPrice(p.price)}</span>
            <QuickView product={p} onAdd={(id) => setCart((c) => [...c, id])} />
          </li>
        ))}
      </ul>
    </main>
  );
}
`,
    "components/ui/dialog.jsx": dialog,
    "components/ui/button.jsx": button,
    "lib/utils.js": utils,
    "globals.css": globalsCss,
  },
  entry: "App.jsx",
  tests: `
import QuickView from "./QuickView";
const phone = { id: 1, name: "Nova X1 Smartphone", price: 699, description: "Nova nova x1 smartphone from our phones range." };
const trigger = () => screen.getByRole("button", { name: "Quick view of Nova X1 Smartphone" });
test("the trigger opens a dialog named after the product", async () => {
  render(<QuickView product={phone} onAdd={fn()} />);
  expect(trigger()).toHaveTextContent("Quick view");
  await user.click(trigger());
  const dialog = screen.getByRole("dialog", { name: "Nova X1 Smartphone" });
  expect(within(dialog).getByText("Nova nova x1 smartphone from our phones range.")).toBeInTheDocument();
  expect(within(dialog).getByText("$699.00")).toBeInTheDocument();
  expect(dialog).toHaveAttribute("aria-describedby");
});
test("Add to cart adds the product and closes the dialog", async () => {
  const onAdd = fn();
  render(<QuickView product={phone} onAdd={onAdd} />);
  await user.click(trigger());
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(onAdd).toHaveBeenCalledWith(1);
  expect(screen.queryByRole("dialog")).toBeNull();
});
test("Escape closes it and gives focus back to the trigger", async () => {
  render(<QuickView product={phone} onAdd={fn()} />);
  await user.click(trigger());
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(trigger()).toHaveFocus();
});
test("in the shop, each product has its own quick view", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Quick view of Pixelite 8" }));
  expect(screen.getByRole("dialog", { name: "Pixelite 8" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(screen.getByText("Cart: 1")).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /^Quick view of/ })).toHaveLength(3);
});`,
  solutions: [
    {
      label: "a controlled dialog",
      files: { "QuickView.jsx": good },
      note: "<code>asChild</code> on the trigger merges Radix's behaviour (aria attributes, the click handler, the ref) into <i>your</i> <code>Button</code>. <code>open</code> + <code>onOpenChange</code> make the dialog controlled, so your own code can close it; Escape and the X button call <code>onOpenChange(false)</code>.",
    },
    {
      label: "DialogClose around the button",
      files: {
        "QuickView.jsx": `import { formatPrice } from "shopverse";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function QuickView({ product, onAdd }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={"Quick view of " + product.name}>
          Quick view
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>{product.description}</DialogDescription>
        </DialogHeader>
        <p className="text-2xl font-semibold">{formatPrice(product.price)}</p>
        <DialogFooter>
          {/* DialogClose closes the dialog when its child is clicked, after the child's own onClick */}
          <DialogClose asChild>
            <Button onClick={() => onAdd(product.id)}>Add to cart</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
`,
      },
      note: "No state at all: <code>DialogClose asChild</code> makes your button close the (uncontrolled) dialog after running its own <code>onClick</code>.",
    },
  ],
  traps: [
    {
      label: "a plain heading instead of DialogTitle",
      files: { "QuickView.jsx": good.replace("<DialogTitle>{product.name}</DialogTitle>", "<h2 className=\"text-lg font-semibold\">{product.name}</h2>") },
    },
    {
      label: "Add to cart does not close the dialog",
      files: {
        "QuickView.jsx": good.replace(
          `onClick={() => {
              onAdd(product.id);
              setOpen(false);
            }}`,
          "onClick={() => onAdd(product.id)}",
        ),
      },
    },
  ],
  explain:
    "Accessible dialogs are hard: focus trapping, Escape, giving focus back, hiding the page from screen readers, labelling. shadcn's <code>Dialog</code> is a styled wrapper around Radix, which does all of that; your job is to give it a title and decide when it closes.",
};
