import type { Challenge } from "../../types";

export const challenge: Challenge = {
  id: "w31-12",
  title: "Checkout flow on one page",
  difficulty: 3,
  companies: ["Intuit"],
  prompt: `<p>Build a checkout in three steps on one page, without changing the URL. <code>fetchProducts()</code> in <code>api.js</code> returns <code>{ id, name, price, discount }</code>: the price in cents, the discount in percent.</p>
<ul>
<li>Headings <b>1. Products</b>, <b>2. Address</b>, <b>3. Review</b>; one step is visible at a time. <b>Continue</b> and <b>Back</b> move between them, and nothing typed or chosen is lost.</li>
<li>Step 1: <b>Loading products...</b>, then one <code>&lt;li&gt;</code> per product with name, the discounted price (<b>$90.00</b>), the old one in a <code>&lt;s&gt;</code> if there is a discount, and a number box labelled <b>Quantity of</b> + name (0 to 9). Continue is disabled while nothing is chosen.</li>
<li>Step 2: <b>Full name</b>, <b>Street</b>, <b>City</b>. All are required: Continue shows <b>Please fill in every field</b> otherwise.</li>
<li>Step 3: one <code>&lt;li&gt;</code> per chosen product (<b>2 × Chair</b> and the line total), the address, <b>You save $20.00</b> (only if it is more than 0) and <b>Total: $180.00</b>.</li>
<li>Round the discounted price of one piece to whole cents. The products are fetched only once.</li>
</ul>`,
  hint: [`All data lives in the parent of the steps. A step that is not visible can then be unmounted without losing anything.`],
  files: {
    "App.jsx": `import { fetchProducts } from "./api";

export default function App() {
  // TODO
  return <h1>1. Products</h1>;
}
`,
    "api.js": `const PRODUCTS = [
  { id: "chair", name: "Chair", price: 10000, discount: 10 },
  { id: "lamp", name: "Lamp", price: 3999, discount: 15 },
  { id: "rug", name: "Rug", price: 12000, discount: 0 },
];
const CODES = { WELCOME5: 500, HUGE: 9999999 };

// The pretend server. Tests change these settings.
export const server = { delay: 300, calls: 0 };

export async function fetchProducts() {
  server.calls++;
  await new Promise((resolve) => setTimeout(resolve, server.delay));
  return PRODUCTS;
}

/** The value of a voucher in cents, or null if the code is unknown. */
export async function checkVoucher(code) {
  await new Promise((resolve) => setTimeout(resolve, server.delay));
  return CODES[code] ?? null;
}
`,
  },
  tests: `
import { server } from "./api";
const press = (name) => user.click(screen.getByRole("button", { name }));
const quantity = (name) => screen.getByLabelText("Quantity of " + name);
const start = async () => { Object.assign(server, { delay: 10, calls: 0 }); render(<App />); await screen.findByText("Chair"); };
const set = (name, n) => fireEvent.change(quantity(name), { target: { value: String(n) } });
const address = async () => { for (const [l, v] of [["Full name", "Ana Ruiz"], ["Street", "1 Hill Road"], ["City", "Lisbon"]]) await user.type(screen.getByLabelText(l), v); };
test("shows discounted prices", async () => {
  Object.assign(server, { delay: 30, calls: 0 });
  render(<App />);
  expect(screen.getByText("Loading products...")).toBeInTheDocument();
  await screen.findByText("Chair");
  const [chair, lamp, rug] = screen.getAllByRole("listitem");
  expect(chair).toHaveTextContent("$90.00");
  expect(chair.querySelector("s")).toHaveTextContent("$100.00");
  expect(lamp).toHaveTextContent("$33.99");
  expect(rug.querySelector("s")).toBeNull();
  expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
});
test("nothing is lost between the steps", async () => {
  await start();
  set("Chair", 2);
  await press("Continue");
  expect(screen.getByRole("heading", { name: "2. Address" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "1. Products" })).toBeNull();
  await user.type(screen.getByLabelText("City"), "Porto");
  await press("Back");
  expect(quantity("Chair")).toHaveValue(2);
  await press("Continue");
  expect(screen.getByLabelText("City")).toHaveValue("Porto");
  expect(server.calls).toBe(1);
});
test("the address is checked", async () => {
  await start();
  set("Rug", 1);
  await press("Continue");
  await press("Continue");
  expect(screen.getByText("Please fill in every field")).toBeInTheDocument();
  await address();
  await press("Continue");
  expect(screen.getByRole("heading", { name: "3. Review" })).toBeInTheDocument();
});
test("the review adds up", async () => {
  await start();
  set("Chair", 2);
  set("Lamp", 3);
  await press("Continue");
  await address();
  await press("Continue");
  const lines = screen.getAllByRole("listitem").map((l) => l.textContent);
  expect(lines).toHaveLength(2);
  expect(lines[0]).toMatch(/2 × Chair.*\\$180\\.00/);
  expect(lines[1]).toMatch(/3 × Lamp.*\\$101\\.97/);
  expect(screen.getByText("Total: $281.97")).toBeInTheDocument();
  expect(screen.getByText("You save $38.00")).toBeInTheDocument();
  expect(screen.getByText(/1 Hill Road/)).toBeInTheDocument();
});`,
  followUps: [
    {
      title: "A voucher",
      prompt: `<p>In step 3 add a box labelled <b>Voucher</b> and a button <b>Apply</b>. <code>checkVoucher(code)</code> returns its value in cents, or <code>null</code>: then show <b>Unknown voucher</b>. The value is subtracted from the total, which never goes below $0.00, and counts as saved. The voucher stays when you go back and forth.</p>`,
      tests: `
const toReview = async () => { await start(); set("Chair", 1); await press("Continue"); await address(); await press("Continue"); };
const apply = async (code) => { const box = screen.getByLabelText("Voucher"); await user.clear(box); await user.type(box, code); await press("Apply"); };
test("a voucher lowers the total and stays", async () => {
  await toReview();
  await apply("NOPE");
  expect(await screen.findByText("Unknown voucher")).toBeInTheDocument();
  expect(screen.getByText("Total: $90.00")).toBeInTheDocument();
  await apply("WELCOME5");
  expect(await screen.findByText("Total: $85.00")).toBeInTheDocument();
  expect(screen.getByText("You save $15.00")).toBeInTheDocument();
  expect(screen.queryByText("Unknown voucher")).toBeNull();
  await press("Back");
  await press("Continue");
  expect(screen.getByText("Total: $85.00")).toBeInTheDocument();
});
test("the total never goes below zero", async () => {
  await toReview();
  await apply("HUGE");
  expect(await screen.findByText("Total: $0.00")).toBeInTheDocument();
  expect(screen.getByText("You save $100.00")).toBeInTheDocument();
});`,
    },
  ],
  solutions: [
    {
      label: "the parent owns everything",
      files: {
        "prices.js": `export const money = (cents) => \`$\${(cents / 100).toFixed(2)}\`;

export const priceOf = (product) => Math.round((product.price * (100 - product.discount)) / 100);

export function totals(lines, voucher) {
  const full = lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  const reduced = lines.reduce((sum, { product, quantity }) => sum + priceOf(product) * quantity, 0);
  const total = Math.max(0, reduced - voucher);
  return { total, saved: full - total };
}
`,
        "App.jsx": `import { useEffect, useState } from "react";
import { checkVoucher, fetchProducts } from "./api";
import { money, priceOf, totals } from "./prices";

const TITLES = ["1. Products", "2. Address", "3. Review"];
const FIELDS = { name: "Full name", street: "Street", city: "City" };

function Products({ products, quantities, onChange }) {
  if (!products) return <p>Loading products...</p>;
  return (
    <ul className="space-y-3">
      {products.map((product) => (
        <li key={product.id} className="flex items-center gap-4">
          <span className="flex-1">{product.name}</span>
          <span>
            {product.discount > 0 && <s className="text-slate-400">{money(product.price)}</s>} {money(priceOf(product))}
          </span>
          <input
            type="number"
            min={0}
            max={9}
            aria-label={\`Quantity of \${product.name}\`}
            value={quantities[product.id] ?? 0}
            onChange={(e) => onChange({ ...quantities, [product.id]: Math.min(9, Math.max(0, Math.trunc(Number(e.target.value)))) })}
            className="w-16 rounded border px-2"
          />
        </li>
      ))}
    </ul>
  );
}

function Address({ address, onChange, error }) {
  return (
    <div className="space-y-3">
      {Object.entries(FIELDS).map(([field, label]) => (
        <label key={field} className="block">
          {label}
          <input
            value={address[field]}
            onChange={(e) => onChange({ ...address, [field]: e.target.value })}
            className="block w-full rounded border px-3 py-1"
          />
        </label>
      ))}
      {error && <p role="alert">Please fill in every field</p>}
    </div>
  );
}

function Review({ lines, address, voucher, onVoucher }) {
  const [code, setCode] = useState("");
  const [unknown, setUnknown] = useState(false);
  const { total, saved } = totals(lines, voucher);

  async function apply(e) {
    e.preventDefault();
    const value = await checkVoucher(code.trim());
    setUnknown(value === null);
    if (value !== null) onVoucher(value);
  }

  return (
    <div className="space-y-3">
      <ul>
        {lines.map(({ product, quantity }) => (
          <li key={product.id} className="flex justify-between">
            <span>{\`\${quantity} × \${product.name}\`}</span> <span>{money(priceOf(product) * quantity)}</span>
          </li>
        ))}
      </ul>
      <address>{Object.values(address).join(", ")}</address>
      <form onSubmit={apply} className="flex gap-2">
        <input aria-label="Voucher" value={code} onChange={(e) => setCode(e.target.value)} className="rounded border px-2" />
        <button>Apply</button>
      </form>
      {unknown && <p role="alert">Unknown voucher</p>}
      {saved > 0 && <p className="text-green-700">You save {money(saved)}</p>}
      <p className="font-bold">Total: {money(total)}</p>
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [products, setProducts] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [address, setAddress] = useState({ name: "", street: "", city: "" });
  const [voucher, setVoucher] = useState(0); // in cents
  const [error, setError] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetchProducts().then((loaded) => !ignore && setProducts(loaded));
    return () => {
      ignore = true;
    };
  }, []);

  const lines = (products ?? []).filter((p) => quantities[p.id] > 0).map((product) => ({ product, quantity: quantities[product.id] }));

  function next() {
    const incomplete = step === 1 && Object.values(address).some((value) => !value.trim());
    setError(incomplete);
    if (!incomplete) setStep(step + 1);
  }

  return (
    <main className="mx-auto max-w-md space-y-5 p-6">
      <h1 className="text-xl font-bold">{TITLES[step]}</h1>
      {step === 0 && <Products products={products} quantities={quantities} onChange={setQuantities} />}
      {step === 1 && <Address address={address} onChange={setAddress} error={error} />}
      {step === 2 && <Review lines={lines} address={address} voucher={voucher} onVoucher={setVoucher} />}
      <div className="flex gap-2">
        {step > 0 && <button onClick={() => setStep(step - 1)}>Back</button>}
        {step < 2 && (
          <button disabled={lines.length === 0} onClick={next} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
            Continue
          </button>
        )}
      </div>
    </main>
  );
}
`,
      },
    },
  ],
  traps: [
    {
      label: "the discount is rounded at the end",
      files: {
        "App.jsx": `import { useEffect, useState } from "react";
import { fetchProducts } from "./api";
const m = (c) => "$" + (c / 100).toFixed(2);
export default function App() {
  const [s, setS] = useState(0), [p, setP] = useState(null), [q, setQ] = useState({}), [a, setA] = useState({ "Full name": "", Street: "", City: "" }), [e, setE] = useState(false);
  useEffect(() => { fetchProducts().then(setP); }, []);
  if (!p) return "Loading products...";
  const l = p.filter((x) => q[x.id] > 0), pr = (x) => (x.price * (100 - x.discount)) / 100;
  const full = l.reduce((t, x) => t + x.price * q[x.id], 0), tot = l.reduce((t, x) => t + pr(x) * q[x.id], 0);
  return (<><h1>{["1. Products", "2. Address", "3. Review"][s]}</h1>{s === 0 && <ul>{p.map((x) => <li key={x.id}><span>{x.name}</span>{x.discount > 0 && <s>{m(x.price)}</s>}{m(pr(x))}<input type="number" aria-label={"Quantity of " + x.name} value={q[x.id] || 0} onChange={(v) => setQ({ ...q, [x.id]: +v.target.value })} /></li>)}</ul>}{s === 1 && Object.keys(a).map((k) => <label key={k}>{k}<input value={a[k]} onChange={(v) => setA({ ...a, [k]: v.target.value })} /></label>)}{e && "Please fill in every field"}{s === 2 && <><ul>{l.map((x) => <li key={x.id}>{q[x.id]} × {x.name} {m(pr(x) * q[x.id])}</li>)}</ul><p>{a.Street}</p><p>You save {m(full - tot)}</p><p>Total: {m(tot)}</p></>}{s > 0 && <button onClick={() => setS(s - 1)}>Back</button>}{s < 2 && <button disabled={!l.length} onClick={() => { const bad = s === 1 && Object.values(a).some((v) => !v); setE(bad); if (!bad) setS(s + 1); }}>Continue</button>}</>);
}
`,
      },
    },
  ],
  explain: `<b>What interviewers look for:</b> where the data lives, and money. Rounding each piece and rounding the sum give different totals; ask which one the shop uses.`,
};
