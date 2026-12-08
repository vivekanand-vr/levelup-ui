import type { Examples } from "../types";

export const examples: Examples = {
  basic: `function Greeting(props) {
  return <p className="text-lg">Hello, {props.name}!</p>;
}

export default function App() {
  return (
    <div className="space-y-1 p-6">
      <Greeting name="Aarav" />
      <Greeting name="Emma" />
      <Greeting name="Liam" />
    </div>
  );
}`,
  defaults: `function Price({ amount, currency = "$" }) {
  return <span className="font-semibold">{currency}{amount.toFixed(2)}</span>;
}

export default function App() {
  return (
    <ul className="space-y-1 p-6">
      <li><Price amount={699} /></li>
      <li><Price amount={49.5} currency="€" /></li>
    </ul>
  );
}`,
  children: `function Card({ title, children }) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 p-5 shadow-sm">
      <h2 className="mb-2 font-semibold">{title}</h2>
      <div className="text-slate-600">{children}</div>
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card title="Free returns">
        <p>Changed your mind? Send it back within <b>30 days</b>.</p>
      </Card>
    </div>
  );
}`,
  callbacks: `function AddButton({ productId, onAdd }) {
  return (
    <button
      onClick={() => onAdd(productId)}
      className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
    >
      Add to cart
    </button>
  );
}

export default function App() {
  function handleAdd(id) {
    console.log("Added product", id);
  }
  return (
    <div className="p-6">
      <AddButton productId={7} onAdd={handleAdd} />
      <p className="mt-2 text-sm text-slate-500">Click, then open the Console tab.</p>
    </div>
  );
}`,
  spread: `function Field({ label, ...rest }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      <input {...rest} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}

export default function App() {
  return (
    <form className="max-w-sm space-y-3 p-6">
      <Field label="Email" type="email" placeholder="you@example.com" />
      <Field label="Quantity" type="number" min={1} defaultValue={1} />
    </form>
  );
}`,
  variants: `const VARIANTS = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  ghost: "bg-transparent text-blue-600 hover:bg-blue-50",
};

function Button({ variant = "primary", children }) {
  return (
    <button className={\`rounded-lg px-4 py-2 font-medium \${VARIANTS[variant]}\`}>
      {children}
    </button>
  );
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Button>Checkout</Button>
      <Button variant="ghost">Keep shopping</Button>
    </div>
  );
}`,
  readonly: `function SalePrice({ product, discount }) {
  // Wrong: product.price = product.price * (1 - discount);
  const salePrice = product.price * (1 - discount); // Right: a new value
  return (
    <p className="p-6">
      <s className="text-slate-400">\${product.price.toFixed(2)}</s>{" "}
      <b className="text-red-600">\${salePrice.toFixed(2)}</b>
    </p>
  );
}

export default function App() {
  return <SalePrice product={{ name: "Air Fryer", price: 129 }} discount={0.2} />;
}`,
  slots: `function Layout({ sidebar, children }) {
  return (
    <div className="grid grid-cols-[160px_1fr] gap-4 p-6">
      <aside className="rounded-lg bg-slate-100 p-3">{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Layout sidebar={<p className="font-medium">Filters</p>}>
      <h1 className="text-xl font-bold">All products</h1>
    </Layout>
  );
}`,
  tsProps: {
    ts: true,
    code: `type BadgeProps = {
  tone?: "info" | "danger";
  children: React.ReactNode;
};

const TONES: Record<"info" | "danger", string> = {
  info: "bg-blue-100 text-blue-700",
  danger: "bg-red-100 text-red-700",
};

function Badge({ tone = "info", children }: BadgeProps) {
  return <span className={\`rounded-full px-2 py-0.5 text-xs \${TONES[tone]}\`}>{children}</span>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Badge>New</Badge>
      <Badge tone="danger">Sold out</Badge>
    </div>
  );
}`,
  },
};
