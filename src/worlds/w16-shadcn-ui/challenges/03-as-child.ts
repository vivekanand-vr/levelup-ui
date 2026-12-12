import type { Challenge } from "../../types";
import { button, buttonVariantsBody, globalsCss, utils } from "../ui";

const buttonFile = (fn: string) => `import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

${buttonVariantsBody}

${fn}

export { Button, buttonVariants };
`;

export const challenge: Challenge = {
  id: "w16-03",
  title: "asChild: a link that looks like a button",
  difficulty: 2,
  prompt: `<p>The <b>View cart</b> and <b>Help</b> links should look like buttons. Wrapping a link in a <code>&lt;button&gt;</code> is invalid HTML (and two tab stops), so shadcn uses the <code>asChild</code> pattern: with <code>asChild</code>, the <code>Button</code> renders its <b>child</b> element and merges its own classes and props into it.</p>
<p>In <code>components/ui/button.jsx</code>, render Radix's <code>Slot</code> instead of <code>"button"</code> when <code>asChild</code> is true. Then <code>&lt;Button asChild variant="outline"&gt;&lt;a href="/cart"&gt;View cart&lt;/a&gt;&lt;/Button&gt;</code> is a single <code>&lt;a&gt;</code> with the button's classes, and handlers like <code>onClick</code> reach the link.</p>`,
  hint: [
    "<code>Slot</code> is imported from <code>@radix-ui/react-slot</code>. It renders its single child and merges its props into it.",
    "<code>const Comp = asChild ? Slot : \"button\";</code> then <code>&lt;Comp … /&gt;</code>.",
    "Do not render <code>children</code> yourself: <code>Slot</code> receives them through <code>{...props}</code> and uses the child as the element.",
  ],
  files: {
    "components/ui/button.jsx": buttonFile(`function Button({ className, variant, size, asChild = false, ...props }) {
  // TODO: render Slot instead of a <button> when asChild is true
  return <button data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}`),
    "App.jsx": `import "./globals.css";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function App() {
  return (
    <nav className="flex items-center gap-3 p-6">
      <Button asChild variant="outline">
        <a href="#cart">
          <ShoppingCart />
          View cart
        </a>
      </Button>
      <Button asChild variant="link">
        <a href="#help">Help</a>
      </Button>
      <Button>Checkout</Button>
    </nav>
  );
}
`,
    "lib/utils.js": utils,
    "globals.css": globalsCss,
  },
  entry: "App.jsx",
  tests: `
import { Button } from "./components/ui/button";
test("asChild renders the child element with the button's classes", () => {
  render(<Button asChild variant="outline"><a href="#cart">View cart</a></Button>);
  const link = screen.getByRole("link", { name: "View cart" });
  expect(link).toHaveAttribute("href", "#cart");
  expect(link).toHaveClass("border", "h-9", "rounded-md");
  expect(link).toHaveAttribute("data-slot", "button");
  expect(screen.queryByRole("button")).toBeNull();
});
test("its className and handlers reach the child", async () => {
  const onClick = fn();
  render(<Button asChild className="px-8" onClick={onClick}><a href="#help">Help</a></Button>);
  const link = screen.getByRole("link", { name: "Help" });
  expect(link).toHaveClass("px-8");
  expect(link).not.toHaveClass("px-4");
  await user.click(link);
  expect(onClick).toHaveBeenCalledTimes(1);
});
test("without asChild it is still a button", () => {
  render(<Button>Checkout</Button>);
  expect(screen.getByRole("button", { name: "Checkout" })).toHaveClass("bg-primary");
});
test("the navigation has two links and one button", () => {
  render(<App />);
  expect(screen.getAllByRole("link").map((l) => l.textContent)).toEqual(["View cart", "Help"]);
  expect(screen.getAllByRole("button")).toHaveLength(1);
});`,
  solutions: [
    {
      label: "Slot",
      files: { "components/ui/button.jsx": button },
      note: "<code>Slot</code> is how Radix components offer <code>asChild</code> too (<code>DialogTrigger asChild</code> in a later challenge): the parent supplies behaviour and styling, the child decides which element it is.",
    },
  ],
  traps: [
    {
      label: "a button around the link",
      files: {
        "components/ui/button.jsx": buttonFile(`function Button({ className, variant, size, asChild = false, ...props }) {
  return <button data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}`),
      },
    },
    {
      label: "an <a> of its own",
      files: {
        "components/ui/button.jsx": buttonFile(`function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? "a" : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}`),
      },
    },
  ],
  explain:
    "Polymorphism without an <code>as</code> prop: <code>asChild</code> keeps the real element (and its props such as <code>href</code>) in your JSX, where you can see it, and works with any component that renders one element, including a router's <code>Link</code>.",
};
