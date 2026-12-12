import type { Challenge } from "../../types";
import { badge, button, card, globalsCss, utils } from "../ui";

const toggle = (body: string) => `import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ThemeToggle() {
${body}
}
`;

const good = toggle(`  // Start from the saved choice (falls back to light)
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") ?? "light");

  // The theme lives in a class on <html>: every bg-background / text-foreground follows the CSS variables
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const next = theme === "dark" ? "light" : "dark";
  return (
    <Button variant="outline" size="icon" aria-label={"Switch to " + next + " mode"} onClick={() => setTheme(next)}>
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  );`);

export const challenge: Challenge = {
  id: "w16-05",
  title: "Light and dark themes",
  difficulty: 2,
  prompt: `<p>The shadcn theme in <code>globals.css</code> defines every colour twice: under <code>:root</code> and under <code>.dark</code>. Components only use the variables (<code>bg-background</code>, <code>bg-primary</code>…), so switching the whole app means toggling one class: <code>dark</code> on <code>&lt;html&gt;</code>.</p>
<p>Write <code>ThemeToggle</code> in <code>ThemeToggle.jsx</code>:</p>
<ul>
<li>An outline icon <code>Button</code> named <b>Switch to dark mode</b> (showing a <code>Moon</code> icon) in light mode, and <b>Switch to light mode</b> (a <code>Sun</code>) in dark mode.</li>
<li>Clicking it toggles the <code>dark</code> class on <code>document.documentElement</code>.</li>
<li>The choice is saved in <code>localStorage</code> under <code>"theme"</code> (<code>"light"</code> or <code>"dark"</code>), and a new toggle starts from the saved choice.</li>
</ul>
<p>Tip: the moon button above the preview does the same thing for you; this time your app owns it.</p>`,
  hint: [
    "Keep the theme in state, starting from <code>localStorage.getItem(\"theme\") ?? \"light\"</code>.",
    "Changing the page outside React is an effect: <code>useEffect(() =&gt; { document.documentElement.classList.toggle(\"dark\", theme === \"dark\"); … }, [theme])</code>.",
    "<code>classList.toggle(name, force)</code> adds the class when <code>force</code> is true and removes it otherwise.",
  ],
  files: {
    "ThemeToggle.jsx": toggle(`  // TODO: theme state (saved in localStorage), the "dark" class on <html>, Moon / Sun icons and labels
  return (
    <Button variant="outline" size="icon" aria-label="Switch to dark mode">
      <Moon />
    </Button>
  );`),
    "App.jsx": `import "./globals.css";
import { products, formatPrice } from "shopverse";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import ThemeToggle from "./ThemeToggle";

export default function App() {
  const p = products[6];
  return (
    <main className="min-h-screen space-y-4 bg-background p-6 text-foreground">
      <header className="flex items-center justify-between">
        <b>ShopVerse</b>
        <ThemeToggle />
      </header>
      <Card className="w-72">
        <CardHeader>
          <CardTitle>{p.name}</CardTitle>
          <CardDescription>{p.brand}</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          {formatPrice(p.price)}
          <Badge variant="secondary">New</Badge>
        </CardContent>
        <CardFooter className="gap-2">
          <Button>Add to cart</Button>
          <Button variant="outline">Details</Button>
        </CardFooter>
      </Card>
    </main>
  );
}
`,
    "components/ui/button.jsx": button,
    "components/ui/card.jsx": card,
    "components/ui/badge.jsx": badge,
    "lib/utils.js": utils,
    "globals.css": globalsCss,
  },
  entry: "App.jsx",
  tests: `
import ThemeToggle from "./ThemeToggle";
const html = () => document.documentElement;
function fresh() {
  html().classList.remove("dark");
  localStorage.clear();
}
test("starts light, with a Switch to dark mode button", () => {
  fresh();
  render(<ThemeToggle />);
  expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeInTheDocument();
  expect(html()).not.toHaveClass("dark");
});
test("clicking switches the dark class and the label", async () => {
  fresh();
  render(<ThemeToggle />);
  await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  expect(html()).toHaveClass("dark");
  await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
  expect(html()).not.toHaveClass("dark");
  fresh();
});
test("the choice is saved and restored", async () => {
  fresh();
  const first = render(<ThemeToggle />);
  await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  expect(localStorage.getItem("theme")).toBe("dark");
  first.unmount();
  html().classList.remove("dark");
  render(<ThemeToggle />);
  expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
  expect(html()).toHaveClass("dark");
  fresh();
});
test("the icon follows the theme", async () => {
  fresh();
  render(<ThemeToggle />);
  const button = screen.getByRole("button", { name: "Switch to dark mode" });
  expect(button.querySelector("svg").getAttribute("class")).toContain("lucide-moon");
  await user.click(button);
  expect(screen.getByRole("button", { name: "Switch to light mode" }).querySelector("svg").getAttribute("class")).toContain("lucide-sun");
  fresh();
});`,
  solutions: [
    {
      label: "state + an effect",
      files: { "ThemeToggle.jsx": good },
      note: "One class on <code>&lt;html&gt;</code> re-themes everything because the components never use raw colours, only variables. In Next.js apps, the <code>next-themes</code> package does exactly this (and also follows the system setting).",
    },
  ],
  traps: [
    {
      label: "the label changes but the page does not",
      files: { "ThemeToggle.jsx": good.replace('document.documentElement.classList.toggle("dark", theme === "dark");\n', "") },
    },
    {
      label: "the saved choice is ignored",
      files: { "ThemeToggle.jsx": good.replace('useState(() => localStorage.getItem("theme") ?? "light")', 'useState("light")') },
    },
  ],
  explain:
    "Design tokens as CSS variables are what make shadcn themeable: change <code>--primary</code> in <code>globals.css</code> and every primary button, ring and link follows. Try it in the preview: give <code>:root</code> a <code>--primary: oklch(0.55 0.2 260)</code>.",
};
