import type { Challenge } from "../../types";
import { badge, globalsCss } from "../ui";

const utils = (body: string) => `import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
${body}
}
`;

export const challenge: Challenge = {
  id: "w16-01",
  title: "cn(): merge classes properly",
  difficulty: 1,
  prompt: `<p>Every shadcn component ends with <code>className={cn(defaults, className)}</code>, so you can override its classes. In this project <code>cn</code> in <code>lib/utils.js</code> just joins strings: the badges' amber override fights with their variant colour.</p>
<p>Write the real <code>cn(...inputs)</code>:</p>
<ul>
<li>It accepts strings, <code>false</code> / <code>null</code> / <code>undefined</code> (skipped), objects like <code>{ "font-bold": isNew }</code> and nested arrays: that is <code>clsx</code>.</li>
<li>When two Tailwind classes conflict (<code>px-2</code> and <code>px-4</code>, <code>bg-primary</code> and <code>bg-amber-100</code>), the <b>later</b> one wins and the earlier one is removed: that is <code>twMerge</code>.</li>
</ul>`,
  hint: [
    "Both functions are already imported. <code>clsx(inputs)</code> turns everything into one string.",
    "<code>twMerge(string)</code> removes the conflicting classes from that string.",
    "<code>return twMerge(clsx(inputs));</code>",
  ],
  files: {
    "lib/utils.js": utils(`  // TODO: clsx for conditions, twMerge for conflicts
  return inputs.join(" ");`),
    "App.jsx": `import "./globals.css";
import { products } from "shopverse";
import { Badge } from "@/components/ui/badge";

export default function App() {
  return (
    <div className="flex flex-wrap gap-2 p-6">
      {products.slice(0, 8).map((p) => (
        <Badge
          key={p.id}
          variant={p.stock === 0 ? "destructive" : "default"}
          // low stock: override the variant's colour
          className={p.stock > 0 && p.stock < 10 ? "bg-amber-100 text-amber-900" : undefined}
        >
          {p.name}
          {p.stock === 0 && " · sold out"}
        </Badge>
      ))}
    </div>
  );
}
`,
    "components/ui/badge.jsx": badge,
    "globals.css": globalsCss,
  },
  entry: "App.jsx",
  tests: `
import { cn } from "./lib/utils";
import { Badge } from "./components/ui/badge";
test("joins class names", () => {
  expect(cn("px-2", "py-1")).toBe("px-2 py-1");
});
test("skips falsy values and reads objects and arrays", () => {
  const isNew = true, isSale = false;
  expect(cn("a", isSale && "b", null, undefined, { c: isNew, d: isSale }, ["e", ["f"]])).toBe("a c e f");
});
test("the later Tailwind class wins a conflict", () => {
  expect(cn("px-2 py-1 bg-primary", "px-4", "bg-amber-100")).toBe("py-1 px-4 bg-amber-100");
  expect(cn("text-sm", { "text-lg": true })).toBe("text-lg");
});
test("a Badge's className replaces the variant's colour", () => {
  render(<Badge className="bg-amber-100">Low stock</Badge>);
  const badge = screen.getByText("Low stock");
  expect(badge).toHaveClass("bg-amber-100");
  expect(badge).not.toHaveClass("bg-primary");
  expect(badge).toHaveClass("rounded-md");
});`,
  solutions: [
    {
      label: "clsx + twMerge",
      files: { "lib/utils.js": utils("  return twMerge(clsx(inputs));") },
      ts: {
        "lib/utils.ts": `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`,
      },
      note: "This is the exact <code>cn</code> that <code>npx shadcn init</code> writes to <code>lib/utils</code>. <code>clsx</code> knows nothing about Tailwind; <code>twMerge</code> knows which classes set the same CSS property.",
    },
  ],
  traps: [
    { label: "clsx without twMerge", files: { "lib/utils.js": utils("  return clsx(inputs);") } },
    { label: "twMerge without clsx", files: { "lib/utils.js": utils("  return twMerge(...inputs);") } },
  ],
  explain:
    "Without merging, <code>class=\"bg-primary bg-amber-100\"</code> leaves the winner to the order of the rules in the generated CSS, not the order you wrote them in. <code>cn</code> makes overrides predictable, which is what makes copied components customisable.",
};
