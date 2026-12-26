import type { Challenge } from "../../types";
import { grader } from "../shared";

const page = (o: { id?: string; fail?: string; done?: string } = {}) => `import { useEffect, useState } from "react";

export default function ProductPage({ id, load }) {
  const [state, setState] = useState({ status: "loading" });
  useEffect(() => {
    let ignore = false;
    load(${o.id ?? "id"}).then(
      (product) => !ignore && setState({ status: ${o.done ?? `"ready"`}, product }),
      (error) => !ignore && setState(${o.fail ?? `{ status: "failed", message: error.message }`}),
    );
    return () => {
      ignore = true;
    };
  }, [id, load]);

  if (state.status === "loading") return <p>Loading…</p>;
  if (state.status === "failed") return <p role="alert">Could not load the product: {state.message}</p>;
  return (
    <article>
      ${o.done ? "<p>Loading…</p>" : ""}
      <h1 className="text-xl font-bold">{state.product.name}</h1>
    </article>
  );
}
`;

export const challenge: Challenge = {
  id: "w25-04",
  title: "Wait for it",
  difficulty: 3,
  prompt: `<p><code>ProductPage</code> gets a <code>load(id)</code> function as a prop, which returns a promise. It shows <b>Loading…</b>, then the product's name as a heading, or an alert <b>Could not load the product: <i>message</i></b>. Test all three states in <code>ProductPage.test.jsx</code>, without a network.</p>
<p>Your tests must notice when:</p>
<ul>
<li>it loads the wrong product;</li>
<li><b>Loading…</b> stays on screen after the product has arrived;</li>
<li>a failed request leaves it at <b>Loading…</b> forever.</li>
</ul>`,
  hint: [
    "<code>const load = vi.fn().mockResolvedValue({ id: 7, name: \"BassPro\" })</code> is a request that succeeds; <code>mockRejectedValue(new Error(\"…\"))</code> is one that fails.",
    "The heading appears later, so wait for it: <code>await screen.findByRole(\"heading\", { name: \"BassPro\" })</code>.",
    "After the product is there, check that <code>screen.queryByText(\"Loading…\")</code> is <code>null</code>, and that <code>load</code> was called with the right id.",
  ],
  files: {
    "ProductPage.test.jsx": `import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import ProductPage from "./ProductPage";

test("shows the product when it has loaded", async () => {
  const load = vi.fn().mockResolvedValue({ id: 7, name: "BassPro" });
  render(<ProductPage id={7} load={load} />);
  expect(screen.getByText("Loading…")).toBeInTheDocument();
  // TODO: wait for the heading, and check what load was asked for
});

// TODO: a request that fails
`,
    "ProductPage.jsx": page(),
    "App.jsx": `import { fetchProduct } from "shopverse";
import ProductPage from "./ProductPage";

export default function App() {
  return <div className="p-4"><ProductPage id={7} load={fetchProduct} /></div>;
}
`,
  },
  entry: "App.jsx",
  tests: `${grader("ProductPage.test.jsx")}
test("your tests pass with the correct component", async () => passes(await suite()));
test("they notice the wrong product being loaded", () => catches({ "ProductPage.jsx": ${JSON.stringify(page({ id: "1" }))} }, "it always loads product 1"));
test("they notice Loading… staying on screen", () => catches({ "ProductPage.jsx": ${JSON.stringify(page({ done: `"done"` }))} }, "Loading… is still there next to the product"));
test("they notice an ignored failure", () => catches({ "ProductPage.jsx": ${JSON.stringify(page({ fail: `{ status: "loading" }` }))} }, "a failed request shows Loading… forever"));`,
  solutions: [
    {
      label: "mocked promises and findBy",
      files: {
        "ProductPage.test.jsx": `import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import ProductPage from "./ProductPage";

test("shows the product when it has loaded", async () => {
  const load = vi.fn().mockResolvedValue({ id: 7, name: "BassPro" });
  render(<ProductPage id={7} load={load} />);
  expect(screen.getByText("Loading…")).toBeInTheDocument();

  expect(await screen.findByRole("heading", { name: "BassPro" })).toBeInTheDocument();
  expect(screen.queryByText("Loading…")).toBeNull();
  expect(load).toHaveBeenCalledWith(7);
});

test("shows why it could not load", async () => {
  const load = vi.fn().mockRejectedValue(new Error("Network error"));
  render(<ProductPage id={7} load={load} />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the product: Network error");
});
`,
      },
      note: "Passing the request in as a prop makes the component easy to test. When a component imports <code>fetch</code> code directly, MSW answers the request at the network level, and the test looks the same.",
    },
  ],
  traps: [
    {
      label: "only the happy path",
      files: {
        "ProductPage.test.jsx": `import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import ProductPage from "./ProductPage";
test("loads", async () => {
  const load = vi.fn().mockResolvedValue({ id: 7, name: "BassPro" });
  render(<ProductPage id={7} load={load} />);
  expect(await screen.findByRole("heading", { name: "BassPro" })).toBeInTheDocument();
  expect(screen.queryByText("Loading…")).toBeNull();
  expect(load).toHaveBeenCalledWith(7);
});
`,
      },
    },
  ],
};
