import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w12-06",
  title: "A SubmitButton with useFormStatus",
  difficulty: 3,
  prompt: `<p>Export a reusable <code>SubmitButton({ children, pendingText })</code> that uses <code>useFormStatus</code> (from <code>react-dom</code>): while the form around it is submitting it is disabled and shows <code>pendingText</code>; otherwise it shows <code>children</code>.</p>
<p>Use it in <code>App</code>'s quick-order form for <b>AirBuds Wireless</b> (product id <b>8</b>):</p>
<ul>
<li>A select labelled <b>Quantity</b> (<code>name="qty"</code>) with options 1, 2 and 3.</li>
<li><code>&lt;SubmitButton pendingText="Placing order..."&gt;Place order&lt;/SubmitButton&gt;</code></li>
<li>The form's action calls <code>placeOrder([{ id: 8, qty }])</code> with <code>qty</code> as a number, then shows <code>&lt;p role="status"&gt;Order #<i>orderId</i> placed&lt;/p&gt;</code>.</li>
</ul>`,
  hint: [
    "<code>const { pending } = useFormStatus();</code> must be inside the button component, not in App.",
    'In the action: <code>const qty = Number(formData.get("qty"));</code>',
  ],
  files: {
    "App.jsx": `import { useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder } from "shopverse";

export function SubmitButton({ children, pendingText }) {
  return <button className="rounded-lg bg-blue-600 px-4 py-2 text-white">{children}</button>;
}

export default function App() {
  return (
    <form className="max-w-xs space-y-3 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <SubmitButton pendingText="Placing order...">Place order</SubmitButton>
    </form>
  );
}
`,
  },
  tests: `
test("SubmitButton shows pendingText and is disabled while its form submits", async () => {
  render(
    <form action={async () => { await sleep(250); }}>
      <mod.SubmitButton pendingText="Saving...">Save</mod.SubmitButton>
    </form>
  );
  await user.click(screen.getByRole("button", { name: "Save" }));
  const btn = await screen.findByRole("button", { name: "Saving..." });
  expect(btn).toBeDisabled();
  expect(await screen.findByRole("button", { name: "Save" })).toBeEnabled();
});
test("App places the order with the chosen quantity", async () => {
  render(<App />);
  await user.selectOptions(screen.getByLabelText("Quantity"), "2");
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(await screen.findByRole("status")).toHaveTextContent(/^Order #\\d+ placed$/);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 8, qty: 2 }]);
});
test("App shows Placing order... while pending", async () => {
  api.setDelay(250);
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(await screen.findByRole("button", { name: "Placing order..." })).toBeDisabled();
  await screen.findByRole("status");
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder } from "shopverse";

export function SubmitButton({ children, pendingText }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
      {pending ? pendingText : children}
    </button>
  );
}

export default function App() {
  const [order, setOrder] = useState(null);

  async function quickOrder(formData) {
    const qty = Number(formData.get("qty"));
    const result = await placeOrder([{ id: 8, qty }]);
    setOrder(result);
  }

  return (
    <form action={quickOrder} className="max-w-xs space-y-3 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <label className="block text-sm font-medium">
        Quantity
        <select name="qty" className="mt-1 block rounded-lg border px-3 py-2">
          <option>1</option>
          <option>2</option>
          <option>3</option>
        </select>
      </label>
      <SubmitButton pendingText="Placing order...">Place order</SubmitButton>
      {order && <p role="status" className="text-green-700">Order #{order.orderId} placed</p>}
    </form>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder } from "shopverse";

type SubmitButtonProps = { children: React.ReactNode; pendingText: string };

export function SubmitButton({ children, pendingText }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
      {pending ? pendingText : children}
    </button>
  );
}

export default function App() {
  const [order, setOrder] = useState<{ orderId: number; total: number } | null>(null);

  async function quickOrder(formData: FormData) {
    const qty = Number(formData.get("qty"));
    const result = await placeOrder([{ id: 8, qty }]);
    setOrder(result);
  }

  return (
    <form action={quickOrder} className="max-w-xs space-y-3 p-6">
      <h1 className="font-semibold">AirBuds Wireless</h1>
      <label className="block text-sm font-medium">
        Quantity
        <select name="qty" className="mt-1 block rounded-lg border px-3 py-2">
          <option>1</option>
          <option>2</option>
          <option>3</option>
        </select>
      </label>
      <SubmitButton pendingText="Placing order...">Place order</SubmitButton>
      {order && <p role="status" className="text-green-700">Order #{order.orderId} placed</p>}
    </form>
  );
}
`,
      },
      note: "<code>SubmitButton</code> needs no props about loading: it asks the form it sits in. Drop it into any form with an action and it just works. Form values are always strings, hence <code>Number(…)</code>.",
    },
  ],
  traps: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { useFormStatus } from "react-dom";
import { placeOrder } from "shopverse";
export function SubmitButton({ children, pendingText, pending }) {
  return <button disabled={pending}>{pending ? pendingText : children}</button>;
}
export default function App() {
  const [order, setOrder] = useState(null);
  const { pending } = useFormStatus();
  async function quickOrder(formData) {
    setOrder(await placeOrder([{ id: 8, qty: Number(formData.get("qty")) }]));
  }
  return (
    <form action={quickOrder}>
      <label>Quantity<select name="qty"><option>1</option><option>2</option><option>3</option></select></label>
      <SubmitButton pending={pending} pendingText="Placing order...">Place order</SubmitButton>
      {order && <p role="status">Order #{order.orderId} placed</p>}
    </form>
  );
}
`,
      },
    },
  ],
};
