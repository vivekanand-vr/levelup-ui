import type { Challenge } from "../../types";
import { button, globalsCss, utils } from "../ui";

const starterButton = `import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30",
        // TODO: destructive, secondary, ghost and link
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 gap-1.5 px-3",
        // TODO: lg and icon
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : "button";
  // TODO: let className override the variant's classes
  return <Comp data-slot="button" className={buttonVariants({ variant, size })} {...props} />;
}

export { Button, buttonVariants };
`;

export const challenge: Challenge = {
  id: "w16-02",
  title: "Button variants with cva",
  difficulty: 2,
  prompt: `<p>shadcn describes a component's looks as <b>variants</b> with <code>cva</code> (class-variance-authority). The copied <code>components/ui/button.jsx</code> is incomplete. Finish it:</p>
<ul>
<li><code>variant</code>: add <code>destructive</code> (<code>bg-destructive text-white shadow-xs hover:bg-destructive/90</code>), <code>secondary</code> (<code>bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80</code>), <code>ghost</code> (<code>hover:bg-accent hover:text-accent-foreground</code>) and <code>link</code> (<code>text-primary underline-offset-4 hover:underline</code>).</li>
<li><code>size</code>: add <code>lg</code> (<code>h-10 px-6</code>) and <code>icon</code> (<code>size-9</code>).</li>
<li>A <code>className</code> prop must win over the variant's classes: <code>&lt;Button className="px-8"&gt;</code> has <code>px-8</code> and no <code>px-4</code>. Use <code>cn</code>.</li>
</ul>
<p><code>App.jsx</code> shows every combination.</p>`,
  hint: [
    "Each variant is a key with a string of classes, next to <code>default</code> and <code>outline</code>.",
    "<code>buttonVariants({ variant, size })</code> returns the base classes plus the chosen variant's and size's classes.",
    "<code>className={cn(buttonVariants({ variant, size }), className)}</code>, or pass it in: <code>buttonVariants({ variant, size, className })</code> (cva appends it last), wrapped in <code>cn</code> to resolve conflicts.",
  ],
  files: {
    "components/ui/button.jsx": starterButton,
    "App.jsx": `import "./globals.css";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function App() {
  return (
    <div className="flex flex-wrap items-center gap-3 p-6">
      <Button>Add to cart</Button>
      <Button variant="outline">Details</Button>
      <Button variant="secondary">Save for later</Button>
      <Button variant="destructive">Remove</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="link">Terms</Button>
      <Button size="sm">Small</Button>
      <Button size="lg">Checkout</Button>
      <Button size="icon" aria-label="Add one">
        <Plus />
      </Button>
      <Button className="rounded-full px-8">Custom</Button>
    </div>
  );
}
`,
    "lib/utils.js": utils,
    "globals.css": globalsCss,
  },
  entry: "App.jsx",
  tests: `
import { Button, buttonVariants } from "./components/ui/button";
let view;
const btn = (el) => { view = render(el); return screen.getByRole("button"); };
test("the default button", () => {
  const b = btn(<Button>Buy</Button>);
  expect(b).toHaveClass("bg-primary", "h-9", "px-4", "rounded-md");
});
test("destructive, secondary, ghost and link variants", () => {
  for (const [variant, cls, not] of [
    ["destructive", "bg-destructive text-white", "bg-primary"],
    ["secondary", "bg-secondary text-secondary-foreground", "bg-primary"],
    ["ghost", "hover:bg-accent", "bg-primary"],
    ["link", "text-primary underline-offset-4", "bg-primary"],
  ]) {
    const b = btn(<Button variant={variant}>{variant}</Button>);
    expect(b).toHaveClass(cls);
    expect(b).not.toHaveClass(not);
    view.unmount();
  }
});
test("lg and icon sizes", () => {
  expect(btn(<Button size="lg">Big</Button>)).toHaveClass("h-10", "px-6");
  view.unmount();
  const icon = btn(<Button size="icon" aria-label="Add">+</Button>);
  expect(icon).toHaveClass("size-9");
  expect(icon).not.toHaveClass("h-9");
});
test("className wins over the variant's classes", () => {
  const b = btn(<Button className="px-8 bg-emerald-600">Custom</Button>);
  expect(b).toHaveClass("px-8", "bg-emerald-600", "h-9");
  expect(b).not.toHaveClass("px-4");
  expect(b).not.toHaveClass("bg-primary");
});
test("buttonVariants styles other elements too", () => {
  const classes = buttonVariants({ variant: "outline", size: "lg" });
  expect(classes).toContain("border");
  expect(classes).toContain("h-10");
});`,
  solutions: [
    {
      label: "the full shadcn button",
      files: { "components/ui/button.jsx": button },
      note: "This is shadcn's button. <code>cva</code> builds the class string from the props; the call <code>buttonVariants({ variant, size, className })</code> appends <code>className</code>, and <code>cn</code> removes whatever it conflicts with.",
    },
  ],
  traps: [
    {
      label: "appending className without cn",
      files: {
        "components/ui/button.jsx": button.replace(
          "className={cn(buttonVariants({ variant, size, className }))}",
          'className={buttonVariants({ variant, size }) + " " + (className ?? "")}',
        ),
      },
    },
    {
      label: "the icon size forgotten",
      files: { "components/ui/button.jsx": button.replace('        icon: "size-9",\n', "") },
    },
  ],
  explain:
    "Variants keep every combination of looks in one readable table instead of conditionals scattered through JSX. Because the component's code lives in your project, adding a variant (a <code>success</code> button, a <code>xl</code> size) is an edit, not a feature request to a library.",
};
