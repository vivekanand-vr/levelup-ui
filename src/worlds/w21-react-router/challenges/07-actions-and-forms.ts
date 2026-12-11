import type { Challenge } from "../../types";

const appJsx = `import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { routes } from "./routes";

export default function App({ initialPath = "/checkout" }) {
  const [router] = useState(() => createMemoryRouter(routes, { initialEntries: [initialPath] }));
  return <RouterProvider router={router} />;
}
`;

const confirmation = `import { useParams } from "react-router-dom";

export default function Confirmation() {
  const { orderId } = useParams();
  return (
    <section className="space-y-1 p-4">
      <h1 className="text-xl font-bold">Thank you for your order</h1>
      <p>Order #{orderId}</p>
    </section>
  );
}
`;

const checkout = (imp: string, head: string, open: string, close: string, button: string) => `import { ${imp} } from "react-router-dom";

export default function Checkout() {
${head}
  return (
    <section className="space-y-3 p-4">
      <h1 className="text-xl font-bold">Checkout</h1>
      ${open}
        <label className="block">
          Product
          <select name="productId" className="ml-2 rounded border px-2 py-1">
            <option value="1">Nova X1 Smartphone</option>
            <option value="4">AeroBook 14</option>
            <option value="7">BassPro Headphones</option>
          </select>
        </label>
        <label className="block">
          Quantity
          <input name="qty" type="number" min="1" defaultValue="1" className="ml-2 w-20 rounded border px-2 py-1" />
        </label>
${button}
      ${close}
    </section>
  );
}
`;

const starterCheckout = checkout(
  "useActionData, useNavigation, Form",
  `  // TODO: the action's result (useActionData) and the navigation state (useNavigation)`,
  `<form className="space-y-3">`,
  `</form>`,
  `        <button type="submit" className="rounded bg-indigo-600 px-3 py-1 text-white">Place order</button>`,
);

const goodCheckout = checkout(
  "Form, useActionData, useNavigation",
  `  const data = useActionData(); // what the action returned: { error } when the order failed
  const navigation = useNavigation();
  // "idle", "submitting" (the action is running) or "loading" (a loader is running)
  const busy = navigation.state !== "idle";`,
  `<Form method="post" className="space-y-3">`,
  `</Form>`,
  `        {data?.error && <p role="alert" className="text-red-600">{data.error}</p>}
        <button type="submit" disabled={busy} className="rounded bg-indigo-600 px-3 py-1 text-white disabled:opacity-50">
          {busy ? "Placing order…" : "Place order"}
        </button>`,
);

const routesFile = (action: string, redirectImp = "redirect") => `import { ${redirectImp} } from "react-router-dom";
import { placeOrder } from "shopverse";
import Checkout from "./Checkout";
import Confirmation from "./Confirmation";

${action}

export const routes = [
  { path: "/checkout", element: <Checkout />, action: checkoutAction },
  { path: "/orders/:orderId", element: <Confirmation /> },
];
`;

const goodAction = `// An action receives the submitted form as a Request
async function checkoutAction({ request }) {
  const form = await request.formData();
  const item = { id: Number(form.get("productId")), qty: Number(form.get("qty")) };
  try {
    const { orderId } = await placeOrder([item]);
    return redirect("/orders/" + orderId);
  } catch (e) {
    // Returned data comes back from useActionData()
    return { error: e.message };
  }
}`;

const action = (body: string) => `async function checkoutAction({ request }) {
  const form = await request.formData();
${body}
}`;

