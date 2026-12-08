RQ.world({
  id: 2,
  title: "Props: Passing Data",
  icon: "component",
  tagline: "Make components reusable: pass data, children and callbacks in, and compose small pieces into bigger ones.",
  keywords: ["props", "{ name }", "defaults", "children", "onAdd", "{...rest}", "variant", "composition"],
  lesson: `
<p>A <code>ProductCard</code> that always shows the same phone isn't much use. <b>Props</b> let the parent decide what a component shows, so one component can render every product in the store.</p>

<h2>1. Props are function arguments</h2>
<div data-example="basic"></div>
<ul>
<li>You pass props like HTML attributes: <code>&lt;Greeting name="Aarav" /&gt;</code>.</li>
<li>React collects them into <b>one object</b> and passes it as the component's first argument: <code>{ name: "Aarav" }</code>.</li>
<li>Strings go in quotes; everything else goes in braces: <code>price={699}</code>, <code>inStock={true}</code>, <code>tags={["new"]}</code>, <code>product={product}</code>.</li>
<li>A prop with no value is <code>true</code>: <code>&lt;Button disabled /&gt;</code>.</li>
</ul>

<h2>2. Destructuring and default values</h2>
<p>Instead of writing <code>props.name</code> everywhere, unpack the object in the parameter list. Defaults work just like in normal JavaScript functions:</p>
<div data-example="defaults"></div>
<div class="tip">A default is used only when the prop is <code>undefined</code> (missing). Passing <code>null</code> or <code>0</code> does <b>not</b> trigger the default.</div>

<h2>3. children: content between the tags</h2>
<p>Whatever you put between a component's opening and closing tags arrives as the special prop <code>children</code>. This is how you build wrappers like cards, modals and layouts.</p>
<div data-example="children"></div>

<h2>4. Passing functions: callbacks</h2>
<p>Props can be functions. The parent passes a function, and the child calls it when something happens. This is how a child tells its parent about events.</p>
<div data-example="callbacks"></div>
<div class="warn"><b>Pass the function, don't call it.</b> <code>onClick={onAdd}</code> or <code>onClick={() =&gt; onAdd(id)}</code> are right. <code>onClick={onAdd(id)}</code> calls <code>onAdd</code> immediately while rendering, and passes its result (usually <code>undefined</code>) as the click handler.</div>
<p>By convention, event props are named <code>onSomething</code> (<code>onAdd</code>, <code>onSelect</code>), and the functions that handle them <code>handleSomething</code>.</p>

<h2>5. Spreading props</h2>
<p>When a component wraps a native element, you can forward all the remaining props to it with the spread syntax. Then callers can use any normal attribute (<code>type</code>, <code>placeholder</code>, <code>disabled</code>, <code>onChange</code>) without you listing each one.</p>
<div data-example="spread"></div>
<p><code>{ label, ...rest }</code> takes <code>label</code> out and puts every other prop in <code>rest</code>; <code>{...rest}</code> then passes them all to the <code>&lt;input&gt;</code>.</p>

<h2>6. Variants: styling from props</h2>
<p>A prop can choose between styles. Map each value to a <b>complete</b> set of Tailwind classes (World 1 explained why the names must be complete):</p>
<div data-example="variants"></div>

<h2>7. Props are read-only</h2>
<p>A component must never change its props. They belong to the parent; changing them breaks React's assumption that the same props give the same output, and leads to bugs that are hard to track. If you need a different value, compute a <b>new</b> one:</p>
<div data-example="readonly"></div>
<p>When a value has to change over time (a counter, a form input), that's <b>state</b>, which arrives in World 4.</p>

<h2>8. Composition</h2>
<p>Big screens are small components put together. Besides <code>children</code>, any prop can hold JSX, which lets a layout have several "slots":</p>
<div data-example="slots"></div>

<h2>9. Passing data down several levels</h2>
<p>Data flows <b>one way</b>: from parents down to children. If a deeply nested component needs a value, every component in between has to pass it along. That's called <b>prop drilling</b>. It's fine for two or three levels; World 8 introduces Context for data many components need.</p>

<div class="info"><code>key</code> (World 3) and <code>ref</code> look like props but are special: React uses <code>key</code> itself, and it is <b>not</b> passed to your component. If the component needs the id too, pass it again as a normal prop.</div>

<div class="ts-note">
<p>Describe the props with a <code>type</code> (or <code>interface</code>) and annotate the destructured parameter:</p>
<p><code>type PriceProps = { amount: number; currency?: string };</code><br><code>function Price({ amount, currency = "$" }: PriceProps)</code></p>
<p>A <code>?</code> marks a prop as optional. Use <code>React.ReactNode</code> for <code>children</code> or any JSX slot, and a function type for callbacks: <code>onAdd: (id: number) =&gt; void</code>.</p>
<p>To accept every attribute of a native element, extend its props: <code>type InputProps = React.ComponentProps&lt;"input"&gt; &amp; { label: string };</code></p>
</div>
<div data-example="tsProps"></div>
`,
  examples: {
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
  },
  challenges: [
    {
      id: "w2-01",
      title: "Greet by name",
      difficulty: 1,
      prompt: `<p>Finish the exported <code>Greeting</code> component: it takes a <code>name</code> prop and renders a paragraph <b>Hello, NAME!</b> (for example <b>Hello, Aarav!</b>).</p>
<p><code>App</code> should render <code>&lt;Greeting name="Aarav" /&gt;</code>.</p>`,
      hint: "<code>function Greeting({ name })</code>, then <code>&lt;p&gt;Hello, {name}!&lt;/p&gt;</code>.",
      files: {
        "App.jsx": `export function Greeting() {
  return <p>Hello, Aarav!</p>;
}

export default function App() {
  return <Greeting />;
}
`,
      },
      tests: `
import { Greeting } from "./App";
test("App greets Aarav", () => {
  render(<App />);
  expect(screen.getByText("Hello, Aarav!")).toBeInTheDocument();
});
test("Greeting uses the name prop", () => {
  render(<Greeting name="Priya" />);
  expect(screen.getByText("Hello, Priya!")).toBeInTheDocument();
});`,
      solutions: [
        {
          label: "destructuring",
          files: { "App.jsx": `export function Greeting({ name }) {\n  return <p>Hello, {name}!</p>;\n}\n\nexport default function App() {\n  return <Greeting name="Aarav" />;\n}\n` },
          ts: { "App.tsx": `type GreetingProps = { name: string };\n\nexport function Greeting({ name }: GreetingProps) {\n  return <p>Hello, {name}!</p>;\n}\n\nexport default function App() {\n  return <Greeting name="Aarav" />;\n}\n` },
        },
        {
          label: "the props object",
          files: { "App.jsx": `export function Greeting(props) {\n  return <p>Hello, {props.name}!</p>;\n}\n\nexport default function App() {\n  return <Greeting name="Aarav" />;\n}\n` },
          note: "Both are the same: destructuring just unpacks the props object. Most codebases destructure because the parameter list then documents which props exist.",
        },
      ],
    },
    {
      id: "w2-02",
      title: "Price with a default currency",
      difficulty: 1,
      prompt: `<p>Write the exported <code>Price</code> component with two props: <code>amount</code> (a number) and <code>currency</code> (default <code>"$"</code>). It renders a <code>&lt;span&gt;</code> with the currency followed by the amount with two decimals.</p>
<ul><li><code>&lt;Price amount={5} /&gt;</code> shows <b>$5.00</b></li><li><code>&lt;Price amount={49.5} currency="€" /&gt;</code> shows <b>€49.50</b></li></ul>`,
      hint: "Defaults go in the destructuring: <code>{ amount, currency = \"$\" }</code>.",
      files: {
        "App.jsx": `export function Price({ amount }) {
  return <span>{amount}</span>;
}

export default function App() {
  return (
    <p className="p-6">
      <Price amount={699} />
    </p>
  );
}
`,
      },
      tests: `
import { Price } from "./App";
test("uses $ when no currency is given", () => {
  render(<Price amount={5} />);
  expect(screen.getByText("$5.00")).toBeInTheDocument();
});
test("uses the given currency", () => {
  render(<Price amount={49.5} currency="€" />);
  expect(screen.getByText("€49.50")).toBeInTheDocument();
});
test("App shows $699.00", () => {
  render(<App />);
  expect(screen.getByText("$699.00")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: { "App.jsx": `export function Price({ amount, currency = "$" }) {\n  return <span>{currency}{amount.toFixed(2)}</span>;\n}\n\nexport default function App() {\n  return (\n    <p className="p-6">\n      <Price amount={699} />\n    </p>\n  );\n}\n` },
          ts: { "App.tsx": `type PriceProps = { amount: number; currency?: string };\n\nexport function Price({ amount, currency = "$" }: PriceProps) {\n  return <span>{currency}{amount.toFixed(2)}</span>;\n}\n\nexport default function App() {\n  return (\n    <p className="p-6">\n      <Price amount={699} />\n    </p>\n  );\n}\n` },
          note: "<code>{currency}{amount.toFixed(2)}</code> renders two text pieces side by side. The test still finds <b>$5.00</b> because both pieces end up in the same span.",
        },
        {
          label: "template string",
          files: { "App.jsx": `export function Price({ amount, currency = "$" }) {\n  return <span>{\`\${currency}\${amount.toFixed(2)}\`}</span>;\n}\n\nexport default function App() {\n  return (\n    <p className="p-6">\n      <Price amount={699} />\n    </p>\n  );\n}\n` },
        },
      ],
      traps: [{ files: { "App.jsx": `export function Price({ amount, currency }) {\n  return <span>{currency}{amount.toFixed(2)}</span>;\n}\nexport default function App() {\n  return <Price amount={699} />;\n}\n` } }],
    },
    {
      id: "w2-03",
      title: "A Card with children",
      difficulty: 2,
      prompt: `<p>Write the exported <code>Card</code> component. It takes a <code>title</code> and <code>children</code> and renders:</p>
<ul>
<li>a <code>&lt;section&gt;</code> with the classes <code>rounded-xl</code>, <code>border</code> and <code>p-5</code></li>
<li>inside it an <code>&lt;h2&gt;</code> with the title, followed by the children</li>
</ul>
<p>Then use it in <code>App</code>: a card titled <b>Free returns</b> containing the paragraph <b>Send it back within 30 days.</b></p>`,
      hint: "<code>function Card({ title, children })</code>, then put <code>{children}</code> after the heading.",
      files: {
        "App.jsx": `export function Card({ title }) {
  return (
    <section>
      <h2>{title}</h2>
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card title="Free returns" />
    </div>
  );
}
`,
      },
      tests: `
import { Card } from "./App";
test("App shows the Free returns card with its text", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 2, name: "Free returns" })).toBeInTheDocument();
  expect(screen.getByText("Send it back within 30 days.")).toBeInTheDocument();
});
test("Card renders any children inside the section", () => {
  const { container } = render(<Card title="Gift wrap"><button>Add gift wrap</button><p>Only $2</p></Card>);
  const section = container.querySelector("section");
  expect(within(section).getByRole("button", { name: "Add gift wrap" })).toBeInTheDocument();
  expect(within(section).getByText("Only $2")).toBeInTheDocument();
});
test("the heading comes before the children", () => {
  render(<Card title="Gift wrap"><p>Only $2</p></Card>);
  const h = screen.getByRole("heading", { name: "Gift wrap" });
  const p = screen.getByText("Only $2");
  expect(h.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
test("the section is styled as a card", () => {
  const { container } = render(<Card title="x">y</Card>);
  expect(container.querySelector("section")).toHaveClass("rounded-xl", "border", "p-5");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export function Card({ title, children }) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 p-5">
      <h2 className="mb-2 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card title="Free returns">
        <p>Send it back within 30 days.</p>
      </Card>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `type CardProps = { title: string; children: React.ReactNode };

export function Card({ title, children }: CardProps) {
  return (
    <section className="max-w-sm rounded-xl border border-slate-200 p-5">
      <h2 className="mb-2 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <div className="p-6">
      <Card title="Free returns">
        <p>Send it back within 30 days.</p>
      </Card>
    </div>
  );
}
`,
          },
          note: "<code>React.ReactNode</code> is the type for anything React can render: elements, strings, numbers, arrays, <code>null</code>.",
        },
      ],
    },
    {
      id: "w2-04",
      title: "Tell the parent: callback props",
      difficulty: 2,
      prompt: `<p>Finish the exported <code>AddButton</code>. It takes <code>productId</code> and <code>onAdd</code>. It renders a button <b>Add to cart</b> that calls <code>onAdd(productId)</code> when clicked, and only then.</p>
<p>In <code>App</code>, keep the <code>handleAdd</code> function and pass it to <code>&lt;AddButton productId={7} … /&gt;</code>.</p>`,
      hint: ["Wrap the call in an arrow function: <code>onClick={() =&gt; onAdd(productId)}</code>.", "Without the arrow, <code>onAdd(productId)</code> runs during rendering."],
      files: {
        "App.jsx": `export function AddButton({ productId, onAdd }) {
  return <button>Add to cart</button>;
}

export default function App() {
  function handleAdd(id) {
    console.log("Added product", id);
  }
  return (
    <div className="p-6">
      <AddButton productId={7} />
    </div>
  );
}
`,
      },
      tests: `
import { AddButton } from "./App";
test("does not call onAdd before a click", () => {
  const onAdd = fn();
  render(<AddButton productId={3} onAdd={onAdd} />);
  expect(onAdd).not.toHaveBeenCalled();
});
test("calls onAdd with the product id on click", async () => {
  const onAdd = fn();
  render(<AddButton productId={3} onAdd={onAdd} />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(onAdd).toHaveBeenCalledTimes(1);
  expect(onAdd).toHaveBeenCalledWith(3);
});
test("App wires handleAdd: clicking logs the product", async () => {
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(logs.map((l) => l.text).join(" ")).toContain("Added product 7");
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export function AddButton({ productId, onAdd }) {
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
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `type AddButtonProps = { productId: number; onAdd: (id: number) => void };

export function AddButton({ productId, onAdd }: AddButtonProps) {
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
  function handleAdd(id: number) {
    console.log("Added product", id);
  }
  return (
    <div className="p-6">
      <AddButton productId={7} onAdd={handleAdd} />
    </div>
  );
}
`,
          },
        },
        {
          label: "named handler inside the child",
          files: {
            "App.jsx": `export function AddButton({ productId, onAdd }) {
  function handleClick() {
    onAdd(productId);
  }
  return <button onClick={handleClick}>Add to cart</button>;
}

export default function App() {
  function handleAdd(id) {
    console.log("Added product", id);
  }
  return (
    <div className="p-6">
      <AddButton productId={7} onAdd={handleAdd} />
    </div>
  );
}
`,
          },
          note: "A named <code>handleClick</code> reads well when the handler grows (for example, tracking analytics before calling <code>onAdd</code>).",
        },
      ],
      traps: [{ files: { "App.jsx": `export function AddButton({ productId, onAdd }) {\n  return <button onClick={onAdd(productId)}>Add to cart</button>;\n}\nexport default function App() {\n  return <AddButton productId={7} onAdd={(id) => console.log("Added product", id)} />;\n}\n` } }],
    },
    {
      id: "w2-05",
      title: "Button variants",
      difficulty: 2,
      prompt: `<p>Write the exported <code>Button</code> with a <code>variant</code> prop (default <code>"primary"</code>) and <code>children</code> for the label. Every button has <code>rounded-lg px-4 py-2</code>, plus:</p>
<table>
<tr><th>variant</th><th>extra classes</th></tr>
<tr><td><code>primary</code></td><td><code>bg-blue-600 text-white</code></td></tr>
<tr><td><code>ghost</code></td><td><code>bg-transparent text-blue-600</code></td></tr>
<tr><td><code>danger</code></td><td><code>bg-red-600 text-white</code></td></tr>
</table>`,
      hint: "Keep a lookup object <code>{ primary: \"…\", ghost: \"…\", danger: \"…\" }</code> and pick with <code>VARIANTS[variant]</code>.",
      files: {
        "App.jsx": `export function Button({ children }) {
  return <button>{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Button>Checkout</Button>
      <Button variant="ghost">Keep shopping</Button>
      <Button variant="danger">Remove</Button>
    </div>
  );
}
`,
      },
      tests: `
import { Button } from "./App";
const base = ["rounded-lg", "px-4", "py-2"];
test("primary is the default", () => {
  render(<Button>Pay</Button>);
  expect(screen.getByRole("button", { name: "Pay" })).toHaveClass(...base, "bg-blue-600", "text-white");
});
test("ghost variant", () => {
  render(<Button variant="ghost">Back</Button>);
  const b = screen.getByRole("button", { name: "Back" });
  expect(b).toHaveClass(...base, "bg-transparent", "text-blue-600");
  expect(b).not.toHaveClass("bg-blue-600");
});
test("danger variant", () => {
  render(<Button variant="danger">Delete</Button>);
  expect(screen.getByRole("button", { name: "Delete" })).toHaveClass(...base, "bg-red-600", "text-white");
});
test("the label comes from children", () => {
  render(<Button><span>Save</span> now</Button>);
  expect(screen.getByRole("button")).toHaveTextContent("Save now");
});`,
      solutions: [
        {
          label: "lookup object",
          files: {
            "App.jsx": `const VARIANTS = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  ghost: "bg-transparent text-blue-600 hover:bg-blue-50",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function Button({ variant = "primary", children }) {
  return <button className={\`rounded-lg px-4 py-2 font-medium \${VARIANTS[variant]}\`}>{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Button>Checkout</Button>
      <Button variant="ghost">Keep shopping</Button>
      <Button variant="danger">Remove</Button>
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `type Variant = "primary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  ghost: "bg-transparent text-blue-600 hover:bg-blue-50",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

type ButtonProps = { variant?: Variant; children: React.ReactNode };

export function Button({ variant = "primary", children }: ButtonProps) {
  return <button className={\`rounded-lg px-4 py-2 font-medium \${VARIANTS[variant]}\`}>{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Button>Checkout</Button>
      <Button variant="ghost">Keep shopping</Button>
      <Button variant="danger">Remove</Button>
    </div>
  );
}
`,
          },
          note: "With the <code>Variant</code> union type, <code>&lt;Button variant=\"gohst\"&gt;</code> is a type error, and <code>Record&lt;Variant, string&gt;</code> makes TypeScript complain if a variant has no classes.",
        },
        {
          label: "if / else",
          files: {
            "App.jsx": `export function Button({ variant = "primary", children }) {
  let tone = "bg-blue-600 text-white";
  if (variant === "ghost") tone = "bg-transparent text-blue-600";
  else if (variant === "danger") tone = "bg-red-600 text-white";
  return <button className={"rounded-lg px-4 py-2 " + tone}>{children}</button>;
}

export default function App() {
  return (
    <div className="flex gap-2 p-6">
      <Button>Checkout</Button>
      <Button variant="ghost">Keep shopping</Button>
      <Button variant="danger">Remove</Button>
    </div>
  );
}
`,
          },
          note: "Works fine for a few variants; the lookup object is easier to extend.",
        },
      ],
    },
    {
      id: "w2-06",
      title: "Forward the rest",
      difficulty: 2,
      prompt: `<p>Write the exported <code>Field</code> component. It takes a <code>label</code> prop and forwards <b>every other prop</b> to an <code>&lt;input&gt;</code>. Render the input inside a <code>&lt;label&gt;</code> together with the label text, so the input is labelled.</p>
<p>In <code>App</code>, render a field labelled <b>Email</b> with <code>type="email"</code> and the placeholder <b>you@example.com</b>.</p>`,
      hint: ["<code>function Field({ label, ...rest })</code> collects the other props in <code>rest</code>.", "<code>&lt;label&gt;{label}&lt;input {...rest} /&gt;&lt;/label&gt;</code>"],
      files: {
        "App.jsx": `export function Field({ label }) {
  return (
    <label>
      {label}
      <input />
    </label>
  );
}

export default function App() {
  return (
    <form className="max-w-sm p-6">
      <Field label="Email" />
    </form>
  );
}
`,
      },
      tests: `
import { Field } from "./App";
test("App renders an Email field with type and placeholder", () => {
  render(<App />);
  const input = screen.getByLabelText("Email");
  expect(input).toHaveAttribute("type", "email");
  expect(input).toHaveAttribute("placeholder", "you@example.com");
});
test("forwards any attribute to the input", () => {
  render(<Field label="Quantity" type="number" min={1} disabled name="qty" />);
  const input = screen.getByLabelText("Quantity");
  expect(input).toHaveAttribute("type", "number");
  expect(input).toHaveAttribute("min", "1");
  expect(input).toHaveAttribute("name", "qty");
  expect(input).toBeDisabled();
});
test("forwards event handlers too", async () => {
  const onChange = fn();
  render(<Field label="Coupon" onChange={onChange} />);
  await user.type(screen.getByLabelText("Coupon"), "AB");
  expect(onChange).toHaveBeenCalledTimes(2);
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export function Field({ label, ...rest }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      <input {...rest} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}

export default function App() {
  return (
    <form className="max-w-sm p-6">
      <Field label="Email" type="email" placeholder="you@example.com" />
    </form>
  );
}
`,
          },
          ts: {
            "App.tsx": `type FieldProps = React.ComponentProps<"input"> & { label: string };

export function Field({ label, ...rest }: FieldProps) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      <input {...rest} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </label>
  );
}

export default function App() {
  return (
    <form className="max-w-sm p-6">
      <Field label="Email" type="email" placeholder="you@example.com" />
    </form>
  );
}
`,
          },
          note: "Where you put <code>{...rest}</code> matters: props written after it win. Here our <code>className</code> comes last, so callers can't override it. Put <code>{...rest}</code> last if they should be able to.",
        },
        {
          label: "label with htmlFor",
          files: {
            "App.jsx": `export function Field({ label, id, ...rest }) {
  const inputId = id || "field-" + label.toLowerCase().replace(/\\s+/g, "-");
  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="block text-sm font-medium">{label}</label>
      <input id={inputId} {...rest} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
    </div>
  );
}

export default function App() {
  return (
    <form className="max-w-sm p-6">
      <Field label="Email" type="email" placeholder="you@example.com" />
    </form>
  );
}
`,
          },
          note: "A separate <code>&lt;label htmlFor&gt;</code> linked to the input's <code>id</code> also labels it. World 5 shows <code>useId</code>, which generates unique ids for this.",
        },
      ],
    },
    {
      id: "w2-07",
      title: "Layout slots",
      difficulty: 2,
      prompt: `<p>Write the exported <code>Layout</code> with two slots: a <code>sidebar</code> prop and <code>children</code>. It renders an <code>&lt;aside&gt;</code> containing the sidebar and a <code>&lt;main&gt;</code> containing the children.</p>
<p>In <code>App</code>, pass a paragraph <b>Filters</b> as the sidebar and an <code>&lt;h1&gt;</code> <b>All products</b> as the children.</p>`,
      hint: "Any prop can hold JSX: <code>&lt;Layout sidebar={&lt;p&gt;Filters&lt;/p&gt;}&gt;…&lt;/Layout&gt;</code>.",
      files: {
        "App.jsx": `export function Layout({ children }) {
  return <main>{children}</main>;
}

export default function App() {
  return (
    <Layout>
      <h1>All products</h1>
    </Layout>
  );
}
`,
      },
      tests: `
import { Layout } from "./App";
test("App puts Filters in the sidebar", () => {
  render(<App />);
  expect(within(screen.getByRole("complementary")).getByText("Filters")).toBeInTheDocument();
});
test("App puts the heading in main", () => {
  render(<App />);
  expect(within(screen.getByRole("main")).getByRole("heading", { level: 1, name: "All products" })).toBeInTheDocument();
});
test("Layout places any content in the right slot", () => {
  render(<Layout sidebar={<button>Price</button>}><p>Grid here</p></Layout>);
  expect(within(screen.getByRole("complementary")).getByRole("button", { name: "Price" })).toBeInTheDocument();
  expect(within(screen.getByRole("main")).getByText("Grid here")).toBeInTheDocument();
  expect(within(screen.getByRole("main")).queryByText("Price")).toBeNull();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export function Layout({ sidebar, children }) {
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
}
`,
          },
          ts: {
            "App.tsx": `type LayoutProps = { sidebar: React.ReactNode; children: React.ReactNode };

export function Layout({ sidebar, children }: LayoutProps) {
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
}
`,
          },
        },
      ],
    },
    {
      id: "w2-08",
      title: "Don't touch the props",
      difficulty: 2,
      prompt: `<p>The exported <code>SalePrice</code> shows a product's price after a discount, but it has a bug: it <b>changes the product object</b> it was given. Every time it renders, the original price gets lower, and other components showing the same product show the wrong price.</p>
<p>Fix it so it shows the discounted price (two decimals, for example <b>$103.20</b> for a $129 product with <code>discount={0.2}</code>) <b>without changing</b> <code>product</code>.</p>`,
      hint: "Compute a new variable: <code>const salePrice = product.price * (1 - discount);</code>",
      files: {
        "App.jsx": `export const fryer = { name: "Air Fryer 5L", price: 129 };

export function SalePrice({ product, discount }) {
  product.price = product.price * (1 - discount);
  return <p>Now \${product.price.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <SalePrice product={fryer} discount={0.2} />
    </div>
  );
}
`,
      },
      tests: `
import { SalePrice } from "./App";
test("shows the discounted price", () => {
  render(<SalePrice product={{ name: "Desk", price: 500 }} discount={0.1} />);
  expect(screen.getByText("Now $450.00")).toBeInTheDocument();
});
test("does not change the product it was given", () => {
  const product = { name: "Air Fryer 5L", price: 129 };
  render(<SalePrice product={product} discount={0.2} />);
  expect(product.price).toBe(129);
});
test("renders the same result every time", () => {
  const product = Object.freeze({ name: "Mat", price: 29 });
  const { rerender } = render(<SalePrice product={product} discount={0.5} />);
  rerender(<SalePrice product={product} discount={0.5} />);
  expect(screen.getByText("Now $14.50")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `export const fryer = { name: "Air Fryer 5L", price: 129 };

export function SalePrice({ product, discount }) {
  const salePrice = product.price * (1 - discount);
  return <p>Now \${salePrice.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <SalePrice product={fryer} discount={0.2} />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `type Product = { name: string; price: number };

export const fryer: Product = { name: "Air Fryer 5L", price: 129 };

export function SalePrice({ product, discount }: { product: Readonly<Product>; discount: number }) {
  const salePrice = product.price * (1 - discount);
  return <p>Now \${salePrice.toFixed(2)}</p>;
}

export default function App() {
  return (
    <div className="p-6">
      <SalePrice product={fryer} discount={0.2} />
    </div>
  );
}
`,
          },
          note: "<code>Readonly&lt;Product&gt;</code> makes TypeScript reject <code>product.price = …</code>, turning this bug into a type error.",
        },
      ],
      explain: "React may render a component many times (and in development, Strict Mode deliberately renders twice). A component must be <b>pure</b>: same props in, same output, no changes to anything outside itself.",
    },
    {
      id: "w2-09",
      title: "Passing data down",
      difficulty: 3,
      prompt: `<p>The signed-in <code>user</code> lives in <code>App</code>, but the <code>UserMenu</code> two levels down needs it. Pass it through:</p>
<ul>
<li><code>App</code> renders <code>&lt;Header user={user} /&gt;</code>.</li>
<li><code>Header</code> (in <code>Header.jsx</code>) renders a <code>&lt;header&gt;</code> with the text <b>ShopVerse</b> and <code>&lt;UserMenu user={user} /&gt;</code>.</li>
<li><code>UserMenu</code> (in <code>UserMenu.jsx</code>) shows <b>Signed in as NAME</b> using <code>user.name</code>.</li>
</ul>`,
      hint: ["Each component needs <code>{ user }</code> in its parameters.", "Header doesn't use the user itself; it just passes it on. That's prop drilling."],
      files: {
        "App.jsx": `import Header from "./Header";

const user = { id: 1, name: "Aarav Sharma" };

export default function App() {
  return <Header />;
}
`,
        "Header.jsx": `import UserMenu from "./UserMenu";

export default function Header() {
  return (
    <header className="flex justify-between p-4">
      <span className="font-bold">ShopVerse</span>
      <UserMenu />
    </header>
  );
}
`,
        "UserMenu.jsx": `export default function UserMenu() {
  return <span>Signed in as ...</span>;
}
`,
      },
      tests: `
import Header from "./Header";
import UserMenu from "./UserMenu";
test("App shows the signed-in user in the header", () => {
  render(<App />);
  expect(within(screen.getByRole("banner")).getByText("Signed in as Aarav Sharma")).toBeInTheDocument();
});
test("UserMenu shows the user it receives", () => {
  render(<UserMenu user={{ id: 2, name: "Emma Johansson" }} />);
  expect(screen.getByText("Signed in as Emma Johansson")).toBeInTheDocument();
});
test("Header passes its user down", () => {
  render(<Header user={{ id: 3, name: "Liam Smith" }} />);
  expect(screen.getByRole("banner")).toHaveTextContent("ShopVerse");
  expect(screen.getByText("Signed in as Liam Smith")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import Header from "./Header";

const user = { id: 1, name: "Aarav Sharma" };

export default function App() {
  return <Header user={user} />;
}
`,
            "Header.jsx": `import UserMenu from "./UserMenu";

export default function Header({ user }) {
  return (
    <header className="flex justify-between p-4">
      <span className="font-bold">ShopVerse</span>
      <UserMenu user={user} />
    </header>
  );
}
`,
            "UserMenu.jsx": `export default function UserMenu({ user }) {
  return <span>Signed in as {user.name}</span>;
}
`,
          },
          ts: {
            "App.tsx": `import Header from "./Header";

export type User = { id: number; name: string };

const user: User = { id: 1, name: "Aarav Sharma" };

export default function App() {
  return <Header user={user} />;
}
`,
            "Header.tsx": `import UserMenu from "./UserMenu";
import type { User } from "./App";

export default function Header({ user }: { user: User }) {
  return (
    <header className="flex justify-between p-4">
      <span className="font-bold">ShopVerse</span>
      <UserMenu user={user} />
    </header>
  );
}
`,
            "UserMenu.tsx": `import type { User } from "./App";

export default function UserMenu({ user }: { user: User }) {
  return <span>Signed in as {user.name}</span>;
}
`,
          },
          note: "<code>import type</code> imports only a type; it disappears when the code is compiled, so it can't create a circular import at runtime.",
        },
        {
          label: "pass only what's needed",
          files: {
            "App.jsx": `import Header from "./Header";

const user = { id: 1, name: "Aarav Sharma" };

export default function App() {
  return <Header user={user} />;
}
`,
            "Header.jsx": `import UserMenu from "./UserMenu";

export default function Header({ user }) {
  return (
    <header className="flex justify-between p-4">
      <span className="font-bold">ShopVerse</span>
      <UserMenu user={user} />
    </header>
  );
}
`,
            "UserMenu.jsx": `export default function UserMenu({ user: { name } }) {
  return <span>Signed in as {name}</span>;
}
`,
          },
          note: "Nested destructuring pulls <code>name</code> straight out of the <code>user</code> prop.",
        },
      ],
    },
    {
      id: "w2-10",
      title: "BOSS: A reusable ProductCard",
      difficulty: 4,
      prompt: `<p>Build the exported <code>ProductCard</code> used across the store. Props:</p>
<ul>
<li><code>product</code>: <code>{ id, name, price, stock, description }</code></li>
<li><code>onAdd</code>: called with the product id when the button is clicked</li>
<li><code>compact</code>: boolean, default <code>false</code></li>
<li><code>badge</code>: optional JSX shown at the top of the card</li>
</ul>
<p>It renders an <code>&lt;article&gt;</code> with:</p>
<ul>
<li>the <code>badge</code> if one was given</li>
<li>an <code>&lt;h3&gt;</code> with the name</li>
<li>the price as <b>$1,199.00</b>: use <code>formatPrice</code> from <code>"shopverse"</code></li>
<li>the description in a paragraph, but <b>not</b> when <code>compact</code> is true</li>
<li>a button <b>Add to cart</b> that calls <code>onAdd(product.id)</code>; when <code>stock</code> is 0 the button says <b>Sold out</b> and is disabled</li>
</ul>`,
      hint: [
        "Show something conditionally with <code>{!compact &amp;&amp; &lt;p&gt;…&lt;/p&gt;}</code> (World 3 explains <code>&amp;&amp;</code> in depth).",
        "<code>const soldOut = product.stock === 0;</code> then <code>disabled={soldOut}</code> and <code>{soldOut ? \"Sold out\" : \"Add to cart\"}</code>.",
        "<code>import { formatPrice } from \"shopverse\";</code>",
      ],
      files: {
        "App.jsx": `import { products } from "shopverse";

export function ProductCard({ product }) {
  return (
    <article>
      <h3>{product.name}</h3>
    </article>
  );
}

export default function App() {
  return (
    <div className="grid max-w-2xl grid-cols-2 gap-4 p-6">
      <ProductCard product={products[3]} onAdd={(id) => console.log("add", id)} />
      <ProductCard product={products[2]} onAdd={(id) => console.log("add", id)} compact />
    </div>
  );
}
`,
      },
      tests: `
import { ProductCard } from "./App";
const laptop = { id: 4, name: "AeroBook 14", price: 1199, stock: 9, description: "Light and fast." };
const phone = { id: 3, name: "Pixelite 8", price: 549, stock: 0, description: "Great camera." };
test("shows the name and the formatted price", () => {
  render(<ProductCard product={laptop} onAdd={fn()} />);
  expect(screen.getByRole("heading", { level: 3, name: "AeroBook 14" })).toBeInTheDocument();
  expect(screen.getByRole("article")).toHaveTextContent("$1,199.00");
});
test("shows the description unless compact", () => {
  const { unmount } = render(<ProductCard product={laptop} onAdd={fn()} />);
  expect(screen.getByText("Light and fast.")).toBeInTheDocument();
  unmount();
  render(<ProductCard product={laptop} onAdd={fn()} compact />);
  expect(screen.queryByText("Light and fast.")).toBeNull();
});
test("Add to cart calls onAdd with the id", async () => {
  const onAdd = fn();
  render(<ProductCard product={laptop} onAdd={onAdd} />);
  await user.click(screen.getByRole("button", { name: "Add to cart" }));
  expect(onAdd).toHaveBeenCalledWith(4);
});
test("sold-out products have a disabled Sold out button", async () => {
  const onAdd = fn();
  render(<ProductCard product={phone} onAdd={onAdd} />);
  const b = screen.getByRole("button", { name: "Sold out" });
  expect(b).toBeDisabled();
  await user.click(b);
  expect(onAdd).not.toHaveBeenCalled();
});
test("renders the badge slot when given", () => {
  render(<ProductCard product={laptop} onAdd={fn()} badge={<span>Best seller</span>} />);
  expect(within(screen.getByRole("article")).getByText("Best seller")).toBeInTheDocument();
});`,
      solutions: [
        {
          files: {
            "App.jsx": `import { products, formatPrice } from "shopverse";

export function ProductCard({ product, onAdd, compact = false, badge }) {
  const soldOut = product.stock === 0;
  return (
    <article className="flex flex-col gap-2 rounded-xl border border-slate-200 p-4">
      {badge}
      <h3 className="font-semibold">{product.name}</h3>
      <p className="text-lg font-bold">{formatPrice(product.price)}</p>
      {!compact && <p className="text-sm text-slate-500">{product.description}</p>}
      <button
        onClick={() => onAdd(product.id)}
        disabled={soldOut}
        className="mt-auto rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {soldOut ? "Sold out" : "Add to cart"}
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="grid max-w-2xl grid-cols-2 gap-4 p-6">
      <ProductCard
        product={products[3]}
        onAdd={(id) => console.log("add", id)}
        badge={<span className="w-fit rounded-full bg-blue-100 px-2 text-xs text-blue-700">New</span>}
      />
      <ProductCard product={products[2]} onAdd={(id) => console.log("add", id)} compact />
    </div>
  );
}
`,
          },
          ts: {
            "App.tsx": `import { products, formatPrice } from "shopverse";

type Product = { id: number; name: string; price: number; stock: number; description: string };

type ProductCardProps = {
  product: Product;
  onAdd: (id: number) => void;
  compact?: boolean;
  badge?: React.ReactNode;
};

export function ProductCard({ product, onAdd, compact = false, badge }: ProductCardProps) {
  const soldOut = product.stock === 0;
  return (
    <article className="flex flex-col gap-2 rounded-xl border border-slate-200 p-4">
      {badge}
      <h3 className="font-semibold">{product.name}</h3>
      <p className="text-lg font-bold">{formatPrice(product.price)}</p>
      {!compact && <p className="text-sm text-slate-500">{product.description}</p>}
      <button
        onClick={() => onAdd(product.id)}
        disabled={soldOut}
        className="mt-auto rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {soldOut ? "Sold out" : "Add to cart"}
      </button>
    </article>
  );
}

export default function App() {
  return (
    <div className="grid max-w-2xl grid-cols-2 gap-4 p-6">
      <ProductCard
        product={products[3]}
        onAdd={(id) => console.log("add", id)}
        badge={<span className="w-fit rounded-full bg-blue-100 px-2 text-xs text-blue-700">New</span>}
      />
      <ProductCard product={products[2]} onAdd={(id) => console.log("add", id)} compact />
    </div>
  );
}
`,
          },
          note: "A missing <code>badge</code> is <code>undefined</code>, and React renders nothing for <code>undefined</code>, so <code>{badge}</code> needs no check.",
        },
      ],
      traps: [{
        files: {
          "App.jsx": `import { formatPrice } from "shopverse";\nexport function ProductCard({ product, onAdd, compact, badge }) {\n  return (\n    <article>\n      {badge}\n      <h3>{product.name}</h3>\n      <p>{formatPrice(product.price)}</p>\n      {!compact && <p>{product.description}</p>}\n      <button onClick={() => onAdd(product.id)}>{product.stock === 0 ? "Sold out" : "Add to cart"}</button>\n    </article>\n  );\n}\nexport default function App() {\n  return null;\n}\n`,
        },
      }],
    },
  ],
});
