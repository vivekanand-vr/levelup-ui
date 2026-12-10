import type { Examples } from "../types";

export const examples: Examples = {
  cli: {
    code: `# In a real project (Next.js, Vite, …): set up once, then add components one by one
npx shadcn@latest init          # writes lib/utils, the theme in your global CSS, components.json
npx shadcn@latest add button    # copies components/ui/button.tsx into YOUR project
npx shadcn@latest add dialog select input label`,
    norun: true,
  },
  tree: {
    code: `app/ or src/
  components/
    ui/
      button.jsx      ← copied from shadcn, now yours to edit
      card.jsx
      dialog.jsx
    ProductCard.jsx   ← your components, built from the ui/ ones
  lib/
    utils.js          ← cn()
  globals.css         ← the theme: CSS variables for light and dark`,
    norun: true,
  },
  cn: `import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function Badge({ className, children }) {
  // the defaults first, the caller's classes last: cn lets the caller win
  return <span className={cn("rounded-md bg-slate-900 px-2 py-0.5 text-xs font-medium text-white", className)}>{children}</span>;
}

export default function App() {
  const lowStock = true;
  return (
    <div className="space-y-3 p-6">
      <div className="flex gap-2">
        <Badge>Default</Badge>
        <Badge className="bg-emerald-600">Override</Badge>
        <Badge className={cn({ "bg-amber-100 text-amber-900": lowStock })}>Only 4 left</Badge>
      </div>
      <pre className="rounded bg-slate-100 p-3 text-xs">
        {'cn("px-2 py-1 bg-slate-900", "px-4", false && "hidden") → "' + cn("px-2 py-1 bg-slate-900", "px-4", false && "hidden") + '"'}
      </pre>
    </div>
  );
}`,
  cva: `import { cva } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const cn = (...inputs) => twMerge(clsx(inputs));

// Every look of the component in one table: base classes, then the classes of each variant value
const buttonVariants = cva("inline-flex items-center justify-center rounded-md text-sm font-medium", {
  variants: {
    variant: {
      default: "bg-slate-900 text-white hover:bg-slate-800",
      outline: "border border-slate-300 bg-white hover:bg-slate-50",
      destructive: "bg-red-600 text-white hover:bg-red-500",
    },
    size: {
      sm: "h-8 px-3",
      default: "h-9 px-4",
      lg: "h-10 px-6",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

function Button({ variant, size, className, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export default function App() {
  return (
    <div className="flex flex-wrap items-center gap-3 p-6">
      <Button>Add to cart</Button>
      <Button variant="outline">Details</Button>
      <Button variant="destructive" size="sm">Remove</Button>
      <Button size="lg" className="rounded-full">Checkout</Button>
    </div>
  );
}`,
  slot: {
    code: `function Button({ asChild = false, className, variant, size, ...props }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

// One <a>, styled as a button, with the link's own href:
<Button asChild variant="outline">
  <a href="/cart">View cart</a>
</Button>`,
    norun: true,
  },
  theme: {
    code: `/* globals.css */
:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  /* … card, muted, accent, destructive, border, input, ring */
}
.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
}

/* Tailwind v4: turn the variables into colours, so bg-primary and text-foreground exist */
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
}`,
    norun: true,
  },
  dialog: `import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";

// shadcn's Dialog is Radix's, plus classes. Radix brings focus trapping, Escape, aria-* and the portal.
export default function App() {
  const [added, setAdded] = useState(0);
  return (
    <div className="space-y-3 p-6">
      <p>In cart: {added}</p>
      <DialogPrimitive.Root>
        <DialogPrimitive.Trigger className="rounded-md border border-slate-300 px-3 py-1.5 text-sm">Quick view</DialogPrimitive.Trigger>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50" />
          <DialogPrimitive.Content className="fixed top-1/2 left-1/2 grid w-80 -translate-x-1/2 -translate-y-1/2 gap-3 rounded-lg bg-white p-6 shadow-lg">
            <DialogPrimitive.Title className="text-lg font-semibold">AirBuds Wireless</DialogPrimitive.Title>
            <DialogPrimitive.Description className="text-sm text-slate-500">$99.00 · true wireless earbuds</DialogPrimitive.Description>
            <DialogPrimitive.Close asChild>
              <button onClick={() => setAdded((n) => n + 1)} className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white">
                Add to cart
              </button>
            </DialogPrimitive.Close>
            <DialogPrimitive.Close className="absolute top-3 right-3 opacity-60" aria-label="Close">
              <X className="size-4" />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}`,
  typed: {
    code: `import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// VariantProps turns the cva table into prop types: variant?: "default" | "outline" | …
function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}`,
    ts: true,
    norun: true,
  },
};
