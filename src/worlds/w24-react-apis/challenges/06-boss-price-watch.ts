import type { Challenge } from "../../types";

const solution = `import { Activity, useEffect, useEffectEvent, useId, useState, useSyncExternalStore } from "react";
import { formatPrice } from "shopverse";
import { priceFeed } from "./priceFeed";

export function usePrice(id) {
  return useSyncExternalStore(priceFeed.subscribe, () => priceFeed.getPrice(id));
}

export function PriceWatch({ productId, name, onAlert }) {
  const id = useId();
  const price = usePrice(productId);
  const [target, setTarget] = useState("");

  // Reacts to the price; only reads the target and onAlert
  const checkPrice = useEffectEvent((current) => {
    if (target !== "" && current < Number(target)) onAlert({ name, price: current });
  });
  useEffect(() => {
    checkPrice(price);
  }, [price]);

  return (
    <section className="space-y-1 rounded-lg border border-slate-200 p-3">
      <h2 className="font-semibold">{name}: {formatPrice(price)}</h2>
      <label htmlFor={id} className="mr-2 text-sm">Alert me below</label>
      <input id={id} type="number" value={target} onChange={(e) => setTarget(e.target.value)} className="w-24 rounded border border-slate-300 px-2" />
    </section>
  );
}

export default function App() {
  const [tab, setTab] = useState("Watch");
  const [alerts, setAlerts] = useState([]);
  const addAlert = (alert) => setAlerts((list) => [...list, alert]);
  return (
    <div className="space-y-4 p-4">
      <button aria-pressed={tab === "Watch"} onClick={() => setTab("Watch")} className="mr-2 rounded border px-3 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white">
        Watch
      </button>
      <button aria-pressed={tab === "Alerts"} onClick={() => setTab("Alerts")} className="rounded border px-3 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white">
        Alerts
      </button>
      <Activity mode={tab === "Watch" ? "visible" : "hidden"}>
        <div className="space-y-3">
          <PriceWatch productId={1} name="Nova X1" onAlert={addAlert} />
          <PriceWatch productId={7} name="BassPro" onAlert={addAlert} />
        </div>
      </Activity>
      {tab === "Alerts" && (
        <ul aria-label="Alerts">
          {alerts.map((a, i) => <li key={i}>{a.name} dropped to {formatPrice(a.price)}</li>)}
        </ul>
      )}
      <button onClick={() => priceFeed.setPrice(1, priceFeed.getPrice(1) - 50)} className="rounded bg-slate-200 px-3 py-1">
        Simulate a price drop
      </button>
    </div>
  );
}
`;