export const challenge: Challenge = {
  id: "w21-07",
  title: "Placing an order",
  difficulty: 3,
  prompt: `<p>The checkout page has a form, but submitting it does nothing useful: it is a plain <code>&lt;form&gt;</code>, and the route has no action. Wire it up:</p>
<ul>
<li>In <code>Checkout.jsx</code>, use the router's <code>&lt;Form method="post"&gt;</code> instead of <code>&lt;form&gt;</code>.</li>
<li>In <code>routes.jsx</code>, write <code>checkoutAction</code> (the route's <code>action</code>): read the form with <code>await request.formData()</code> and call <code>placeOrder([{ id, qty }])</code> with <b>numbers</b> (the form fields are strings). On success, <code>redirect</code> to <code>/orders/&lt;orderId&gt;</code>, where <code>Confirmation</code> shows <b>Thank you for your order</b> and <b>Order #…</b>.</li>
<li>If <code>placeOrder</code> fails, do not throw: return <code>{ error: message }</code> and show the message in a <code>role="alert"</code> on the checkout page (<code>useActionData()</code>).</li>
<li>While the order is being placed (<code>useNavigation().state</code> is not <code>"idle"</code>), the button is disabled and reads <b>Placing order…</b>.</li>
</ul>
<p>The fields are <b>Product</b> (a select, option values are product ids), <b>Quantity</b> (a number) and the button <b>Place order</b>.</p>`,
  hint: [
    "<code>&lt;Form method=\"post\"&gt;</code> sends the fields to the <code>action</code> of the route it is on. The action's argument has <code>request</code>: <code>const form = await request.formData(); form.get(\"qty\")</code>.",
    "<code>return redirect(\"/orders/\" + orderId)</code> from the action navigates to the confirmation.",
    "Wrap <code>placeOrder</code> in <code>try / catch</code> and <code>return { error: e.message }</code>. <code>const navigation = useNavigation(); navigation.state !== \"idle\"</code> tells whether a submission is running.",
  ],
  files: {
    "routes.jsx": `import { placeOrder } from "shopverse";
import Checkout from "./Checkout";
import Confirmation from "./Confirmation";

// TODO: checkoutAction: read the form, place the order, redirect to /orders/<orderId>

export const routes = [
  { path: "/checkout", element: <Checkout /> },
  { path: "/orders/:orderId", element: <Confirmation /> },
];
`,
    "Checkout.jsx": starterCheckout,
    "Confirmation.jsx": confirmation,
    "App.jsx": appJsx,
  },
  entry: "App.jsx",
  tests: `
const fill = async (product, qty) => {
  await user.selectOptions(screen.getByRole("combobox", { name: "Product" }), product);
  const box = screen.getByRole("spinbutton", { name: "Quantity" });
  await user.clear(box);
  await user.type(box, String(qty));
};
test("placing an order goes to the confirmation", async () => {
  render(<App />);
  await fill("BassPro Headphones", 2);
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(await screen.findByRole("heading", { name: "Thank you for your order" })).toBeInTheDocument();
  expect(screen.getByText(/Order #\\d+/)).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Checkout" })).toBeNull();
  expect(api.calls("placeOrder")).toHaveLength(1);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 7, qty: 2 }]);
});
test("the numbers are numbers, whatever was chosen", async () => {
  render(<App />);
  await fill("AeroBook 14", 3);
  await user.click(screen.getByRole("button", { name: "Place order" }));
  await screen.findByRole("heading", { name: "Thank you for your order" });
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 4, qty: 3 }]);
});
test("the button shows that the order is being placed", async () => {
  api.setDelay(300);
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Place order" }));
  const busy = await screen.findByRole("button", { name: "Placing order…" });
  expect(busy).toBeDisabled();
  expect(await screen.findByRole("heading", { name: "Thank you for your order" })).toBeInTheDocument();
});
test("a failed order stays on the page with the message", async () => {
  render(<App />);
  api.failNext("Payment declined");
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByRole("heading", { name: "Checkout" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Place order" })).not.toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(await screen.findByRole("heading", { name: "Thank you for your order" })).toBeInTheDocument();
});`,
  solutions: [
    {
      label: "Form + action + redirect",
      files: { "routes.jsx": routesFile(goodAction), "Checkout.jsx": goodCheckout },
      ts: {
        "routes.tsx": routesFile(
          goodAction
            .replace("async function checkoutAction({ request })", "async function checkoutAction({ request }: ActionFunctionArgs)")
            .replace("e.message", 'e instanceof Error ? e.message : "Order failed"'),
        ).replace('import { redirect } from', 'import { redirect, type ActionFunctionArgs } from'),
        "Checkout.tsx": goodCheckout.replace(
          "const data = useActionData();",
          "const data = useActionData() as { error?: string } | undefined;",
        ),
      },
      note: "<code>&lt;Form method=\"post\"&gt;</code> does not reload the page: the router turns the submit into a call to the route's <code>action</code>, then re-runs the loaders. Returning <code>redirect(…)</code> navigates; returning data makes it available through <code>useActionData()</code>. <code>useNavigation().state</code> is <code>\"submitting\"</code> while the action runs.",
    },
  ],
  traps: [
    {
      label: "no redirect",
      files: {
        "routes.jsx": routesFile(
          action(`  try {
    const { orderId } = await placeOrder([{ id: Number(form.get("productId")), qty: Number(form.get("qty")) }]);
    return { orderId };
  } catch (e) {
    return { error: e.message };
  }`),
        ),
        "Checkout.jsx": goodCheckout,
      },
    },
    {
      label: "quantity left as a string",
      files: {
        "routes.jsx": routesFile(
          action(`  try {
    const { orderId } = await placeOrder([{ id: Number(form.get("productId")), qty: form.get("qty") }]);
    return redirect("/orders/" + orderId);
  } catch (e) {
    return { error: e.message };
  }`),
        ),
        "Checkout.jsx": goodCheckout,
      },
    },
    {
      label: "the action throws",
      files: {
        "routes.jsx": routesFile(
          action(`  const { orderId } = await placeOrder([{ id: Number(form.get("productId")), qty: Number(form.get("qty")) }]);
  return redirect("/orders/" + orderId);`),
        ),
        "Checkout.jsx": goodCheckout,
      },
    },
    {
      label: "no pending state",
      files: {
        "routes.jsx": routesFile(goodAction),
        "Checkout.jsx": goodCheckout.replace('const busy = navigation.state !== "idle";', "const busy = false;"),
      },
    },
  ],
  explain:
    "Loaders read, actions write. A <code>&lt;Form&gt;</code> submission is a navigation: <code>useNavigation()</code> tells whether it is <code>submitting</code> (the action runs) or <code>loading</code> (the next page's loaders run). Returning from an action either redirects or hands data to the page that submitted.",
};
