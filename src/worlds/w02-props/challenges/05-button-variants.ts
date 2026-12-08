import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w2-05",
  title: "Button variants",
  difficulty: 2,
  prompt: `<p>Write the exported <code>Button</code> with a <code>variant</code> prop (default <code>"primary"</code>) and <code>children</code> for the label. Every button has <code>rounded-lg px-4 py-2</code>, plus:</p>
<table>
<tr><th>variant</th><th>extra classes</th></tr>
<tr><td><code>primary</code></td><td><code>bg-blue-600 text-white</code></td></tr>
<tr><td><code>ghost</code></td><td><code>bg-transparent text-blue-600</code></td></tr>
<tr><td><code>danger</code></td><td><code>bg-red-600 text-white</code></td></tr>
</table>`,
  hint: 'Keep a lookup object <code>{ primary: "…", ghost: "…", danger: "…" }</code> and pick with <code>VARIANTS[variant]</code>.',
  files: {
    "App.jsx": `export function Button({ children }) {
  return <button>{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Button>Checkout</Button>
      <Button variant="ghost">Keep shopping</Button>
      <Button variant="danger">Remove</Button>
    </div>
  );
}
`,
  },
  tests: `
import { Button } from "./App";
const base = ["rounded-lg", "px-4", "py-2"];
test("primary is the default", () => {
  render(<Button>Pay</Button>);
  expect(screen.getByRole("button", { name: "Pay" })).toHaveClass(...base, "bg-blue-600", "text-white");
});
test("ghost variant", () => {
  render(<Button variant="ghost">Back</Button>);
  const b = screen.getByRole("button", { name: "Back" });
  expect(b).toHaveClass(...base, "bg-transparent", "text-blue-600");
  expect(b).not.toHaveClass("bg-blue-600");
});
test("danger variant", () => {
  render(<Button variant="danger">Delete</Button>);
  expect(screen.getByRole("button", { name: "Delete" })).toHaveClass(...base, "bg-red-600", "text-white");
});
test("the label comes from children", () => {
  render(<Button><span>Save</span> now</Button>);
  expect(screen.getByRole("button")).toHaveTextContent("Save now");
});`,
  solutions: [
    {
      label: "lookup object",
      files: {
        "App.jsx": `const VARIANTS = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  ghost: "bg-transparent text-blue-600 hover:bg-blue-50",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function Button({ variant = "primary", children }) {
  return <button className={\`rounded-lg px-4 py-2 font-medium \${VARIANTS[variant]}\`}>{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Button>Checkout</Button>
      <Button variant="ghost">Keep shopping</Button>
      <Button variant="danger">Remove</Button>
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `type Variant = "primary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  ghost: "bg-transparent text-blue-600 hover:bg-blue-50",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

type ButtonProps = { variant?: Variant; children: React.ReactNode };

export function Button({ variant = "primary", children }: ButtonProps) {
  return <button className={\`rounded-lg px-4 py-2 font-medium \${VARIANTS[variant]}\`}>{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Button>Checkout</Button>
      <Button variant="ghost">Keep shopping</Button>
      <Button variant="danger">Remove</Button>
    </div>
  );
}
`,
      },
      note: 'With the <code>Variant</code> union type, <code>&lt;Button variant="gohst"&gt;</code> is a type error, and <code>Record&lt;Variant, string&gt;</code> makes TypeScript complain if a variant has no classes.',
    },
    {
      label: "if / else",
      files: {
        "App.jsx": `export function Button({ variant = "primary", children }) {
  let tone = "bg-blue-600 text-white";
  if (variant === "ghost") tone = "bg-transparent text-blue-600";
  else if (variant === "danger") tone = "bg-red-600 text-white";
  return <button className={"rounded-lg px-4 py-2 " + tone}>{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Button>Checkout</Button>
      <Button variant="ghost">Keep shopping</Button>
      <Button variant="danger">Remove</Button>
    </div>
  );
}
`,
      },
      note: "Works fine for a few variants; the lookup object is easier to extend.",
    },
  ],
};