export const challenge: Challenge = {
  id: "w24-06",
  title: "Boss: price watch",
  difficulty: 4,
  prompt: `<p>Shoppers want an alert when a price drops. <code>priceFeed.js</code> is a live feed outside React: <code>subscribe(callback)</code>, <code>getPrice(id)</code>, <code>setPrice(id, price)</code>. Build three exports in <code>App.jsx</code>:</p>
<ol>
<li><code>usePrice(id)</code>: the live price of a product.</li>
<li><code>PriceWatch({ productId, name, onAlert })</code>: a level 2 heading <b><i>name</i>: <i>price</i></b> (with <code>formatPrice</code>) and a number input labelled <b>Alert me below</b>. When the <b>price changes</b> to less than the target, it calls <code>onAlert({ name, price })</code>. Typing a target alone never alerts, and an empty target means no alerts.</li>
<li><code>App</code>: toggle buttons <b>Watch</b> and <b>Alerts</b> (<code>aria-pressed</code>). <b>Watch</b> shows a <code>PriceWatch</code> for product 1, <b>Nova X1</b>, and product 7, <b>BassPro</b>. <b>Alerts</b> lists <b><i>name</i> dropped to <i>price</i></b> for each alert. The targets survive switching tabs.</li>
</ol>`,
  hint: [
    "World 24's tools, one each: <code>useSyncExternalStore</code> for the price, <code>useId</code> for the label, <code>useEffectEvent</code> for the alert, <code>&lt;Activity&gt;</code> for the tabs.",
    "The effect depends on <code>[price]</code> and calls an Effect Event that reads the latest <code>target</code> and <code>onAlert</code>.",
    "Keep the alerts in <code>App</code>'s state and add with an updater: <code>setAlerts((list) =&gt; [...list, alert])</code>.",
  ],
  files: {
    "App.jsx": `import { formatPrice } from "shopverse";
import { priceFeed } from "./priceFeed";

export function usePrice(id) {
  return priceFeed.getPrice(id); // TODO: follow the feed
}

export function PriceWatch({ productId, name, onAlert }) {
  const price = usePrice(productId);
  return (
    <section>
      <h2 className="font-semibold">{name}: {formatPrice(price)}</h2>
      {/* TODO: the target, and the alert when the price drops below it */}
    </section>
  );
}

export default function App() {
  // TODO: Watch and Alerts
  return (
    <div className="space-y-4 p-4">
      <PriceWatch productId={1} name="Nova X1" onAlert={() => {}} />
      <button onClick={() => priceFeed.setPrice(1, priceFeed.getPrice(1) - 50)} className="rounded bg-slate-200 px-3 py-1">
        Simulate a price drop
      </button>
    </div>
  );
}
`,
    "priceFeed.js": `// Live prices from outside React
const initial = { 1: 699, 7: 149 };
let prices = { ...initial };
const listeners = new Set();
const notify = () => listeners.forEach((l) => l());

export const priceFeed = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getPrice: (id) => prices[id],
  setPrice(id, price) {
    prices = { ...prices, [id]: price };
    notify();
  },
  reset() {
    prices = { ...initial };
    notify();
  },
};
`,
  },
  entry: "App.jsx",
  tests: `
import { PriceWatch } from "./App";
import { priceFeed } from "./priceFeed";
const target = () => screen.getByRole("spinbutton", { name: "Alert me below" });
test("PriceWatch follows the live price", () => {
  priceFeed.reset();
  render(<PriceWatch productId={1} name="Nova X1" onAlert={() => {}} />);
  expect(screen.getByRole("heading", { level: 2, name: "Nova X1: $699.00" })).toBeInTheDocument();
  act(() => priceFeed.setPrice(1, 650));
  expect(screen.getByRole("heading", { name: "Nova X1: $650.00" })).toBeInTheDocument();
});
test("alerts when the price drops below the target, not when the target changes", async () => {
  priceFeed.reset();
  const onAlert = fn();
  render(<PriceWatch productId={1} name="Nova X1" onAlert={onAlert} />);
  act(() => priceFeed.setPrice(1, 690));
  await user.type(target(), "700");
  expect(onAlert).not.toHaveBeenCalled();
  act(() => priceFeed.setPrice(1, 680));
  expect(onAlert).toHaveBeenCalledTimes(1);
  expect(onAlert).toHaveBeenCalledWith({ name: "Nova X1", price: 680 });
  act(() => priceFeed.setPrice(1, 720));
  await user.clear(target());
  act(() => priceFeed.setPrice(1, 10));
  expect(onAlert).toHaveBeenCalledTimes(1);
});
test("each watch has its own target, and alerts are listed", async () => {
  priceFeed.reset();
  render(<App />);
  const [nova, bass] = screen.getAllByLabelText("Alert me below");
  await user.type(nova, "600");
  await user.type(bass, "140");
  act(() => priceFeed.setPrice(1, 620));
  act(() => priceFeed.setPrice(7, 120));
  act(() => priceFeed.setPrice(1, 580));
  await user.click(screen.getByRole("button", { name: "Alerts" }));
  expect(screen.getByRole("button", { name: "Alerts" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.queryByRole("spinbutton")).toBeNull();
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["BassPro dropped to $120.00", "Nova X1 dropped to $580.00"]);
});
test("targets survive a visit to Alerts", async () => {
  priceFeed.reset();
  render(<App />);
  await user.type(screen.getAllByLabelText("Alert me below")[0], "500");
  await user.click(screen.getByRole("button", { name: "Alerts" }));
  await user.click(screen.getByRole("button", { name: "Watch" }));
  expect(screen.getAllByRole("spinbutton")[0]).toHaveValue(500);
});`,
  solutions: [
    {
      label: "one tool per problem",
      files: { "App.jsx": solution },
      note: "While <b>Alerts</b> is open the watches are hidden, so their effects are off and a drop is noticed when the tab is opened again. If alerts must arrive at any time, move the check out of the hidden part.",
    },
  ],
  traps: [
    {
      label: "the target as a dependency",
      files: { "App.jsx": solution.replace("}, [price]);", "}, [price, target]);") },
    },
    {
      label: "tabs that forget",
      files: { "App.jsx": solution.replace(`<Activity mode={tab === "Watch" ? "visible" : "hidden"}>`, `{tab === "Watch" && (`).replace("</Activity>", ")}") },
    },
  ],
};
