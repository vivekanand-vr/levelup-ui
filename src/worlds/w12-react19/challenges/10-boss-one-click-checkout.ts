import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-10",
  title: "BOSS: One-click checkout",
  difficulty: 4,
  prompt: `<p>Build ShopVerse's checkout for <b>AirBuds Wireless</b> (product id <b>8</b>, price <b>$99</b>) with React 19 APIs. Export <code>SubmitButton</code> and the default <code>App</code>.</p>
<ul>
<li>The page title is <b>Checkout | ShopVerse</b> (render a <code>&lt;title&gt;</code>).</li>
<li>A select labelled <b>Quantity</b> (<code>name="qty"</code>, options 1 to 5) and an input labelled <b>Email</b> (<code>name="email"</code>).</li>
<li>A line <b>Total: $99.00</b> that updates as soon as the quantity changes (for example <b>Total: $198.00</b>). Use <code>formatPrice</code>.</li>
<li><code>SubmitButton({ children, pendingText })</code> uses <code>useFormStatus</code>; the form uses <code>&lt;SubmitButton pendingText="Processing..."&gt;Pay now&lt;/SubmitButton&gt;</code>.</li>
<li>The form's action comes from <code>useActionState</code>:
  <ul>
  <li>If the email has no <code>@</code>, return the error <b>Enter a valid email</b> without calling the API.</li>
  <li>Otherwise call <code>placeOrder([{ id: 8, qty }])</code>. If it rejects, return its error message (for example <b>Payment declined</b>).</li>
  </ul></li>
<li>Errors appear in <code>&lt;p role="alert"&gt;</code> and the form stays.</li>
<li>On success, the form is replaced by <code>&lt;p role="status"&gt;Order #<i>orderId</i> confirmed: <i>formatPrice(total)</i>&lt;/p&gt;</code>, for example <b>Order #2001 confirmed: $297.00</b>.</li>
</ul>`,
  hint: [
    "Keep the quantity in state (a controlled select) for the live total; the action can still read it from <code>formData</code>.",
    "The action returns state objects: <code>{ error }</code> or <code>{ order }</code>. Render the success message instead of the form when <code>state.order</code> exists.",
    "<code>SubmitButton</code> must be a separate component for <code>useFormStatus</code> to see the form.",
  ],
  files: {
    "App.jsx": `import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder, formatPrice } from "shopverse";

export function SubmitButton({ children, pendingText }) {
  return <button className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white">{children}</button>;
}

export default function App() {
  return (
    <main className="mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-bold">Checkout</h1>
      <p>AirBuds Wireless</p>
      <form className="space-y-3">
        <SubmitButton pendingText="Processing...">Pay now</SubmitButton>
      </form>
    </main>
  );
}
`,
  },
  tests: `
async function pay({ qty, email }) {
  if (qty) await user.selectOptions(screen.getByLabelText("Quantity"), String(qty));
  if (email) await user.type(screen.getByLabelText("Email"), email);
  await user.click(screen.getByRole("button", { name: "Pay now" }));
}
test("sets the page title", async () => {
  render(<App />);
  await waitFor(() => expect(document.title).toBe("Checkout | ShopVerse"));
});
test("the total follows the quantity", async () => {
  render(<App />);
  expect(screen.getByText("Total: $99.00")).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText("Quantity"), "2");
  expect(screen.getByText("Total: $198.00")).toBeInTheDocument();
});
test("rejects an email without @ and doesn't call the API", async () => {
  render(<App />);
  await pay({ email: "aarav.example.com" });
  expect(await screen.findByRole("alert")).toHaveTextContent("Enter a valid email");
  expect(api.calls("placeOrder")).toHaveLength(0);
  expect(screen.getByRole("button", { name: "Pay now" })).toBeInTheDocument();
});
test("shows Processing... while paying", async () => {
  api.setDelay(250);
  render(<App />);
  await pay({ email: "aarav@example.com" });
  expect(await screen.findByRole("button", { name: "Processing..." })).toBeDisabled();
  await screen.findByRole("status");
});
test("confirms the order with its total", async () => {
  render(<App />);
  await pay({ qty: 3, email: "aarav@example.com" });
  expect(await screen.findByRole("status")).toHaveTextContent(/^Order #\\d+ confirmed: \\$297\\.00$/);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 8, qty: 3 }]);
  expect(screen.queryByRole("button", { name: "Pay now" })).toBeNull();
});
test("shows the API's error and keeps the form", async () => {
  api.failNext("Payment declined");
  render(<App />);
  await pay({ email: "aarav@example.com" });
  expect(await screen.findByRole("alert")).toHaveTextContent("Payment declined");
  expect(screen.getByRole("button", { name: "Pay now" })).toBeInTheDocument();
  expect(screen.queryByRole("status")).toBeNull();
});
test("SubmitButton reflects its form's status", async () => {
  render(<form action={async () => { await sleep(200); }}><mod.SubmitButton pendingText="Wait">Go</mod.SubmitButton></form>);
  await user.click(screen.getByRole("button", { name: "Go" }));
  expect(await screen.findByRole("button", { name: "Wait" })).toBeDisabled();
  expect(await screen.findByRole("button", { name: "Go" })).toBeEnabled();
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder, formatPrice } from "shopverse";

const PRICE = 99;

export function SubmitButton({ children, pendingText }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50">
      {pending ? pendingText : children}
    </button>
  );
}

async function checkout(prev, formData) {
  const email = String(formData.get("email") || "");
  const qty = Number(formData.get("qty"));
  if (!email.includes("@")) return { error: "Enter a valid email" };
  try {
    const order = await placeOrder([{ id: 8, qty }]);
    return { order };
  } catch (e) {
    return { error: e.message };
  }
}

export default function App() {
  const [qty, setQty] = useState(1);
  const [state, formAction] = useActionState(checkout, {});

  return (
    <main className="mx-auto max-w-sm space-y-4 p-6">
      <title>Checkout | ShopVerse</title>
      <h1 className="text-xl font-bold">Checkout</h1>
      <p>AirBuds Wireless</p>
      {state.order ? (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">
          Order #{state.order.orderId} confirmed: {formatPrice(state.order.total)}
        </p>
      ) : (
        <form action={formAction} className="space-y-3">
          <label className="block text-sm font-medium">
            Quantity
            <select name="qty" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mt-1 block w-full rounded-lg border px-3 py-2">
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Email
            <input name="email" className="mt-1 block w-full rounded-lg border px-3 py-2" />
          </label>
          <p className="font-semibold">Total: {formatPrice(PRICE * qty)}</p>
          {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
          <SubmitButton pendingText="Processing...">Pay now</SubmitButton>
        </form>
      )}
    </main>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder, formatPrice } from "shopverse";

const PRICE = 99;
type Order = { orderId: number; total: number };
type State = { order?: Order; error?: string };

export function SubmitButton({ children, pendingText }: { children: React.ReactNode; pendingText: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50">
      {pending ? pendingText : children}
    </button>
  );
}

async function checkout(prev: State, formData: FormData): Promise<State> {
  const email = String(formData.get("email") || "");
  const qty = Number(formData.get("qty"));
  if (!email.includes("@")) return { error: "Enter a valid email" };
  try {
    const order: Order = await placeOrder([{ id: 8, qty }]);
    return { order };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export default function App() {
  const [qty, setQty] = useState(1);
  const [state, formAction] = useActionState<State, FormData>(checkout, {});

  return (
    <main className="mx-auto max-w-sm space-y-4 p-6">
      <title>Checkout | ShopVerse</title>
      <h1 className="text-xl font-bold">Checkout</h1>
      <p>AirBuds Wireless</p>
      {state.order ? (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">
          Order #{state.order.orderId} confirmed: {formatPrice(state.order.total)}
        </p>
      ) : (
        <form action={formAction} className="space-y-3">
          <label className="block text-sm font-medium">
            Quantity
            <select name="qty" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mt-1 block w-full rounded-lg border px-3 py-2">
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Email
            <input name="email" className="mt-1 block w-full rounded-lg border px-3 py-2" />
          </label>
          <p className="font-semibold">Total: {formatPrice(PRICE * qty)}</p>
          {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
          <SubmitButton pendingText="Processing...">Pay now</SubmitButton>
        </form>
      )}
    </main>
  );
}
`,
      },
      note: "Validation, the API call and error handling all live in one plain async function that returns state. The component only renders whatever state it gets. That same function could become a Server Action in a framework.",
    },
  ],
  explain:
    "This is the shape of most forms in modern React: an action that validates and calls the server, <code>useActionState</code> for the result, <code>useFormStatus</code> for buttons, and optimistic updates where waiting would feel slow.",
};
