import type { Challenge } from "../../types";
import { aboutPage, homePage, rootLayout } from "../shared";

export const challenge: Challenge = {
  id: "w17-01",
  title: "Your first route",
  difficulty: 1,
  prompt: `<p>In the App Router, <b>folders are URLs</b> and a <code>page.jsx</code> file makes a folder reachable. <code>app/page.jsx</code> is <b>/</b>; <code>app/about/page.jsx</code> is <b>/about</b>.</p>
<p>The <b>About</b> link in the header leads to an empty file. In <code>app/about/page.jsx</code>, <b>default-export</b> a page component that shows a heading <b>About ShopVerse</b> and a short paragraph.</p>
<p>Use the address bar above the preview to visit <b>/about</b>.</p>`,
  hint: [
    "A page is a React component, exported as the file's <b>default</b> export: <code>export default function AboutPage() { … }</code>.",
    "<code>return &lt;h1&gt;About ShopVerse&lt;/h1&gt;;</code> (with a paragraph next to it, in a wrapper element or a fragment).",
  ],
  files: {
    "app/about/page.jsx": `// TODO: export default a page component with the heading "About ShopVerse"
`,
    "app/page.jsx": homePage,
    "app/layout.jsx": rootLayout(),
  },
  entry: "app/page.jsx",
  tests: `
test("/about shows the About page inside the layout", async () => {
  await renderRoute("/about");
  expect(screen.getByRole("heading", { name: "About ShopVerse" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Products" })).toBeInTheDocument();
});
test("the header's About link leads there", async () => {
  const { router } = await renderRoute("/");
  expect(screen.getByRole("heading", { name: "Welcome to ShopVerse" })).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "About" }));
  expect(await screen.findByRole("heading", { name: "About ShopVerse" })).toBeInTheDocument();
  expect(router.pathname).toBe("/about");
});`,
  solutions: [
    {
      label: "a default-exported page",
      files: { "app/about/page.jsx": aboutPage },
      note: "There is no route list to update: creating <code>app/about/page.jsx</code> <i>is</i> creating the route. Files next to it without a special name (<code>page</code>, <code>layout</code>, …) are not routes, so components can live in the same folder.",
    },
  ],
  traps: [
    {
      label: "a named export",
      files: { "app/about/page.jsx": aboutPage.replace("export default function", "export function") },
    },
    {
      label: "exporting text instead of a component",
      files: { "app/about/page.jsx": `export default "About ShopVerse";\n` },
    },
  ],
};
