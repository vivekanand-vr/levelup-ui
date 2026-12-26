import type { Challenge } from "../../types";
import { fetchedProductPage, productsPage, rootLayout } from "../shared";

const errorFile = (head: string, button: string) => `${head}export default function ProductError({ error, retry }) {
  return (
    <div role="alert" className="space-y-2 rounded-lg bg-red-50 p-4 text-red-700">
      <p>Could not load this product: {error.message}</p>
      ${button}
    </div>
  );
}
`;
const goodButton = `<button onClick={() => retry()} className="rounded-lg bg-red-600 px-3 py-1 text-sm text-white">
        Try again
      </button>`;

export const challenge: Challenge = {
  id: "w17-08",
  title: "When loading fails: error.jsx",
  difficulty: 2,
  prompt: `<p>The product page loads with <code>fetchProduct</code>, which sometimes fails (the fake API's <b>Network error</b>, or <b>Product 99 not found</b>). An <code>error.jsx</code> next to the page catches errors thrown while rendering it. Write <code>app/products/[id]/error.jsx</code>:</p>
<ul>
<li>A <code>role="alert"</code> box with <b>Could not load this product: <i>message</i></b>, using the <code>error</code> prop.</li>
<li>A <b>Try again</b> button that calls the <code>retry</code> prop, which loads and renders the page again.</li>
</ul>
<p>The header must stay on screen while the error shows.</p>`,
  hint: [
    "Error boundaries run in the browser, so <code>error.jsx</code> must be a Client Component: start it with <code>\"use client\";</code>.",
    "It receives <code>{ error, retry }</code>: show <code>error.message</code>, call <code>retry()</code> on click.",
  ],
  files: {
    "app/products/[id]/error.jsx": errorFile("// TODO: the error screen (see the instructions)\n", "{/* TODO: a Try again button */}"),
    "app/products/[id]/page.jsx": fetchedProductPage,
    "app/products/page.jsx": productsPage,
    "app/layout.jsx": rootLayout(),
    "app/page.jsx": `import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/products");\n}\n`,
  },
  entry: "app/products/[id]/error.jsx",
  tests: `
test("a failed load shows the error inside the layout", async () => {
  api.failNext("Network error");
  await renderRoute("/products/7");
  expect(screen.getByRole("alert")).toHaveTextContent("Could not load this product: Network error");
  expect(screen.getByRole("link", { name: "About" })).toBeInTheDocument();
});
test("Try again loads the page again", async () => {
  api.failNext("Network error");
  await renderRoute("/products/7");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("heading", { name: "BassPro Headphones" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(api.calls("fetchProduct")).toHaveLength(2);
});
test("an unknown product's error message is shown too", async () => {
  await renderRoute("/products/99");
  expect(screen.getByRole("alert")).toHaveTextContent("Product 99 not found");
});`,
  solutions: [
    {
      label: "a client error boundary",
      files: { "app/products/[id]/error.jsx": errorFile(`"use client";\n\n`, goodButton) },
      note: "<code>error.jsx</code> wraps the page in a React error boundary. Errors inside it show this screen while the layout around it (and its state) survives; <code>retry()</code> fetches the segment again and renders it. (Before Next.js 16.3 this was usually written with <code>reset()</code>, which you will still see.) In production, Next.js hides server error messages from users and gives a <code>digest</code> instead.",
    },
  ],
  traps: [
    {
      label: 'no "use client"',
      files: { "app/products/[id]/error.jsx": errorFile("", goodButton) },
    },
    {
      label: "a Try again button that does nothing",
      files: { "app/products/[id]/error.jsx": errorFile(`"use client";\n\n`, goodButton.replace("() => retry()", "() => {}")) },
    },
  ],
};
