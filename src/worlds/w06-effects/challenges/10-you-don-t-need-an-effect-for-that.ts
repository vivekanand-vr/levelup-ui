import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w6-10",
  title: "You don't need an effect for that",
  difficulty: 2,
  prompt: `<p>This cart sends the order from an effect, and it has a nasty bug: after placing the order, clicking <b>Add one more</b> sends <b>a second order</b>.</p>
<p>Move the logic where it belongs. Clicking <b>Place order</b> calls <code>placeOrder(items)</code> exactly once, then shows <b>Order #2001 confirmed</b> with the returned <code>orderId</code>. Changing the cart afterwards must not place another order. Keep the line <b>AirBuds Wireless x 1</b> and the <b>Add one more</b> button.</p>`,
  hint: [
    "Sending an order is a response to a click, so it belongs in the click handler.",
    "<code>async function handlePlace() { const res = await placeOrder(items); setOrderId(res.orderId); }</code>, and delete the effect and the <code>submitted</code> state.",
  ],
  files: {
    "App.jsx": `import { useEffect, useState } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [items, setItems] = useState([{ id: 8, qty: 1 }]);
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    if (!submitted) return;
    placeOrder(items).then((res) => setOrderId(res.orderId));
  }, [submitted, items]);

  return (
    <div className="p-6 space-y-3">
      <p>AirBuds Wireless x {items[0].qty}</p>
      <button onClick={() => setItems([{ id: 8, qty: items[0].qty + 1 }])} className="rounded border px-3 py-1">
        Add one more
      </button>
      <button onClick={() => setSubmitted(true)} className="ml-2 rounded bg-blue-600 px-4 py-2 text-white">
        Place order
      </button>
      {orderId && <p className="text-green-700">Order #{orderId} confirmed</p>}
    </div>
  );
}
`,
  },
  tests: `
test("Place order sends the cart once and confirms it", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(await screen.findByText(/Order #\\d+ confirmed/)).toBeInTheDocument();
  expect(api.calls("placeOrder")).toHaveLength(1);
  expect(api.calls("placeOrder")[0].args[0]).toEqual([{ id: 8, qty: 1 }]);
});
test("changing the cart afterwards does not send another order", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Place order" }));
  await screen.findByText(/Order #\\d+ confirmed/);
  await user.click(screen.getByRole("button", { name: "Add one more" }));
  expect(screen.getByText("AirBuds Wireless x 2")).toBeInTheDocument();
  await sleep(100);
  expect(api.calls("placeOrder")).toHaveLength(1);
});
test("nothing is sent before clicking", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add one more" }));
  await sleep(60);
  expect(api.calls("placeOrder")).toHaveLength(0);
});`,
  solutions: [
    {
      files: {
        "App.jsx": `import { useState } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [items, setItems] = useState([{ id: 8, qty: 1 }]);
  const [orderId, setOrderId] = useState(null);

  async function handlePlace() {
    const res = await placeOrder(items);
    setOrderId(res.orderId);
  }

  return (
    <div className="p-6 space-y-3">
      <p>AirBuds Wireless x {items[0].qty}</p>
      <button onClick={() => setItems([{ id: 8, qty: items[0].qty + 1 }])} className="rounded border px-3 py-1">
        Add one more
      </button>
      <button onClick={handlePlace} className="ml-2 rounded bg-blue-600 px-4 py-2 text-white">
        Place order
      </button>
      {orderId && <p className="text-green-700">Order #{orderId} confirmed</p>}
    </div>
  );
}
`,
      },
      ts: {
        "App.tsx": `import { useState } from "react";
import { placeOrder } from "shopverse";

type Line = { id: number; qty: number };

export default function App() {
  const [items, setItems] = useState<Line[]>([{ id: 8, qty: 1 }]);
  const [orderId, setOrderId] = useState<number | null>(null);

  async function handlePlace(): Promise<void> {
    const res: { orderId: number; total: number } = await placeOrder(items);
    setOrderId(res.orderId);
  }

  return (
    <div className="p-6 space-y-3">
      <p>AirBuds Wireless x {items[0].qty}</p>
      <button onClick={() => setItems([{ id: 8, qty: items[0].qty + 1 }])} className="rounded border px-3 py-1">
        Add one more
      </button>
      <button onClick={handlePlace} className="ml-2 rounded bg-blue-600 px-4 py-2 text-white">
        Place order
      </button>
      {orderId && <p className="text-green-700">Order #{orderId} confirmed</p>}
    </div>
  );
}
`,
      },
      note: "Event handlers <i>can</i> be async. The order is sent because the user clicked, so the code lives in the click handler: one click, one order.",
    },
    {
      label: "with a sending state",
      files: {
        "App.jsx": `import { useState } from "react";
import { placeOrder } from "shopverse";

export default function App() {
  const [items, setItems] = useState([{ id: 8, qty: 1 }]);
  const [orderId, setOrderId] = useState(null);
  const [sending, setSending] = useState(false);

  function handlePlace() {
    setSending(true);
    placeOrder(items)
      .then((res) => setOrderId(res.orderId))
      .finally(() => setSending(false));
  }

  return (
    <div className="p-6 space-y-3">
      <p>AirBuds Wireless x {items[0].qty}</p>
      <button onClick={() => setItems([{ id: 8, qty: items[0].qty + 1 }])} className="rounded border px-3 py-1">Add one more</button>
      <button onClick={handlePlace} disabled={sending} className="ml-2 rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        Place order
      </button>
      {orderId && <p className="text-green-700">Order #{orderId} confirmed</p>}
    </div>
  );
}
`,
      },
      note: "Disabling the button while the request is in flight also prevents double orders from impatient double-clicks.",
    },
  ],
};
